import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Users, Target, Activity, Shield, Award, CheckCircle2, ChevronRight } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { playersQuery, teamsQuery } from "@/lib/data";
import { age, fmt, statsFor, type Player, type Team } from "@/lib/cricket";
import { impactScore, developmentPlan } from "@/lib/engine";

export const Route = createFileRoute("/_authenticated/teams")({
  head: () => ({
    meta: [
      { title: "Teams & Players — CrickIQ" },
      { name: "description", content: "Squad registry with three-year T20I batting, bowling and impact metrics." },
    ],
  }),
  component: TeamsPage,
});

function TeamsPage() {
  const { data: teams = [] } = useQuery(teamsQuery);
  const { data: players = [] } = useQuery(playersQuery);

  const [teamId, setTeamId] = useState<string | "all">("all");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [q, setQ] = useState("");

  const [detailPlayer, setDetailPlayer] = useState<Player | null>(null);

  const rows = useMemo(() => {
    return (players as Player[])
      .filter((p) => (teamId === "all" ? true : p.team_id === teamId))
      .filter((p) => (roleFilter === "all" ? true : p.role === roleFilter))
      .filter((p) => p.full_name.toLowerCase().includes(q.toLowerCase()))
      .map((p) => ({ p, s: statsFor(p), imp: impactScore(p) }))
      .sort((a, b) => b.imp.total - a.imp.total);
  }, [players, teamId, roleFilter, q]);

  const detailStatsLast3y = detailPlayer ? statsFor(detailPlayer, "last_3y") : null;
  const detailStatsCareer = detailPlayer ? statsFor(detailPlayer, "career") : null;
  const detailPlan = detailPlayer ? developmentPlan(detailPlayer, detailPlayer.player_phase_stats || []) : null;

  return (
    <AppShell title="Teams & Players" subtitle="Real T20I records for the last three years, plus career context.">
      {/* Team Filter Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setTeamId("all")}
          className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
            teamId === "all" ? "bg-primary text-primary-foreground shadow-sm" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
          }`}
        >
          🌍 All Teams ({players.length})
        </button>
        {(teams as Team[]).map((t) => (
          <button
            key={t.id}
            onClick={() => setTeamId(t.id)}
            className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
              teamId === t.id ? "bg-primary text-primary-foreground shadow-sm" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            }`}
          >
            {t.flag} {t.name} <span className="text-xs opacity-75">#{t.t20i_rating}</span>
          </button>
        ))}
      </div>

      {/* Role Filters and Search */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "all", label: "All Roles" },
            { id: "batter", label: "Batters" },
            { id: "bowler", label: "Bowlers" },
            { id: "all-rounder", label: "All-Rounders" },
            { id: "wicketkeeper", label: "Wicketkeepers" },
          ].map((r) => (
            <button
              key={r.id}
              onClick={() => setRoleFilter(r.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                roleFilter === r.id
                  ? "bg-primary/20 text-primary border border-primary/40 font-semibold"
                  : "bg-secondary/60 text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div className="w-full sm:w-64">
          <Input placeholder="Search player name…" value={q} onChange={(e) => setQ(e.target.value)} className="h-8 text-xs" />
        </div>
      </div>

      {/* Main Players Table */}
      <div className="panel mt-4 overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Player</TableHead>
              <TableHead>Role</TableHead>
              <TableHead className="text-right">Age</TableHead>
              <TableHead className="text-right">Mat</TableHead>
              <TableHead className="text-right">Runs</TableHead>
              <TableHead className="text-right">SR</TableHead>
              <TableHead className="text-right">Avg</TableHead>
              <TableHead className="text-right">Wkts</TableHead>
              <TableHead className="text-right">Econ</TableHead>
              <TableHead className="text-right">Impact</TableHead>
              <TableHead className="text-right">Profile</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(({ p, s, imp }) => (
              <TableRow key={p.id} className="hover:bg-secondary/30 transition-colors">
                <TableCell>
                  <div className="font-semibold text-sm">
                    {p.full_name} {p.is_captain ? <Badge variant="outline" className="ml-1 text-[10px]">C</Badge> : null}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {p.country} · {p.batting_style}
                    {p.bowling_style ? ` · ${p.bowling_style}` : ""}
                  </div>
                </TableCell>
                <TableCell className="capitalize text-xs">{p.role}</TableCell>
                <TableCell className="text-right text-xs">{age(p.dob) ?? "-"}</TableCell>
                <TableCell className="text-right text-xs">{s?.matches ?? 0}</TableCell>
                <TableCell className="text-right font-bold text-xs">{s?.runs ?? 0}</TableCell>
                <TableCell className="text-right text-xs font-mono">{fmt(s?.strike_rate, 1)}</TableCell>
                <TableCell className="text-right text-xs font-mono">{fmt(s?.batting_avg, 1)}</TableCell>
                <TableCell className="text-right font-bold text-xs text-destructive">{s?.wickets ?? 0}</TableCell>
                <TableCell className="text-right text-xs font-mono">{fmt(s?.economy)}</TableCell>
                <TableCell className="text-right font-bold text-primary text-xs">★ {imp.total.toFixed(1)}</TableCell>
                <TableCell className="text-right">
                  <Button size="xs" variant="ghost" onClick={() => setDetailPlayer(p)}>
                    View <ChevronRight className="size-3 ml-0.5" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Player Detail Dialog */}
      <Dialog open={!!detailPlayer} onOpenChange={(open) => !open && setDetailPlayer(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          {detailPlayer && (
            <div>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-xl font-bold">
                  <span>{detailPlayer.full_name}</span>
                  {detailPlayer.is_captain && <Badge variant="outline">Captain</Badge>}
                  <Badge variant="secondary" className="capitalize">{detailPlayer.role}</Badge>
                </DialogTitle>
                <DialogDescription>
                  {detailPlayer.country} · {detailPlayer.batting_style}
                  {detailPlayer.bowling_style ? ` · ${detailPlayer.bowling_style}` : ""}
                  {detailPlayer.dob ? ` · Age ${age(detailPlayer.dob)}` : ""}
                </DialogDescription>
              </DialogHeader>

              <div className="mt-5 space-y-5">
                {/* 3-Year vs Career Stats Comparison */}
                <div className="rounded-xl border border-border/60 p-4 space-y-3">
                  <h4 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                    Performance Summary
                  </h4>
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div className="rounded-lg bg-secondary/50 p-3 space-y-1">
                      <span className="font-semibold text-primary">Last 3 Years (T20I)</span>
                      <p className="text-muted-foreground">Matches: <strong className="text-foreground">{detailStatsLast3y?.matches || 0}</strong></p>
                      <p className="text-muted-foreground">Runs: <strong className="text-foreground">{detailStatsLast3y?.runs || 0}</strong> (SR {fmt(detailStatsLast3y?.strike_rate, 1)})</p>
                      <p className="text-muted-foreground">Wickets: <strong className="text-foreground">{detailStatsLast3y?.wickets || 0}</strong> (Econ {fmt(detailStatsLast3y?.economy)})</p>
                      <p className="text-muted-foreground">50s / 100s: <strong className="text-foreground">{detailStatsLast3y?.fifties || 0} / {detailStatsLast3y?.hundreds || 0}</strong></p>
                    </div>

                    <div className="rounded-lg bg-secondary/50 p-3 space-y-1">
                      <span className="font-semibold text-muted-foreground">Career Estimate</span>
                      <p className="text-muted-foreground">Matches: <strong className="text-foreground">{detailStatsCareer?.matches || 0}</strong></p>
                      <p className="text-muted-foreground">Runs: <strong className="text-foreground">{detailStatsCareer?.runs || 0}</strong> (Avg {fmt(detailStatsCareer?.batting_avg, 1)})</p>
                      <p className="text-muted-foreground">Wickets: <strong className="text-foreground">{detailStatsCareer?.wickets || 0}</strong></p>
                      <p className="text-muted-foreground">Best Bowling: <strong className="text-foreground">{detailStatsCareer?.best_bowling || "-"}</strong></p>
                    </div>
                  </div>
                </div>

                {/* Detected Edges & Weaknesses */}
                {detailPlan && (
                  <div className="grid gap-3 sm:grid-cols-2 text-xs">
                    <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 space-y-1">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">Key Strengths</span>
                      <ul className="space-y-1 mt-1 text-foreground">
                        {detailPlan.strengths.slice(0, 2).map((st, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span>•</span> <span>{st}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 space-y-1">
                      <span className="font-bold text-amber-600 dark:text-amber-400">Target Drills</span>
                      <p className="text-muted-foreground leading-relaxed mt-1">
                        {detailPlan.drills[0] || "Match-intensity net session"}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
