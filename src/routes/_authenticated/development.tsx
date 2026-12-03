import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { developmentPlan, listPlayers } from "../../server/dev";

export const Route = createFileRoute("/_authenticated/development")({ component: Development });

function Development() {
  const [list, setList] = useState<{ name: string; team: string; role: string }[]>([]);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<any>(null);
  useEffect(() => { listPlayers().then((l) => { setList(l); setName(l[0]?.name ?? ""); }); }, []);

  async function run() {
    setBusy(true);
    try { setRes(await developmentPlan({ data: { name } })); }
    catch (e) { setRes({ ok: false, error: String(e) }); }
    setBusy(false);
  }
  return (
    <div className="mx-auto max-w-3xl space-y-4 p-6">
      <h1 className="text-2xl font-semibold">Player development</h1>
      <div className="flex gap-3">
        <select className="flex-1 rounded border bg-background px-2 py-1" value={name} onChange={(e) => setName(e.target.value)}>
          {list.map((p) => <option key={p.name} value={p.name}>{p.name} ({p.team}, {p.role})</option>)}
        </select>
        <button className="rounded bg-primary px-3 py-1 text-primary-foreground" disabled={busy || !name} onClick={run}>{busy ? "Analysing…" : "Analyse"}</button>
      </div>
      {res && !res.ok && <p className="text-destructive">{res.error}</p>}
      {res?.ok && (<>
        <table className="w-full text-sm"><thead><tr className="text-left"><th>Phase</th><th>Bat SR</th><th>Dataset SR</th><th>Bat pctl</th><th>Econ</th><th>Dataset econ</th><th>Bowl pctl</th></tr></thead>
          <tbody>{res.profile.phases.map((p: any) => (<tr key={p.phase} className="border-t"><td>{p.phase}</td>
            <td>{p.batting.strike_rate ?? "–"}</td><td>{p.batting.dataset_strike_rate}</td><td>{p.batting.percentile ?? "–"}</td>
            <td>{p.bowling.economy ?? "–"}</td><td>{p.bowling.dataset_economy}</td><td>{p.bowling.percentile ?? "–"}</td></tr>))}</tbody></table>
        <div className="grid gap-3 text-sm sm:grid-cols-2">
          <div><b>Strengths</b><ul className="list-disc pl-5">{res.plan.strengths.map((s: string) => <li key={s}>{s}</li>)}</ul></div>
          <div><b>Weaknesses</b><ul className="list-disc pl-5">{res.plan.weaknesses.map((s: string) => <li key={s}>{s}</li>)}</ul></div>
        </div>
        <div className="space-y-1 text-sm"><b>Training</b>{res.plan.training.map((t: any) => <p key={t.focus}><b>{t.focus}:</b> {t.drill}</p>)}</div>
        <p className="text-xs text-muted-foreground">{res.plan.data_caveats}</p>
      </>)}
    </div>
  );
}
