import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, useMemo, useEffect } from "react";
import {
  Swords,
  Shield,
  Target,
  AlertTriangle,
  Sparkles,
  Flame,
  Trophy,
  History,
  TrendingUp,
  Activity,
  Award,
} from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { teamsQuery, playersQuery } from "@/lib/data";
import { impactScore, getHeadToHeadStats, type HeadToHeadStats } from "@/lib/engine";
import { statsFor, fmt, getTeamRank, getTeamRankNumber, type Player, type Team } from "@/lib/cricket";

export const Route = createFileRoute("/_authenticated/opponent")({
  head: () => ({
    meta: [
      { title: "Opponent Analysis & Head-to-Head — CrickIQ" },
      { name: "description", content: "Real-time ICC team rankings, Head-to-Head wins/losses, danger-man analysis, and tactical blueprints." },
    ],
  }),
  component: OpponentAnalysisPage,
});

function OpponentAnalysisPage() {
  const { data: teams = [] } = useQuery(teamsQuery);
  const { data: players = [] } = useQuery(playersQuery);

  const [ourTeamId, setOurTeamId] = useState<string>("team-ind");
  const [opponentTeamId, setOpponentTeamId] = useState<string>("team-aus");

  // Prevent same team selection
  useEffect(() => {
    if (ourTeamId === opponentTeamId) {
      const alternate = (teams as Team[]).find((t) => t.id !== ourTeamId);
      if (alternate) setOpponentTeamId(alternate.id);
    }
  }, [ourTeamId, opponentTeamId, teams]);

  const ourTeam = (teams as Team[]).find((t) => t.id === ourTeamId) || teams[0];
  const opponentTeam =
    (teams as Team[]).find((t) => t.id === opponentTeamId) ||
    (teams as Team[]).find((t) => t.id !== ourTeam?.id) ||
    teams[1];

  const ourSquad = useMemo(
    () => (players as Player[]).filter((p) => p.team_id === ourTeam?.id),
    [players, ourTeam],
  );

  const oppSquad = useMemo(
    () => (players as Player[]).filter((p) => p.team_id === opponentTeam?.id),
    [players, opponentTeam],
  );

  // Real-time ranks
  const ourRank = useMemo(() => getTeamRank(ourTeam as Team, teams as Team[]), [ourTeam, teams]);
  const oppRank = useMemo(() => getTeamRank(opponentTeam as Team, teams as Team[]), [opponentTeam, teams]);

  // Head-to-Head calculation
  const h2h: HeadToHeadStats | null = useMemo(() => {
    if (!ourTeam || !opponentTeam) return null;
    return getHeadToHeadStats(ourTeam as Team, opponentTeam as Team);
  }, [ourTeam, opponentTeam]);

  // Top threats from opponent
  const oppThreats = useMemo(() => {
    return [...oppSquad]
      .map((p) => ({ p, imp: impactScore(p), s: statsFor(p) }))
      .sort((a, b) => b.imp.total - a.imp.total)
      .slice(0, 5);
  }, [oppSquad]);

  const sortedTeams = useMemo(() => {
    return [...(teams as Team[])].sort(
      (a, b) => getTeamRankNumber(a, teams as Team[]) - getTeamRankNumber(b, teams as Team[]),
    );
  }, [teams]);

  return (
    <AppShell
      title="Opponent Matchup & Head-to-Head"
      subtitle="Official ICC rankings, historical head-to-head records, danger-man threat intelligence, and game plans."
    >
      {/* 1. Team Selection Bar */}
      <div className="panel p-5 grid gap-4 md:grid-cols-2 items-center">
        {/* Our Team */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary flex items-center gap-1.5">
              <Shield className="size-3.5" /> Our Team
            </span>
            <Badge variant="outline" className="text-[10px] font-bold text-primary border-primary/30">
              Rank: {ourRank}
            </Badge>
          </div>
          <Select value={ourTeamId} onValueChange={setOurTeamId}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sortedTeams.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.flag} {t.name} (Rank: {getTeamRank(t, teams as Team[])})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Opponent Team */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-destructive flex items-center gap-1.5">
              <Swords className="size-3.5" /> Opponent Team
            </span>
            <Badge variant="outline" className="text-[10px] font-bold text-destructive border-destructive/30">
              Rank: {oppRank}
            </Badge>
          </div>
          <Select value={opponentTeamId} onValueChange={setOpponentTeamId}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sortedTeams
                .filter((t) => t.id !== ourTeamId)
                .map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.flag} {t.name} (Rank: {getTeamRank(t, teams as Team[])})
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* 2. Head-to-Head Showcase Panel */}
      {h2h && ourTeam && opponentTeam && (
        <div className="mt-6 panel p-6 space-y-6">
          {/* Top Banner: Rank & Team Showdown */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-border/60">
            {/* Our Team Side */}
            <div className="flex items-center gap-4 text-left w-full md:w-auto">
              <div className="grid size-14 place-items-center rounded-2xl bg-primary/10 border border-primary/30 text-3xl shadow-sm">
                {ourTeam.flag}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-2xl font-black">{ourTeam.name}</h3>
                  <Badge className="bg-primary text-primary-foreground font-bold text-xs">
                    {ourRank} in the World
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Official Rating Points: <span className="font-mono font-bold text-foreground">{ourTeam.t20i_rating}</span>
                </p>
              </div>
            </div>

            {/* Middle VS Badge & Win Lead Indicator */}
            <div className="text-center px-4 py-2 rounded-xl bg-muted/60 border border-border/60 flex flex-col items-center">
              <span className="text-xs font-black tracking-widest text-muted-foreground uppercase flex items-center gap-1">
                <History className="size-3.5" /> Head to Head
              </span>
              <span className="text-lg font-black font-display text-foreground mt-0.5">
                {h2h.totalMatches} Matches Played
              </span>
              <span className="text-[11px] font-semibold text-primary mt-0.5">
                {h2h.leaderTeam
                  ? `${h2h.leaderTeam.flag} ${h2h.leaderTeam.short_name} leads by ${h2h.winLead} wins`
                  : "Series perfectly balanced"}
              </span>
            </div>

            {/* Opponent Team Side */}
            <div className="flex items-center gap-4 text-right w-full md:w-auto justify-end">
              <div>
                <div className="flex items-center gap-2 justify-end">
                  <Badge className="bg-destructive text-destructive-foreground font-bold text-xs">
                    {oppRank} in the World
                  </Badge>
                  <h3 className="font-display text-2xl font-black">{opponentTeam.name}</h3>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Official Rating Points: <span className="font-mono font-bold text-foreground">{opponentTeam.t20i_rating}</span>
                </p>
              </div>
              <div className="grid size-14 place-items-center rounded-2xl bg-destructive/10 border border-destructive/30 text-3xl shadow-sm">
                {opponentTeam.flag}
              </div>
            </div>
          </div>

          {/* Win / Loss Breakdown Cards & Visual Bar */}
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-3 text-center">
              {/* Our Wins */}
              <div className="rounded-xl border border-primary/30 bg-primary/5 p-3">
                <span className="text-xs font-semibold text-primary">{ourTeam.short_name} Wins</span>
                <p className="font-display text-2xl font-black text-primary mt-1">
                  {h2h.team1Wins}{" "}
                  <span className="text-xs font-normal text-muted-foreground">({h2h.team1WinPct}%)</span>
                </p>
              </div>

              {/* Ties / NR */}
              <div className="rounded-xl border border-border/60 bg-card p-3">
                <span className="text-xs font-semibold text-muted-foreground">Ties / No Results</span>
                <p className="font-display text-2xl font-black text-foreground mt-1">
                  {h2h.ties + h2h.noResults}
                </p>
              </div>

              {/* Opponent Wins */}
              <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-3">
                <span className="text-xs font-semibold text-destructive">{opponentTeam.short_name} Wins</span>
                <p className="font-display text-2xl font-black text-destructive mt-1">
                  {h2h.team2Wins}{" "}
                  <span className="text-xs font-normal text-muted-foreground">({h2h.team2WinPct}%)</span>
                </p>
              </div>
            </div>

            {/* Visual Win Ratio Bar */}
            <div className="w-full bg-muted/80 rounded-full h-3 overflow-hidden flex shadow-inner">
              <div
                className="bg-primary h-full transition-all duration-500"
                style={{ width: `${Math.max(h2h.team1WinPct, 5)}%` }}
                title={`${ourTeam.short_name}: ${h2h.team1WinPct}%`}
              />
              {h2h.noResults > 0 && (
                <div
                  className="bg-muted-foreground/40 h-full"
                  style={{ width: `${Math.round((h2h.noResults / h2h.totalMatches) * 100)}%` }}
                  title="No Result / Tie"
                />
              )}
              <div
                className="bg-destructive h-full transition-all duration-500"
                style={{ width: `${Math.max(h2h.team2WinPct, 5)}%` }}
                title={`${opponentTeam.short_name}: ${h2h.team2WinPct}%`}
              />
            </div>
            <div className="flex justify-between text-[11px] text-muted-foreground px-1">
              <span>{ourTeam.flag} {ourTeam.name} Win Rate: {h2h.team1WinPct}%</span>
              <span>{opponentTeam.flag} {opponentTeam.name} Win Rate: {h2h.team2WinPct}%</span>
            </div>
          </div>

          {/* Key Head-to-Head Records & Recent Form */}
          <div className="grid gap-4 md:grid-cols-2 pt-2">
            {/* Left: Recent 5 Encounters Timeline */}
            <div className="rounded-xl border border-border/70 bg-card/60 p-4 space-y-3">
              <h4 className="font-display text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <TrendingUp className="size-3.5 text-primary" /> Recent Encounters Form Guide
              </h4>
              <div className="space-y-2">
                {h2h.recentForm.map((match, idx) => {
                  const isOurWin = match.winnerShort === ourTeam.short_name;
                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2 rounded-lg bg-background border border-border/50 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={isOurWin ? "default" : "destructive"}
                          className="font-mono text-[10px] px-1.5 py-0.5"
                        >
                          {match.winnerShort} WON
                        </Badge>
                        <span className="font-medium text-foreground">by {match.margin}</span>
                      </div>
                      <span className="text-[11px] text-muted-foreground">
                        {match.venue} ({match.year})
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Key Matchup Records */}
            <div className="rounded-xl border border-border/70 bg-card/60 p-4 space-y-3">
              <h4 className="font-display text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Award className="size-3.5 text-primary" /> Head-to-Head Match Records
              </h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg bg-background border border-border/50 p-3 text-center">
                  <span className="text-muted-foreground text-[11px]">Avg 1st Innings Score</span>
                  <p className="font-display font-black text-lg text-primary mt-0.5">
                    {h2h.avgFirstInnings} runs
                  </p>
                </div>
                <div className="rounded-lg bg-background border border-border/50 p-3 text-center">
                  <span className="text-muted-foreground text-[11px]">Highest H2H Total</span>
                  <p className="font-display font-black text-lg text-foreground mt-0.5">
                    {h2h.highestScore.score} <span className="text-xs font-normal">({h2h.highestScore.teamShort})</span>
                  </p>
                </div>
                <div className="rounded-lg bg-background border border-border/50 p-3 text-center col-span-2">
                  <span className="text-muted-foreground text-[11px]">Lowest H2H Defended / Recorded</span>
                  <p className="font-display font-bold text-sm text-muted-foreground mt-0.5">
                    {h2h.lowestScore.score} all out ({h2h.lowestScore.teamShort})
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Key Opponent Threat Cards */}
      <div className="mt-6 panel p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-border/50 pb-3">
          <div>
            <h3 className="font-display text-base font-semibold flex items-center gap-2">
              <Flame className="size-4 text-destructive" /> Top Danger Men to Counter
            </h3>
            <p className="text-xs text-muted-foreground">
              Highest-impact cricketers in {opponentTeam?.name}'s current squad with customized tactical counter-plans.
            </p>
          </div>
          <Badge variant="destructive" className="text-xs">
            {oppThreats.length} Danger Targets
          </Badge>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {oppThreats.map(({ p, imp, s }, index) => {
            const isPacer = p.role === "bowler" && /fast|medium/i.test(p.bowling_style || "");
            const isSpin = p.role === "bowler" && /spin|break|orthodox/i.test(p.bowling_style || "");

            let counterPlan = "Bowl hard lengths on off stump; pack deep point and cover.";
            if (isPacer) {
              counterPlan = "Attack first 2 balls with backfoot punch; target his secondary variations in death.";
            } else if (isSpin) {
              counterPlan = "Use feet early in the over; sweep into vacant mid-wicket pockets.";
            } else if (p.role === "batter") {
              counterPlan = `Bring on ${p.batting_style.includes("Left") ? "off-spin / angle away" : "left-arm pace into the ribs"} inside the first 8 balls.`;
            }

            return (
              <div key={p.id} className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-xs font-mono font-bold text-destructive">#{index + 1} OPPONENT THREAT</span>
                    <h4 className="font-bold text-base text-foreground">{p.full_name}</h4>
                    <p className="text-xs text-muted-foreground capitalize">
                      {p.role} · {p.batting_style}
                    </p>
                  </div>
                  <Badge variant="destructive" className="font-mono text-xs">
                    ★ {imp.total.toFixed(1)}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs border-y border-border/50 py-2">
                  <div>
                    <p className="text-muted-foreground">Recent Form</p>
                    <p className="font-semibold">{s?.runs || 0} runs ({fmt(s?.strike_rate, 1)} SR)</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Wickets / Econ</p>
                    <p className="font-semibold">{s?.wickets || 0} wkts ({fmt(s?.economy)} econ)</p>
                  </div>
                </div>

                <div className="rounded-md bg-background/80 p-2.5 text-xs space-y-1">
                  <span className="font-semibold text-primary flex items-center gap-1">
                    <Target className="size-3" /> Counter-Strategy:
                  </span>
                  <p className="text-muted-foreground leading-relaxed">{counterPlan}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Phase-by-Phase Game Plan */}
      <div className="mt-6 panel p-5 space-y-4">
        <h3 className="font-display text-lg font-semibold flex items-center gap-2">
          <Sparkles className="size-4 text-primary" /> Phase-by-Phase Tactical Blueprint vs {opponentTeam?.name}
        </h3>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-border/60 p-4 space-y-2 bg-card/60">
            <div className="flex items-center justify-between">
              <Badge variant="outline">Overs 1 - 6</Badge>
              <span className="text-xs font-semibold text-primary">Powerplay Strategy</span>
            </div>
            <h4 className="font-semibold text-sm">New Ball Seam & Tight Lines</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Target {opponentTeam?.short_name}'s top order with lateral swing on a 5-6m hard length. Deny width outside off
              stump to nullify aggressive strokeplay.
            </p>
          </div>

          <div className="rounded-xl border border-border/60 p-4 space-y-2 bg-card/60">
            <div className="flex items-center justify-between">
              <Badge variant="outline">Overs 7 - 15</Badge>
              <span className="text-xs font-semibold text-primary">Middle Overs Squeeze</span>
            </div>
            <h4 className="font-semibold text-sm">Tandem Spin & Boundary Denial</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Deploy spin in tandem with ring fielders cutting off singles. Force {opponentTeam?.short_name} batters to hit against
              the natural turn towards the longer boundary.
            </p>
          </div>

          <div className="rounded-xl border border-border/60 p-4 space-y-2 bg-card/60">
            <div className="flex items-center justify-between">
              <Badge variant="outline">Overs 16 - 20</Badge>
              <span className="text-xs font-semibold text-primary">Death Overs Defense</span>
            </div>
            <h4 className="font-semibold text-sm">Wide Line Cutters & Blockhole Yorkers</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Target wide yorkers and back-of-the-hand slower balls to take the ball away from the hitting arc. Protect deep
              point and cow corner.
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
