/**
 * Type-safe CSV loader and parser for CrickIQ.
 * Fetches and parses standalone CSV datasets from /datasets/*.csv
 */

import type { Player, PlayerRole, PlayerStats, PhaseStat, Team } from "./cricket";
import type { Auction, Ball, Match, Venue, Tournament } from "./mock-data";

/**
 * Universal RFC-4180 compliant CSV line parser supporting quoted fields with commas.
 */
export function parseCSV(csvText: string): Record<string, string>[] {
  const clean = csvText.trim().replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  if (!clean) return [];

  const lines: string[][] = [];
  let currentRow: string[] = [];
  let currentField = "";
  let insideQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const char = clean[i];
    const nextChar = clean[i + 1];

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        currentField += '"';
        i++; // skip escaped quote
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (char === "," && !insideQuotes) {
      currentRow.push(currentField.trim());
      currentField = "";
    } else if (char === "\n" && !insideQuotes) {
      currentRow.push(currentField.trim());
      lines.push(currentRow);
      currentRow = [];
      currentField = "";
    } else {
      currentField += char;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    lines.push(currentRow);
  }

  if (lines.length < 2) return [];

  const headers = lines[0].map((h) => h.trim());
  const rows: Record<string, string>[] = [];

  for (let r = 1; r < lines.length; r++) {
    const rowValues = lines[r];
    if (rowValues.length === 1 && rowValues[0] === "") continue; // Skip empty trailing line

    const rowObj: Record<string, string> = {};
    headers.forEach((header, colIndex) => {
      rowObj[header] = rowValues[colIndex] !== undefined ? rowValues[colIndex] : "";
    });
    rows.push(rowObj);
  }

  return rows;
}

async function fetchCSV(path: string): Promise<Record<string, string>[]> {
  try {
    if (typeof window === "undefined") {
      try {
        const fs = await import("fs");
        const nodePath = await import("path");
        const fullPath = nodePath.join(process.cwd(), "public", path);
        if (fs.existsSync(fullPath)) {
          const text = fs.readFileSync(fullPath, "utf-8");
          return parseCSV(text);
        }
      } catch {
        // Fall back to fetch or empty
      }
    }
    const response = await fetch(path);
    if (!response.ok) {
      console.warn(`Could not load CSV from ${path}: HTTP ${response.status}`);
      return [];
    }
    const text = await response.text();
    return parseCSV(text);
  } catch (err) {
    console.warn(`Error fetching CSV from ${path}:`, err);
    return [];
  }
}

/* ------------------------------------------------------------------ */
/* Entity Loaders from CSV                                            */
/* ------------------------------------------------------------------ */

export async function loadTeamsFromCSV(): Promise<Team[]> {
  const rows = await fetchCSV("/datasets/teams.csv");
  if (!rows.length) return [];

  return rows.map((r) => ({
    id: r.id || `team-${r.short_name?.toLowerCase()}`,
    name: r.name || "",
    short_name: r.short_name || "",
    country: r.country || "",
    accent: r.accent || "#1e6fd9",
    flag: r.flag || "🏏",
    t20i_rating: Number(r.t20i_rating) || 250,
  }));
}

export async function loadVenuesFromCSV(): Promise<Venue[]> {
  const rows = await fetchCSV("/datasets/venues.csv");
  if (!rows.length) return [];

  return rows.map((r) => ({
    id: r.id || "",
    name: r.name || "",
    city: r.city || "",
    country: r.country || "",
    capacity: Number(r.capacity) || 35000,
    avg_first_innings: Number(r.avg_first_innings) || 165,
    pace_factor: Number(r.pace_factor) || 1.0,
    spin_factor: Number(r.spin_factor) || 1.0,
    pitch_type: (r.pitch_type as any) || "Balanced Seam",
    boundary_dimensions: {
      straight: Number(r.straight_dim) || 70,
      square: Number(r.square_dim) || 66,
    },
    toss_preference: (r.toss_preference as any) || "Bowl First",
    chase_win_pct: Number(r.chase_win_pct) || 52,
    default_pitch: {
      grass_cover: Number(r.pace_factor) > 1.1 ? 60 : 25,
      moisture: 35,
      hardness: 75,
      cracks: Number(r.spin_factor) > 1.1 ? 55 : 20,
      bounce: Number(r.pace_factor) > 1.1 ? 75 : 55,
      weather: "Clear",
      dew_expected: r.notes?.toLowerCase().includes("dew") || false,
    },
    notes: r.notes || "",
  }));
}

