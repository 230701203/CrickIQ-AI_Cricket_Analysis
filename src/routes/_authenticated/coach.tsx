import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { recommendXI } from "../../server/coach";

export const Route = createFileRoute("/_authenticated/coach")({ component: Coach });

const TEAMS = ["India", "Australia", "England", "Pakistan", "New Zealand"];

function Coach() {
  const [team, setTeam] = useState("Pakistan");
  const [opponent, setOpponent] = useState("New Zealand");
  const [venue, setVenue] = useState("Lahore");
  const [isHome, setIsHome] = useState(false);
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<any>(null);

  async function run() {
    setBusy(true);
    try { setRes(await recommendXI({ data: { team, opponent, venue, isHome } })); }
    catch (e) { setRes({ ok: false, error: String(e) }); }
    setBusy(false);
  }
  const sel = (v: string, set: (s: string) => void) => (
    <select className="rounded border bg-background px-2 py-1" value={v} onChange={(e) => set(e.target.value)}>
      {TEAMS.map((t) => <option key={t}>{t}</option>)}
    </select>);

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-6">
      <h1 className="text-2xl font-semibold">Squad selection</h1>
      <div className="flex flex-wrap items-center gap-3">
        {sel(team, setTeam)} <span>vs</span> {sel(opponent, setOpponent)}
        <input className="rounded border bg-background px-2 py-1" value={venue} onChange={(e) => setVenue(e.target.value)} placeholder="Venue or city" />
        <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={isHome} onChange={(e) => setIsHome(e.target.checked)} />{team} at home</label>
        <button className="rounded bg-primary px-3 py-1 text-primary-foreground" disabled={busy || team === opponent} onClick={run}>{busy ? "Working…" : "Recommend XI"}</button>
      </div>
      {res && !res.ok && <p className="text-destructive">{res.error}</p>}
      {res?.ok && (<>
        <p className="text-sm">Win probability: {res.prediction.team_a} {res.prediction.win_prob_a_pct}% · {res.prediction.team_b} {res.prediction.win_prob_b_pct}%</p>
        {res.warnings.length > 0 && <ul className="list-disc pl-5 text-sm text-destructive">{res.warnings.map((w: string) => <li key={w}>{w}</li>)}</ul>}
        <ol className="space-y-2">{res.xi.map((p: any, i: number) => (
          <li key={p.name} className="rounded border p-2"><b>{i + 1}. {p.name}</b> <span className="text-muted-foreground">({p.role})</span><div className="text-sm">{p.reason}</div></li>))}</ol>
        <p className="text-sm"><b>Batting:</b> {res.batting_order_note}</p>
        <p className="text-sm"><b>Bowling:</b> {res.bowling_plan}</p>
      </>)}
    </div>
  );
}
