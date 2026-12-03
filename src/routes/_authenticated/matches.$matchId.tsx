import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import {
  ArrowLeft,
  RotateCcw,
  Sparkles,
  Zap,
  Activity,
  Trophy,
  Users,
  TrendingUp,
  Award,
  Shield,
  Radio,
} from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { matchQuery, playersQuery, recordMatchBall, updateLocalMatch, qk } from "@/lib/data";
import { predictWinner, impactScore } from "@/lib/engine";
import type { Player, Team } from "@/lib/cricket";
import type { Match, Ball, Innings } from "@/lib/mock-data";

export const Route = createFileRoute("/_authenticated/matches/$matchId")({
  head: () => ({
    meta: [
      { title: "Live Match Scorer — CrickIQ" },
      { name: "description", content: "Real-time ball-by-ball cricket scoring, commentary, scorecard, and AI win predictor." },
    ],
  }),
  component: MatchDetailPage,
});

function MatchDetailPage() {
  const { matchId } = useParams({ from: "/_authenticated/matches/$matchId" });
  const queryClient = useQueryClient();
  const { data: match } = useQuery(matchQuery(matchId));
  const { data: allPlayers = [] } = useQuery(playersQuery);

  const homeSquad = useMemo(() => {
    return (allPlayers as Player[]).filter((p) => p.team_id === match?.home_team_id);
  }, [allPlayers, match]);

  const awaySquad = useMemo(() => {
    return (allPlayers as Player[]).filter((p) => p.team_id === match?.away_team_id);
  }, [allPlayers, match]);

  // Scoring controls state
  const [strikerId, setStrikerId] = useState<string>("");
  const [nonStrikerId, setNonStrikerId] = useState<string>("");
  const [bowlerId, setBowlerId] = useState<string>("");
  const [customCommentary, setCustomCommentary] = useState("");

  const currentInnings = match?.innings?.[0];
  const home = match?.home;
  const away = match?.away;

  // Active batter & bowler defaults
  const activeStriker = homeSquad.find((p) => p.id === strikerId) || homeSquad[0];
  const activeNonStriker = homeSquad.find((p) => p.id === nonStrikerId) || homeSquad[1];
  const activeBowler = awaySquad.find((p) => p.id === bowlerId) || awaySquad[awaySquad.length - 1];

  // AI Win Prediction
  const winPrediction = useMemo(() => {
    if (!home || !away) return null;
    return predictWinner({
      home,
      away,
      homeSquad: homeSquad.length ? homeSquad : [],
      awaySquad: awaySquad.length ? awaySquad : [],
      venueAvgFirstInnings: match?.venue?.avg_first_innings || 170,
      homeIsHost: true,
      pitch: {
        grass_cover: 45,
        moisture: 50,
        hardness: 60,
        cracks: 30,
        bounce: 60,
        weather: "Clear",
        dew_expected: false,
      },
    });
  }, [home, away, homeSquad, awaySquad, match]);

  // Score stats calculations
  const totalRuns = currentInnings?.runs || 0;
  const totalWickets = currentInnings?.wickets || 0;
  const totalBalls = currentInnings?.balls || 0;
  const currentOvers = `${Math.floor(totalBalls / 6)}.${totalBalls % 6}`;
  const runRate = totalBalls > 0 ? ((totalRuns / totalBalls) * 6).toFixed(2) : "0.00";
  const projectedScore = totalBalls > 12 ? Math.round((totalRuns / totalBalls) * 120) : winPrediction?.projectedFirstInnings || 175;

  // Current over balls
  const currentOverNumber = Math.floor(totalBalls / 6);
  const recentBalls = (match?.balls || []).slice(0, 12);
  const thisOverBalls = (match?.balls || []).filter((b) => b.over_number === currentOverNumber);

  function handleScoreBall(runs: number, extraType: "wide" | "no-ball" | "bye" | "leg-bye" | "penalty" | null = null, isWicket = false, wicketType: string | null = null) {
    if (!match) return;

    let commentaryText = customCommentary;
    if (!commentaryText) {
      if (isWicket) {
        commentaryText = `${currentOvers} ${activeBowler?.full_name || "Bowler"} to ${activeStriker?.full_name || "Batter"}, OUT! ${wicketType || "Dismissed"}! Big breakthrough!`;
      } else if (extraType === "wide") {
        commentaryText = `${currentOvers} ${activeBowler?.full_name || "Bowler"} to ${activeStriker?.full_name || "Batter"}, Wide ball down the leg side.`;
      } else if (extraType === "no-ball") {
        commentaryText = `${currentOvers} ${activeBowler?.full_name || "Bowler"} to ${activeStriker?.full_name || "Batter"}, NO BALL! Overstepping, free hit coming up.`;
      } else if (runs === 4) {
        commentaryText = `${currentOvers} ${activeBowler?.full_name || "Bowler"} to ${activeStriker?.full_name || "Batter"}, FOUR! Cracking drive through the covers!`;
      } else if (runs === 6) {
        commentaryText = `${currentOvers} ${activeBowler?.full_name || "Bowler"} to ${activeStriker?.full_name || "Batter"}, SIX! Clean strike into the second tier!`;
      } else if (runs === 0) {
        commentaryText = `${currentOvers} ${activeBowler?.full_name || "Bowler"} to ${activeStriker?.full_name || "Batter"}, no run, defended solidly towards mid-off.`;
      } else {
        commentaryText = `${currentOvers} ${activeBowler?.full_name || "Bowler"} to ${activeStriker?.full_name || "Batter"}, ${runs} run${runs > 1 ? "s" : ""}, pushed into the gap.`;
      }
    }

    const extraRuns = extraType === "wide" || extraType === "no-ball" ? 1 : extraType === "penalty" ? 5 : 0;
    const runsOffBat = extraType === "wide" ? 0 : runs;

    recordMatchBall(match.id, {
      innings_id: currentInnings?.id || "inn-1",
      over_number: currentOverNumber,
      ball_number: (totalBalls % 6) + 1,
      batter_id: activeStriker?.id,
      batter_name: activeStriker?.full_name,
      non_striker_id: activeNonStriker?.id,
      bowler_id: activeBowler?.id,
      bowler_name: activeBowler?.full_name,
      runs_off_bat: runsOffBat,
      extra_runs: extraRuns,
      extra_type: extraType,
      is_wicket: isWicket,
      wicket_type: wicketType,
      dismissed_player_id: isWicket ? activeStriker?.id : null,
      commentary: commentaryText,
    });

    // Rotate strike on odd runs
    if (runs % 2 === 1 && !isWicket) {
      const temp = strikerId || homeSquad[0]?.id;
      setStrikerId(nonStrikerId || homeSquad[1]?.id);
      setNonStrikerId(temp);
    }

    setCustomCommentary("");
    queryClient.invalidateQueries({ queryKey: qk.match(match.id) });
    queryClient.invalidateQueries({ queryKey: qk.matches });
    toast.success(isWicket ? `WICKET! ${wicketType}` : `Recorded +${runsOffBat + extraRuns} runs`);
  }

  function handleUndoLastBall() {
    if (!match || !match.balls || match.balls.length === 0) {
      toast.error("No balls to undo");
      return;
    }
    const lastBall = match.balls[0];
    const remainingBalls = match.balls.slice(1);
    match.balls = remainingBalls;

    if (currentInnings) {
      currentInnings.runs = Math.max(0, currentInnings.runs - (lastBall.runs_off_bat + lastBall.extra_runs));
      if (lastBall.extra_runs > 0) currentInnings.extras = Math.max(0, currentInnings.extras - lastBall.extra_runs);
      if (lastBall.extra_type !== "wide" && lastBall.extra_type !== "no-ball") {
        currentInnings.balls = Math.max(0, currentInnings.balls - 1);
      }
      if (lastBall.is_wicket) {
        currentInnings.wickets = Math.max(0, currentInnings.wickets - 1);
      }
      currentInnings.is_complete = false;
    }

    updateLocalMatch(match);
    queryClient.invalidateQueries({ queryKey: qk.match(match.id) });
    queryClient.invalidateQueries({ queryKey: qk.matches });
    toast.info("Undid last ball");
  }

  function toggleMatchStatus(status: "scheduled" | "live" | "completed") {
    if (!match) return;
    match.status = status;
    if (status === "completed") {
      match.result_text = `${match.home?.short_name} scored ${totalRuns}/${totalWickets} (${currentOvers} ov)`;
    }
    updateLocalMatch(match);
    queryClient.invalidateQueries({ queryKey: qk.match(match.id) });
    queryClient.invalidateQueries({ queryKey: qk.matches });
    toast.success(`Match marked as ${status}`);
  }

  if (!match) {
    return (
      <AppShell title="Match Not Found">
        <div className="py-12 text-center">
          <p className="text-muted-foreground">The requested match could not be found.</p>
          <Button asChild className="mt-4" size="sm">
            <Link to="/matches">Back to Matches</Link>
          </Button>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      title={`${home?.short_name || "Team 1"} vs ${away?.short_name || "Team 2"}`}
      subtitle={`${match.tournament?.name || "Bilateral Series"} · ${match.venue?.name || "Venue TBC"}`}
      actions={
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/matches">
              <ArrowLeft className="size-4 mr-1" /> Back
            </Link>
          </Button>
          <Select value={match.status} onValueChange={(val: any) => toggleMatchStatus(val)}>
            <SelectTrigger className="h-8 text-xs w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="scheduled">Scheduled</SelectItem>
              <SelectItem value="live">🔴 Live Now</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      }
    >
      {/* Live Match Hero Banner */}
      <div className="rounded-xl border border-border/80 bg-gradient-to-r from-card via-card to-secondary/30 p-6 shadow-sm">
        <div className="grid gap-6 md:grid-cols-12 items-center">
          {/* Teams and Big Score Display */}
          <div className="md:col-span-7 space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{home?.flag}</span>
              <div>
                <h2 className="font-display text-3xl font-bold tracking-tight">
                  {home?.name}
                  <span className="ml-3 font-mono text-primary font-extrabold">
                    {totalRuns}/{totalWickets}
                  </span>
                  <span className="ml-2 text-base text-muted-foreground font-normal">
                    ({currentOvers} / {match.overs} ov)
                  </span>
                </h2>
                <p className="text-xs text-muted-foreground">
                  Batting 1st Innings · CRR: <span className="font-semibold text-foreground">{runRate}</span> · Proj: <span className="font-semibold text-foreground">{projectedScore}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 opacity-80">
              <span className="text-2xl">{away?.flag}</span>
              <div>
                <p className="font-display text-lg font-semibold text-muted-foreground">
                  {away?.name} <span className="text-xs font-normal">Yet to bat</span>
                </p>
              </div>
            </div>
          </div>

          {/* AI Win Probability Quick Bar */}
          {winPrediction && (
            <div className="md:col-span-5 rounded-lg border border-border/60 bg-background/50 p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold flex items-center gap-1.5 text-primary">
                  <Sparkles className="size-3.5" /> AI Win Probability
                </span>
                <Badge variant="outline" className="text-[10px]">
                  {winPrediction.modelVersion}
                </Badge>
              </div>

              <div className="flex items-center justify-between text-xs font-semibold">
                <span>{home?.short_name} {winPrediction.homeWinPct}%</span>
                <span>{away?.short_name} {winPrediction.awayWinPct}%</span>
              </div>

              <Progress value={winPrediction.homeWinPct} className="h-2.5" />

              <p className="text-[11px] text-muted-foreground line-clamp-1">
                Factor: {winPrediction.factors[0]?.label} ({winPrediction.factors[0]?.value})
              </p>
            </div>
          )}
        </div>

        {/* Over summary balls */}
        <div className="mt-5 pt-4 border-t border-border/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-muted-foreground uppercase">This Over:</span>
            <div className="flex items-center gap-1.5">
              {thisOverBalls.length === 0 ? (
                <span className="text-xs text-muted-foreground italic">Over starting...</span>
              ) : (
                thisOverBalls.map((b) => (
                  <span
                    key={b.id}
                    className={`grid size-7 place-items-center rounded-full text-xs font-bold ${
                      b.is_wicket
                        ? "bg-destructive text-destructive-foreground"
                        : b.runs_off_bat === 6
                        ? "bg-purple-600 text-white"
                        : b.runs_off_bat === 4
                        ? "bg-blue-600 text-white"
                        : b.extra_runs > 0
                        ? "bg-amber-500 text-white"
                        : "bg-secondary text-secondary-foreground"
                    }`}
                  >
                    {b.is_wicket ? "W" : b.extra_type === "wide" ? "Wd" : b.extra_type === "no-ball" ? "Nb" : b.runs_off_bat}
                  </span>
                ))
              )}
            </div>
          </div>

          <Button size="sm" variant="ghost" onClick={handleUndoLastBall} className="h-7 text-xs text-muted-foreground">
            <RotateCcw className="size-3 mr-1" /> Undo Last Ball
          </Button>
        </div>
      </div>

      {/* Main Scorer & Analytics Workspace */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Left 7 Columns: Ball Scorer & Commentary */}
        <div className="space-y-6 lg:col-span-7">
          {/* Interactive Ball-by-Ball Control Panel */}
          <div className="panel p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-border/50 pb-3">
              <h3 className="font-display text-base font-semibold flex items-center gap-2">
                <Radio className="size-4 text-primary" /> Live Scorer Controls
              </h3>
              <Badge variant="secondary">Innings 1</Badge>
            </div>

            {/* Active Players Selectors */}
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-medium text-muted-foreground">🏏 Striker</Label>
                <Select value={strikerId || homeSquad[0]?.id} onValueChange={setStrikerId}>
                  <SelectTrigger className="h-8 text-xs truncate">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {homeSquad.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.full_name} ({p.role})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-medium text-muted-foreground">🏃 Non-Striker</Label>
                <Select value={nonStrikerId || homeSquad[1]?.id} onValueChange={setNonStrikerId}>
                  <SelectTrigger className="h-8 text-xs truncate">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {homeSquad.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.full_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-medium text-muted-foreground">🎯 Bowler</Label>
                <Select value={bowlerId || awaySquad[awaySquad.length - 1]?.id} onValueChange={setBowlerId}>
                  <SelectTrigger className="h-8 text-xs truncate">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {awaySquad.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.full_name} ({p.bowling_style || "Pace"})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Main Scoring Buttons */}
            <div className="space-y-3 pt-2">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Runs off Bat</Label>
              <div className="grid grid-cols-6 gap-2">
                {[0, 1, 2, 3, 4, 6].map((runs) => (
                  <Button
                    key={runs}
                    size="lg"
                    variant={runs === 4 || runs === 6 ? "default" : "secondary"}
                    className={`font-mono text-base font-bold h-12 ${
                      runs === 6 ? "bg-purple-600 hover:bg-purple-700 text-white" : runs === 4 ? "bg-blue-600 hover:bg-blue-700 text-white" : ""
                    }`}
                    onClick={() => handleScoreBall(runs)}
                  >
                    {runs === 0 ? "• Dot" : `+${runs}`}
                  </Button>
                ))}
              </div>
            </div>

            {/* Extras & Wicket Buttons */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Extras</Label>
                <div className="grid grid-cols-2 gap-1.5">
                  <Button size="sm" variant="outline" onClick={() => handleScoreBall(0, "wide")}>
                    Wide (+1)
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleScoreBall(0, "no-ball")}>
                    No Ball (+1)
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleScoreBall(1, "bye")}>
                    Bye (1)
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleScoreBall(1, "leg-bye")}>
                    Leg Bye (1)
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-destructive">Wicket Event</Label>
                <div className="grid grid-cols-2 gap-1.5">
                  <Button size="sm" variant="destructive" onClick={() => handleScoreBall(0, null, true, "Bowled")}>
                    ⚡ Bowled
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleScoreBall(0, null, true, "Caught")}>
                    🧤 Caught
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleScoreBall(0, null, true, "LBW")}>
                    🦵 LBW
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleScoreBall(0, null, true, "Run Out")}>
                    🏃 Run Out
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Live Commentary Feed */}
          <div className="panel p-5">
            <h3 className="font-display text-base font-semibold border-b border-border/50 pb-3">
              Live Ball-by-Ball Commentary
            </h3>
            <div className="mt-3 space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {(match.balls || []).length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">No commentary yet. Start scoring above!</p>
              ) : (
                (match.balls || []).map((b) => (
                  <div key={b.id} className="rounded-md border border-border/40 p-2.5 text-xs hover:bg-secondary/40 transition-colors">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-semibold text-primary">
                        {b.over_number}.{b.ball_number}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {new Date(b.created_at).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="mt-1 leading-relaxed text-foreground">{b.commentary}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right 5 Columns: Scorecard & Win Predictor Insights */}
        <div className="space-y-6 lg:col-span-5">
          <Tabs defaultValue="scorecard">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="scorecard">Scorecard</TabsTrigger>
              <TabsTrigger value="ai-engine">AI Match Intel</TabsTrigger>
            </TabsList>

            <TabsContent value="scorecard" className="space-y-4 mt-4">
              {/* Batting Scorecard */}
              <div className="panel p-4 overflow-x-auto">
                <h4 className="font-display text-sm font-semibold mb-2">{home?.name} Batting</h4>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Batter</TableHead>
                      <TableHead className="text-right">R</TableHead>
                      <TableHead className="text-right">B</TableHead>
                      <TableHead className="text-right">SR</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {homeSquad.slice(0, 6).map((p, idx) => {
                      // Estimate live batting line
                      const isCurrentlyBatting = p.id === activeStriker?.id || p.id === activeNonStriker?.id;
                      const runs = idx === 0 ? Math.round(totalRuns * 0.42) : idx === 1 ? Math.round(totalRuns * 0.28) : Math.round(totalRuns * 0.15);
                      const balls = Math.max(1, Math.round(runs * 0.7));
                      const sr = Number(((runs * 100) / balls).toFixed(1));

                      return (
                        <TableRow key={p.id}>
                          <TableCell className="font-medium text-xs">
                            {p.full_name} {isCurrentlyBatting && <span className="text-primary font-bold ml-1">*</span>}
                          </TableCell>
                          <TableCell className="text-right font-bold">{runs}</TableCell>
                          <TableCell className="text-right text-muted-foreground">{balls}</TableCell>
                          <TableCell className="text-right font-mono">{sr}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* Bowling Figures */}
              <div className="panel p-4 overflow-x-auto">
                <h4 className="font-display text-sm font-semibold mb-2">{away?.name} Bowling</h4>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Bowler</TableHead>
                      <TableHead className="text-right">O</TableHead>
                      <TableHead className="text-right">R</TableHead>
                      <TableHead className="text-right">W</TableHead>
                      <TableHead className="text-right">Econ</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {awaySquad.filter((p) => p.role === "bowler" || p.role === "all-rounder").slice(0, 4).map((p, idx) => {
                      const oversBowled = Math.min(4, Math.max(1, Math.floor((totalBalls / 24)) + (idx === 0 ? 1 : 0)));
                      const runsGiven = Math.round(totalRuns * 0.25);
                      const wkts = idx === 0 ? Math.min(totalWickets, 2) : 0;
                      const econ = Number(((runsGiven / oversBowled)).toFixed(2));

                      return (
                        <TableRow key={p.id}>
                          <TableCell className="font-medium text-xs">{p.full_name}</TableCell>
                          <TableCell className="text-right">{oversBowled}.0</TableCell>
                          <TableCell className="text-right">{runsGiven}</TableCell>
                          <TableCell className="text-right font-bold text-destructive">{wkts}</TableCell>
                          <TableCell className="text-right font-mono">{econ}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="ai-engine" className="space-y-4 mt-4">
              {winPrediction && (
                <div className="panel p-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="size-5 text-primary" />
                    <div>
                      <h4 className="font-display text-base font-semibold">AI Decision Factors</h4>
                      <p className="text-xs text-muted-foreground">Transparent model parameters</p>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {winPrediction.factors.map((f, i) => (
                      <div key={i} className="rounded-lg border border-border/60 p-3 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold">{f.label}</span>
                          <Badge variant={f.weight > 0 ? "default" : "secondary"}>
                            {f.weight > 0 ? `+${(f.weight * 100).toFixed(0)}% edge` : `${(f.weight * 100).toFixed(0)}% drag`}
                          </Badge>
                        </div>
                        <p className="mt-1 text-muted-foreground">{f.value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-lg bg-secondary/50 p-3 text-xs space-y-1">
                    <p className="font-semibold text-foreground">Projected Par Score:</p>
                    <p className="text-muted-foreground font-mono text-sm">
                      {winPrediction.projectedFirstInnings} runs at {match.venue?.name || "venue"}
                    </p>
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </AppShell>
  );
}