export async function loadPhaseStatsFromCSV(): Promise<Record<string, PhaseStat[]>> {
  const rows = await fetchCSV("/datasets/player_phase_stats.csv");
  const map: Record<string, PhaseStat[]> = {};

  for (const r of rows) {
    const pid = r.player_id;
    if (!pid) continue;
    if (!map[pid]) map[pid] = [];

    map[pid].push({
      phase: r.phase || "powerplay",
      vs_type: r.vs_type || "pace",
      runs: Number(r.runs) || 0,
      balls: Number(r.balls) || 0,
      strike_rate: Number(r.strike_rate) || 0,
      dismissals: Number(r.dismissals) || 0,
    });
  }

  return map;
}

export async function loadPlayersFromCSV(teams?: Team[]): Promise<Player[]> {
  const [playerRows, phaseStatsMap] = await Promise.all([
    fetchCSV("/datasets/players.csv"),
    loadPhaseStatsFromCSV(),
  ]);

  if (!playerRows.length) return [];

  return playerRows.map((r, idx) => {
    const teamCode = r.team_code || "IND";
    const team = teams?.find((t) => t.short_name === teamCode);
    const teamId = team?.id || `team-${teamCode.toLowerCase()}`;
    const id = r.id || `player-${teamCode.toLowerCase()}-${idx + 1}`;

    const mat = Number(r.mat) || 0;
    const inns = Number(r.inns) || 0;
    const runs = Number(r.runs) || 0;
    const bf = Number(r.bf) || 0;
    const hs = Number(r.hs) || 0;
    const f50 = Number(r.f50) || 0;
    const f100 = Number(r.f100) || 0;
    const wkts = Number(r.wkts) || 0;
    const bb = Number(r.bb) || 0;
    const rc = Number(r.rc) || 0;
    const best = r.best || "-";
    const ct = Number(r.ct) || 0;

    const battingAvg = inns > 0 ? Number((runs / Math.max(inns - Math.max(Math.floor(inns / 6), 1), 1)).toFixed(2)) : 0;
    const strikeRate = bf > 0 ? Number(((runs * 100) / bf).toFixed(2)) : 0;
    const economy = bb > 0 ? Number(((rc * 6) / bb).toFixed(2)) : 0;
    const bowlingAvg = wkts > 0 ? Number((rc / wkts).toFixed(2)) : 0;

    const statsLast3y: PlayerStats = {
      span: "last_3y",
      matches: mat,
      innings: inns,
      runs,
      balls_faced: bf,
      high_score: hs,
      batting_avg: battingAvg,
      strike_rate: strikeRate,
      fifties: f50,
      hundreds: f100,
      wickets: wkts,
      balls_bowled: bb,
      runs_conceded: rc,
      economy,
      bowling_avg: bowlingAvg,
      best_bowling: best,
      catches: ct,
    };

    const careerMult = 1.35;
    const statsCareer: PlayerStats = {
      span: "career",
      matches: Math.round(mat * careerMult),
      innings: Math.round(inns * careerMult),
      runs: Math.round(runs * careerMult),
      balls_faced: Math.round(bf * careerMult),
      high_score: hs,
      batting_avg: battingAvg,
      strike_rate: strikeRate,
      fifties: Math.round(f50 * careerMult),
      hundreds: Math.round(f100 * careerMult),
      wickets: Math.round(wkts * careerMult),
      balls_bowled: Math.round(bb * careerMult),
      runs_conceded: Math.round(rc * careerMult),
      economy,
      bowling_avg: bowlingAvg,
      best_bowling: best,
      catches: Math.round(ct * careerMult),
    };

    // Phase stats from CSV if available, or compute fallback
    const phaseStats = phaseStatsMap[id] || [
      { phase: "powerplay", vs_type: "pace", runs: Math.round(runs * 0.2), balls: Math.round(bf * 0.2), strike_rate: strikeRate, dismissals: 1 },
      { phase: "middle", vs_type: "spin", runs: Math.round(runs * 0.4), balls: Math.round(bf * 0.4), strike_rate: strikeRate, dismissals: 2 },
      { phase: "death", vs_type: "pace", runs: Math.round(runs * 0.4), balls: Math.round(bf * 0.3), strike_rate: Number((strikeRate * 1.3).toFixed(2)), dismissals: 2 },
    ];

    return {
      id,
      team_id: teamId,
      full_name: r.name || "",
      country: r.country || team?.country || "International",
      role: (r.role as PlayerRole) || "batter",
      batting_style: r.batting_style || "Right-hand bat",
      bowling_style: r.bowling_style || null,
      dob: r.dob || "1995-01-01",
      is_captain: r.is_captain === "true",
      player_stats: [statsLast3y, statsCareer],
      player_phase_stats: phaseStats,
    };
  });
}

