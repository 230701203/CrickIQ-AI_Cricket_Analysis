// All numbers come from src/data/*.csv, which build_dataset.py computes from Cricsheet ball-by-ball files.
import phaseCsv from "../data/player_phase_stats.csv?raw";
import playersCsv from "../data/players.csv?raw";
import venuesCsv from "../data/venues.csv?raw";
import teamsCsv from "../data/teams.csv?raw";
import h2hCsv from "../data/head_to_head.csv?raw";

type Row = Record<string, string>;

function parseCsv(text: string): Row[] {
  const rows: string[][] = [];
  let cur: string[] = [], field = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') q = false;
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ",") { cur.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      cur.push(field); field = "";
      if (cur.length > 1 || cur[0]) rows.push(cur);
      cur = [];
    } else field += c;
  }
  if (field || cur.length) { cur.push(field); rows.push(cur); }
  const [head, ...body] = rows;
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""])));
}

const num = (s: string) => (s === "" ? null : Number(s));
export const players = parseCsv(playersCsv);
export const venues = parseCsv(venuesCsv);
export const teams = parseCsv(teamsCsv);
export const h2h = parseCsv(h2hCsv);

// Logistic fit on Elo difference (per 100 points), trained on the older 75% of matches
// by the pipeline; held-out accuracy 67.7%, Brier 0.219. Intercept = first-listed-side/home effect.
const COEF = 0.859, HOME_INTERCEPT = 0.216;

export function predictMatch(a: string, b: string, aIsHome = false) {
  const ea = teams.find((t) => t.name.toLowerCase() === a.toLowerCase());
  const eb = teams.find((t) => t.name.toLowerCase() === b.toLowerCase());
  if (!ea || !eb) return { error: `Unknown team. Use one of: ${teams.map((t) => t.name).join(", ")}` };
  const d = (Number(ea.elo) - Number(eb.elo)) / 100;
  const p = 1 / (1 + Math.exp(-(COEF * d + (aIsHome ? HOME_INTERCEPT : 0))));
  const pair = h2h.find((r) => [r.team_1, r.team_2].sort().join() === [ea.name, eb.name].sort().join());
  const aWins = pair ? Number(pair.team_1 === ea.name ? pair.team_1_wins : pair.team_2_wins) : 0;
  const bWins = pair ? Number(pair.team_1 === ea.name ? pair.team_2_wins : pair.team_1_wins) : 0;
  return {
    team_a: ea.name, team_b: eb.name, elo_a: Number(ea.elo), elo_b: Number(eb.elo),
    win_prob_a_pct: Math.round(p * 1000) / 10, win_prob_b_pct: Math.round((1 - p) * 1000) / 10,
    head_to_head_last_3y: { [ea.name]: aWins, [eb.name]: bWins },
  };
}

export function squadPool(team: string, minMatches = 8) {
  return players
    .filter((p) => p.team.toLowerCase() === team.toLowerCase() && Number(p.matches) >= minMatches)
    .sort((x, y) => Number(y.matches) - Number(x.matches));
}

export function playerStats(name: string) {
  const q = name.toLowerCase();
  const p = players.find((r) => r.name.toLowerCase() === q) ??
    players.find((r) => r.name.toLowerCase().includes(q) || q.includes(r.name.toLowerCase()));
  if (!p) return { error: `No player matching "${name}" in the dataset` };
  return Object.fromEntries(Object.entries(p).map(([k, v]) => [k, isNaN(Number(v)) || v === "" ? v : num(v)]));
}

export function venueInfo(name: string) {
  const q = name.toLowerCase();
  const v = venues.find((r) => r.venue.toLowerCase().includes(q) || r.city.toLowerCase().includes(q));
  return v ?? { error: `No venue with 3+ recorded matches matches "${name}"` };
}

export const phaseRows = parseCsv(phaseCsv);
const PHASES = ["powerplay", "middle", "death"] as const;

// Phase profile for one player, benchmarked against everyone in the dataset (pooled rates and percentile ranks).
export function phaseProfile(name: string) {
  const p: any = playerStats(name);
  if (p.error) return p;
  const rate = (a: number, b: number, m: number) => (b ? Math.round((a / b) * m * 100) / 100 : null);
  const pct = (vals: number[], mine: number, higherBetter: boolean) =>
    vals.length ? Math.round((vals.filter((v) => (higherBetter ? v < mine : v > mine)).length / vals.length) * 100) : null;
  const out = PHASES.map((ph) => {
    const all = phaseRows.filter((r) => r.phase === ph);
    const mine = all.find((r) => r.name === p.name);
    const bat = all.filter((r) => Number(r.balls) >= 60);
    const bowl = all.filter((r) => Number(r.balls_bowled) >= 60);
    const sum = (k: string) => all.reduce((s, r) => s + Number(r[k] || 0), 0);
    const mb = Number(mine?.balls ?? 0), mbw = Number(mine?.balls_bowled ?? 0);
    const sr = rate(Number(mine?.runs ?? 0), mb, 100), eco = rate(Number(mine?.runs_conceded ?? 0), mbw, 6);
    return {
      phase: ph,
      batting: { balls: mb, strike_rate: sr, balls_per_dismissal: Number(mine?.dismissals) ? Math.round(mb / Number(mine!.dismissals)) : null,
        dataset_strike_rate: rate(sum("runs"), sum("balls"), 100),
        percentile: mb >= 60 && sr != null ? pct(bat.map((r) => (Number(r.runs) / Number(r.balls)) * 100), sr, true) : null },
      bowling: { balls: mbw, economy: eco, wickets: Number(mine?.wickets ?? 0),
        dataset_economy: rate(sum("runs_conceded"), sum("balls_bowled"), 6),
        percentile: mbw >= 60 && eco != null ? pct(bowl.map((r) => (Number(r.runs_conceded) / Number(r.balls_bowled)) * 6), eco, false) : null },
    };
  });
  return { name: p.name, team: p.team, role: p.role, matches: p.matches, phases: out, note: "percentile only shown with 60+ balls; higher is better for both batting and bowling" };
}
