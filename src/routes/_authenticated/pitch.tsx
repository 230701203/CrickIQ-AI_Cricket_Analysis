import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { readPitch } from "../../server/pitch";

export const Route = createFileRoute("/_authenticated/pitch")({ component: Pitch });

const SLIDERS = [["grass", "Grass cover"], ["moisture", "Moisture"], ["hardness", "Hardness"], ["cracks", "Cracks"], ["cloud", "Cloud cover"]] as const;

function Pitch() {
  const [venue, setVenue] = useState("Lahore");
  const [v, setV] = useState({ grass: 30, moisture: 30, hardness: 60, cracks: 20, cloud: 20 });
  const [dew, setDew] = useState(false);
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<any>(null);

  async function run() {
    setBusy(true);
    try { setRes(await readPitch({ data: { venue, ...v, dew, notes } })); }
    catch (e) { setRes({ error: String(e) }); }
    setBusy(false);
  }
  const rec = res?.venue_record, r = res?.reading;
  return (
    <div className="mx-auto max-w-3xl space-y-4 p-6">
      <h1 className="text-2xl font-semibold">Pitch reading</h1>
      <input className="w-full rounded border bg-background px-2 py-1" value={venue} onChange={(e) => setVenue(e.target.value)} placeholder="Venue or city" />
      {SLIDERS.map(([k, label]) => (
        <label key={k} className="flex items-center gap-3 text-sm"><span className="w-28">{label}</span>
          <input type="range" min={0} max={100} value={v[k]} onChange={(e) => setV({ ...v, [k]: Number(e.target.value) })} className="flex-1" /><span className="w-8">{v[k]}</span></label>))}
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={dew} onChange={(e) => setDew(e.target.checked)} />Dew expected</label>
      <textarea className="w-full rounded border bg-background p-2 text-sm" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Anything else you noticed (optional)" />
      <button className="rounded bg-primary px-3 py-1 text-primary-foreground" disabled={busy} onClick={run}>{busy ? "Reading…" : "Read pitch"}</button>
      {res?.error && <p className="text-destructive">{res.error}</p>}
      {res && !res.error && (<div className="space-y-2 rounded border p-3 text-sm">
        {rec ? <p><b>{rec.venue}</b>: {rec.matches} recent T20Is, average first innings {rec.avg_first_innings}, chasing side won {rec.chase_win_pct}%.</p>
             : <p>No venue record: fewer than 3 matches in the last 3 years for these teams.</p>}
        <p><b>Lean:</b> {r.lean} · <b>Toss:</b> {r.toss_decision} first · <b>Score:</b> {r.score_vs_venue_average} venue average</p>
        <p>{r.reasoning}</p><p><b>Selection:</b> {r.team_selection_implications}</p>
        <p className="text-xs text-muted-foreground">Pitch inputs are not in the dataset, so this reading is AI judgement on top of the real venue record.</p>
      </div>)}
    </div>
  );
}