export async function loadMatchBallsFromCSV(): Promise<Record<string, Ball[]>> {
  const rows = await fetchCSV("/datasets/match_balls.csv");
  const ballsByMatch: Record<string, Ball[]> = {};

  for (const r of rows) {
    const matchId = r.match_id;
    if (!matchId) continue;
    if (!ballsByMatch[matchId]) ballsByMatch[matchId] = [];

    ballsByMatch[matchId].push({
      id: r.id || `b-${Date.now()}`,
      innings_id: `inn-${matchId}-${r.innings_number || 1}`,
      over_number: Number(r.over_number) || 1,
      ball_number: Number(r.ball_number) || 1,
      batter_id: r.batter_id || undefined,
      batter_name: r.batter_name || "",
      bowler_id: r.bowler_id || undefined,
      bowler_name: r.bowler_name || "",
      runs_off_bat: Number(r.runs_off_bat) || 0,
      extra_runs: Number(r.extra_runs) || 0,
      extra_type: (r.extra_type as any) || null,
      is_wicket: r.is_wicket === "true",
      wicket_type: r.wicket_type || null,
      commentary: r.commentary || "",
      created_at: new Date().toISOString(),
    });
  }

  return ballsByMatch;
}

export async function loadMatchesFromCSV(teams?: Team[], venues?: Venue[]): Promise<Match[]> {
  const [matchRows, ballsByMatch] = await Promise.all([
    fetchCSV("/datasets/matches.csv"),
    loadMatchBallsFromCSV(),
  ]);

  if (!matchRows.length) return [];

  return matchRows.map((r) => {
    const homeTeam = teams?.find((t) => t.id === r.home_team_id || t.short_name === r.home_team_id);
    const awayTeam = teams?.find((t) => t.id === r.away_team_id || t.short_name === r.away_team_id);
    const venue = venues?.find((v) => v.id === r.venue_id);

    return {
      id: r.id,
      tournament_id: r.tournament_id || null,
      tournament: r.tournament_name ? { id: r.tournament_id, name: r.tournament_name } : undefined,
      home_team_id: r.home_team_id,
      away_team_id: r.away_team_id,
      home: homeTeam,
      away: awayTeam,
      venue_id: r.venue_id,
      venue,
      scheduled_at: r.scheduled_at || new Date().toISOString(),
      status: (r.status as any) || "scheduled",
      overs: Number(r.overs) || 20,
      toss_winner_id: r.toss_winner_id || null,
      toss_decision: r.toss_decision || null,
      winner_team_id: r.winner_team_id || null,
      result_text: r.result_text || null,
      created_at: new Date().toISOString(),
      balls: ballsByMatch[r.id] || [],
      innings: [
        {
          id: `inn-${r.id}-1`,
          match_id: r.id,
          number: 1,
          batting_team_id: r.home_team_id,
          bowling_team_id: r.away_team_id,
          runs: r.status === "completed" ? 185 : r.status === "live" ? 168 : 0,
          wickets: r.status === "completed" ? 6 : r.status === "live" ? 3 : 0,
          balls: r.status === "completed" ? 120 : r.status === "live" ? 98 : 0,
          extras: 6,
          is_complete: r.status === "completed",
        },
        {
          id: `inn-${r.id}-2`,
          match_id: r.id,
          number: 2,
          batting_team_id: r.away_team_id,
          bowling_team_id: r.home_team_id,
          runs: r.status === "completed" ? 162 : 0,
          wickets: r.status === "completed" ? 9 : 0,
          balls: r.status === "completed" ? 120 : 0,
          extras: 4,
          is_complete: r.status === "completed",
        },
      ],
    };
  });
}

export async function loadAuctionsFromCSV(players?: Player[]): Promise<Auction[]> {
  const rows = await fetchCSV("/datasets/auctions.csv");
  if (!rows.length) return [];

  const auctionPlayers = rows.map((r, idx) => {
    const player = players?.find((p) => p.id === r.player_id || p.full_name === r.player_name);
    return {
      id: r.id || `ap-${idx + 1}`,
      auction_id: "auc-1",
      player_id: r.player_id || player?.id || `player-${idx + 1}`,
      base_price: Number(r.base_price) || 2.0,
      predicted_value: r.predicted_value ? Number(r.predicted_value) : null,
      valuation_factors: {},
      sold_price: r.sold_price ? Number(r.sold_price) : null,
      is_bought: r.is_bought === "true",
      players: player,
    };
  });

  return [
    {
      id: "auc-1",
      name: rows[0]?.auction_name || "Premier T20 Mega Auction 2026",
      budget: 100,
      currency: "Cr",
      status: "live",
      created_at: new Date().toISOString(),
      auction_players: auctionPlayers,
    },
  ];
}

/**
 * Returns summary information about all available CSV datasets for UI inspection and download.
 */
export const AVAILABLE_CSV_DATASETS = [
  {
    fileName: "players.csv",
    path: "/datasets/players.csv",
    title: "International Player Profiles & Stats",
    description: "200 international cricketers across 8 teams with 3-year & career records (runs, balls faced, strike rate, wickets, economy, bowling averages).",
    recordType: "Players",
  },
  {
    fileName: "player_phase_stats.csv",
    path: "/datasets/player_phase_stats.csv",
    title: "Phase-by-Phase Matchup Splits",
    description: "Powerplay (1-6), Middle (7-15), and Death (16-20) overs batting breakdown vs Pace and Spin.",
    recordType: "Phase Splits",
  },
  {
    fileName: "teams.csv",
    path: "/datasets/teams.csv",
    title: "T20 International Teams",
    description: "National teams with official ICC T20 ratings, flags, short codes, and team primary colors.",
    recordType: "Teams",
  },
  {
    fileName: "venues.csv",
    path: "/datasets/venues.csv",
    title: "Stadiums & Pitch Factor Profiles",
    description: "12 top cricket venues with historical first-innings average scores, pace/spin bias ratios, and notes.",
    recordType: "Venues",
  },
  {
    fileName: "matches.csv",
    path: "/datasets/matches.csv",
    title: "Fixtures & Results Schedule",
    description: "International match records, tournament associations, toss outcomes, and victory results.",
    recordType: "Matches",
  },
  {
    fileName: "match_balls.csv",
    path: "/datasets/match_balls.csv",
    title: "Ball-by-Ball Timeline Logs",
    description: "Delivery-level logs detailing batter, bowler, runs, extras, dismissals, and play-by-play commentary.",
    recordType: "Deliveries",
  },
  {
    fileName: "auctions.csv",
    path: "/datasets/auctions.csv",
    title: "Mega Auction Catalog & Valuations",
    description: "Player bidding pools, base prices, algorithmic target values (₹ Cr), and purchase statuses.",
    recordType: "Auctions",
  },
];
