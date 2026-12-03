import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, useMemo, useEffect, type ComponentType } from "react";
import {
  Target,
  Sparkles,
  Shield,
  Copy,
  Sliders,
  Zap,
  Trophy,
  Swords,
  Info,
  CheckCircle2,
  Users,
  Flame,
  ChevronDown,
  ChevronUp,
  Lightbulb,
} from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { teamsQuery, playersQuery, venuesQuery } from "@/lib/data";
import {
  recommendXI,
  type XIRecommendation,
  type PitchInput,
  type CricketFormat,
} from "@/lib/engine";
import {
  type Player,
  type Team,
  statsFor,
  fmt,
  getTeamRank,
  getTeamRankNumber,
} from "@/lib/cricket";
import type { Venue } from "@/lib/mock-data";

export const Route = createFileRoute("/_authenticated/selection")({
  head: () => ({
    meta: [
      { title: "Playing XI Recommendation — CrickIQ" },
      {
        name: "description",
        content:
          "Algorithmic Playing XI selection with opponent matchup intelligence for T20 internationals.",
      },
    ],
  }),
  component: SelectionPage,
});

const FORMAT_CONFIGS: Record<
  CricketFormat,
  {
    label: string;
    icon: ComponentType<{ className?: string }>;
    desc: string;
    overs: string;
    focus: string;
  }
> = {
  t20: {
    label: "T20 (20-Over)",
    icon: Zap,
    desc: "Explosive strike rates, powerplay acceleration, and death overs bowling economy.",
    overs: "20 Overs per side",
    focus: "Boundary Strike Rate & Death Variations",
  },
  odi: {
    label: "ODI (50-Over)",
    icon: Trophy,
    desc: "Innings building, 50-over strike rotation, and 5 dedicated 10-over bowling quotas.",
    overs: "50 Overs per side",
    focus: "Batting Average & Middle Spell Control",
  },
  test: {
    label: "Test Match (5-Day)",
    icon: Shield,
    desc: "Defensive resilience, balls-faced longevity, and 20-wicket taking bowling capacity across 5 days.",
    overs: "Unlimited Overs / 5 Days",
    focus: "Defensive Resilience & 20 Wickets Capacity",
  },
};

function SelectionPage() {
  const { data: teams = [] } = useQuery(teamsQuery);
  const { data: players = [] } = useQuery(playersQuery);
  const { data: venues = [] } = useQuery(venuesQuery);

  const format: CricketFormat = "t20";
  const [teamId, setTeamId] = useState<string>("team-ind");
  const [opponentId, setOpponentId] = useState<string>("team-aus");
  const [venueId, setVenueId] = useState<string>("ven-2");

  // Pitch simulation inputs
  const [grassCover, setGrassCover] = useState(40);
  const [moisture, setMoisture] = useState(45);
  const [hardness, setHardness] = useState(65);
  const [cracks, setCracks] = useState(25);
  const [bounce, setBounce] = useState(60);
  const [weather, setWeather] = useState("Clear");
  const [dewExpected, setDewExpected] = useState(false);

  // Tactical selection notes visibility
  const [expandAllNotes, setExpandAllNotes] = useState(true);
  const [expandedPlayerIds, setExpandedPlayerIds] = useState<Record<string, boolean>>({});

  const togglePlayerNote = (id: string) => {
    setExpandedPlayerIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Avoid same team as opponent
  useEffect(() => {
    if (teamId === opponentId) {
      const alternate = (teams as Team[]).find((t) => t.id !== teamId);
      if (alternate) setOpponentId(alternate.id);
    }
  }, [teamId, opponentId, teams]);

  const sortedTeams = useMemo(() => {
    return [...(teams as Team[])].sort(
      (a, b) => getTeamRankNumber(a, teams as Team[]) - getTeamRankNumber(b, teams as Team[]),
    );
  }, [teams]);

  const selectedTeam = (teams as Team[]).find((t) => t.id === teamId) || teams[0];
  const selectedOpponent =
    (teams as Team[]).find((t) => t.id === opponentId) ||
    (teams as Team[]).find((t) => t.id !== selectedTeam?.id);
  const selectedVenue = (venues as Venue[]).find((v) => v.id === venueId);

  const mySquad = useMemo(() => {
    return (players as Player[]).filter((p) => p.team_id === selectedTeam?.id);
  }, [players, selectedTeam]);

  const opponentSquad = useMemo(() => {
    return (players as Player[]).filter((p) => p.team_id === selectedOpponent?.id);
  }, [players, selectedOpponent]);

  const pitchInput: PitchInput = useMemo(
    () => ({
      grass_cover: grassCover,
      moisture,
      hardness,
      cracks,
      bounce,
      weather,
      dew_expected: dewExpected,
    }),
    [grassCover, moisture, hardness, cracks, bounce, weather, dewExpected],
  );

  const recommendation: XIRecommendation | null = useMemo(() => {
    if (!mySquad.length) return null;
    return recommendXI(mySquad, {
      pitch: pitchInput,
      format,
      opponent: selectedOpponent ?? null,
      opponentSquad,
      venue: selectedVenue ?? null,
    });
  }, [mySquad, pitchInput, format, selectedOpponent, opponentSquad, selectedVenue]);

  function handlePreset(preset: "pace" | "spin" | "flat" | "balanced") {
    if (preset === "pace") {
      setGrassCover(80);
      setMoisture(70);
      setHardness(75);
      setCracks(15);
      setBounce(80);
      setWeather("Overcast");
      setDewExpected(false);
      toast.info("🟢 Applied Green Seam Preset: Batters and bowlers adapted for 140kph+ pace & bounce.");
    } else if (preset === "spin") {
      setGrassCover(15);
      setMoisture(25);
      setHardness(45);
      setCracks(70);
      setBounce(35);
      setWeather("Hot & dry");
      setDewExpected(false);
      toast.info("🟡 Applied Turning Deck Preset: Batters and spinners adapted to dominate turning tracks.");
    } else if (preset === "flat") {
      setGrassCover(20);
      setMoisture(30);
      setHardness(90);
      setCracks(10);
      setBounce(75);
      setWeather("Clear");
      setDewExpected(true);
      toast.info("⚡ Applied High-Scoring Highway Preset: Maximum boundary intent prioritized.");
    } else {
      setGrassCover(45);
      setMoisture(45);
      setHardness(60);
      setCracks(25);
      setBounce(60);
      setWeather("Clear");
      setDewExpected(false);
      toast.info("⚖️ Applied Balanced Pitch Preset.");
    }
  }

  function copyLineup() {
    if (!recommendation || !selectedTeam) return;
    const lines = [
      `🏏 ${selectedTeam.name} Playing XI vs ${selectedOpponent?.name || "Opponent"}`,
      `🏆 Match Format: ${FORMAT_CONFIGS[format].label}`,
      `🏟️ Venue: ${selectedVenue?.name || "Standard Ground"}`,
      `📊 Conditions & Tactics: ${recommendation.notes.join(" | ")}`,
      "",
      ...recommendation.xi.map((pick, i) => {
        const note = pick.selectionNote || pick.reason;
        const h2h = pick.matchupInsight;
        const statsStr = h2h
          ? pick.player.role === "bowler"
            ? ` | vs ${selectedOpponent?.name || "Opp"}: ${h2h.opponentStats.wickets} wkts (${h2h.opponentStats.economy} econ) | at ${selectedVenue?.name || "Venue"}: ${h2h.venueStats.wickets} wkts`
            : ` | vs ${selectedOpponent?.name || "Opp"}: ${h2h.opponentStats.runs} runs (Avg ${h2h.opponentStats.battingAvg}, SR ${h2h.opponentStats.strikeRate}) | at ${selectedVenue?.name || "Venue"}: ${h2h.venueStats.runs} runs (Avg ${h2h.venueStats.battingAvg})`
          : "";
        return `${i + 1}. ${pick.player.full_name} (${pick.slot.toUpperCase()})\n   Tactical Reason: ${note}${statsStr}`;
      }),
      "",
      `Balance: ${recommendation.balance.batters} Batters, ${recommendation.balance.allRounders} All-rounders, ${recommendation.balance.bowlers} Bowlers (${recommendation.balance.pace} Pace / ${recommendation.balance.spin} Spin), ${recommendation.balance.keepers} Keeper`,
    ];
    navigator.clipboard.writeText(lines.join("\n"));
    toast.success("Playing XI with tactical selection notes copied to clipboard!");
  }

  // Opponent insights
  const opponentLeftHanders = opponentSquad.filter((p) =>
    /left/i.test(p.batting_style || ""),
  ).length;
  const opponentPacers = opponentSquad.filter(
    (p) => p.role === "bowler" && /fast|medium/i.test(p.bowling_style || ""),
  ).length;
  const opponentSpinners = opponentSquad.filter(
    (p) => p.role === "bowler" && /break|spin|orthodox/i.test(p.bowling_style || ""),
  ).length;

  return (
    <AppShell
      title="Playing XI Recommendation"
      subtitle="Constraint-aware optimization engine with opponent matchup intelligence for T20 internationals."
      actions={
        <Button onClick={copyLineup} size="sm">
          <Copy className="size-4 mr-1" /> Copy XI Sheet
        </Button>
      }
    >
      {/* 1. Match Format Bar */}
      <div className="panel p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-card/60">
        <div>
          <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <Target className="size-3.5 text-primary" /> Match Format
          </Label>
          <p className="text-xs text-muted-foreground mt-0.5">
            20 overs per side · Optimized for strike-rate, death-overs economy & powerplay matchups
          </p>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-primary/10 border border-primary/25 text-primary font-mono text-xs font-semibold tracking-wider">
          <span className="size-2 rounded-full bg-primary animate-pulse" />
          <span>T20 FORMAT</span>
        </div>
      </div>

      {/* 2. Team, Opponent & Venue Selection Bar */}
      <div className="mt-4 panel p-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 items-center">
        {/* My Team */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
            <span>🏏 My Team</span>
          </Label>
          <Select value={teamId} onValueChange={setTeamId}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sortedTeams.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.flag} {t.name} (Rank: {getTeamRank(t, teams as Team[])} · {t.t20i_rating} pts)
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Opponent Team */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
            <Swords className="size-3.5 text-destructive" />
            <span>Opponent Team</span>
          </Label>
          <Select value={opponentId} onValueChange={setOpponentId}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sortedTeams
                .filter((t) => t.id !== teamId)
                .map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.flag} {t.name} (Rank: {getTeamRank(t, teams as Team[])} · {t.t20i_rating}{" "}
                    pts)
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>

        {/* Venue */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <span>Match Venue ({venues.length})</span>
            {selectedVenue?.pitch_type && (
              <span className="text-[10px] text-primary font-mono lowercase">
                {selectedVenue.pitch_type}
              </span>
            )}
          </div>
          <Select
            value={venueId}
            onValueChange={(val) => {
              setVenueId(val);
              const ven = (venues as Venue[]).find((v) => v.id === val);
              if (ven?.default_pitch) {
                setGrassCover(ven.default_pitch.grass_cover);
                setMoisture(ven.default_pitch.moisture);
                setHardness(ven.default_pitch.hardness);
                setCracks(ven.default_pitch.cracks);
                setBounce(ven.default_pitch.bounce);
                setWeather(ven.default_pitch.weather);
                setDewExpected(ven.default_pitch.dew_expected);
                toast.info(`Configured pitch physics for ${ven.name}`);
              }
            }}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-h-80">
              {(venues as Venue[]).map((v) => (
                <SelectItem key={v.id} value={v.id}>
                  {v.name} ({v.city}, {v.country}) · {v.avg_first_innings} par
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Condition Presets */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Surface Presets
          </Label>
          <div className="grid grid-cols-2 gap-1.5">
            <Button size="xs" variant="outline" onClick={() => handlePreset("pace")}>
              🟢 Pace & Seam
            </Button>
            <Button size="xs" variant="outline" onClick={() => handlePreset("spin")}>
              🟡 Spin Deck
            </Button>
            <Button size="xs" variant="outline" onClick={() => handlePreset("flat")}>
              ⚡ High Score
            </Button>
            <Button size="xs" variant="outline" onClick={() => handlePreset("balanced")}>
              ⚖️ Balanced
            </Button>
          </div>
        </div>
      </div>

      {/* 3. Matchup Intelligence Card */}
      {selectedOpponent && (
        <div className="mt-4 rounded-xl border border-border/80 bg-gradient-to-r from-card to-secondary/30 p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="grid size-10 place-items-center rounded-xl bg-destructive/10 text-xl border border-destructive/20">
                {selectedOpponent.flag}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display font-bold text-sm">
                    Targeting Opponent: {selectedOpponent.name}
                  </span>
                  <Badge variant="outline" className="text-[10px]">
                    Rating #{selectedOpponent.t20i_rating}
                  </Badge>
                  <Badge variant="secondary" className="text-[10px] capitalize">
                    {format.toUpperCase()}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Squad Profile: {opponentSquad.length} Players ({opponentLeftHanders} Left-Hand
                  Batters, {opponentPacers} Seam Bowlers, {opponentSpinners} Spinners)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <div className="rounded-lg bg-card border border-border/60 px-3 py-1.5">
                <span className="text-muted-foreground">Format Metric: </span>
                <span className="font-semibold text-primary">{FORMAT_CONFIGS[format].focus}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Venue Conditions Strip */}
      {selectedVenue && (
        <div className="mt-2.5 rounded-lg border border-border/70 bg-card/60 px-4 py-2.5 text-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-foreground flex items-center gap-1.5">
              🏟️ {selectedVenue.name} ({selectedVenue.city}, {selectedVenue.country})
            </span>
            <Badge variant="outline" className="text-[10px] uppercase font-mono">
              {selectedVenue.pitch_type || "Standard"}
            </Badge>
          </div>
          <div className="flex items-center gap-4 text-muted-foreground font-mono text-[11px]">
            <span className="text-emerald-600 dark:text-emerald-400">⚡ {selectedVenue.pace_factor}x Pace</span>
            <span className="text-amber-600 dark:text-amber-400">🌀 {selectedVenue.spin_factor}x Spin</span>
            <span>📊 {selectedVenue.avg_first_innings} Par</span>
            {selectedVenue.boundary_dimensions && (
              <span>📏 {selectedVenue.boundary_dimensions.straight}m / {selectedVenue.boundary_dimensions.square}m</span>
            )}
            <span>🪙 {selectedVenue.toss_preference || "Bowl First"} ({selectedVenue.chase_win_pct || 52}% chase)</span>
          </div>
        </div>
      )}

      {/* 4. Main Grid: Pitch Sliders & Recommended XI */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Left 4 Cols: Pitch Tweaks */}
        <div className="panel p-5 space-y-4 lg:col-span-4">
          <div className="flex items-center justify-between border-b border-border/50 pb-2">
            <h3 className="font-display text-base font-semibold flex items-center gap-2">
              <Sliders className="size-4 text-primary" /> Pitch Dynamics
            </h3>
            <Badge variant="secondary">Live Impact</Badge>
          </div>

          <div className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span>Grass Cover (Seam)</span>
                <span className="font-mono font-semibold">{grassCover}%</span>
              </div>
              <Slider
                value={[grassCover]}
                onValueChange={([v]) => setGrassCover(v ?? 40)}
                max={100}
                step={5}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span>Moisture Level (Swing)</span>
                <span className="font-mono font-semibold">{moisture}%</span>
              </div>
              <Slider
                value={[moisture]}
                onValueChange={([v]) => setMoisture(v ?? 45)}
                max={100}
                step={5}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span>Hardness & Carry</span>
                <span className="font-mono font-semibold">{hardness}%</span>
              </div>
              <Slider
                value={[hardness]}
                onValueChange={([v]) => setHardness(v ?? 65)}
                max={100}
                step={5}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span>Surface Cracks (Spin)</span>
                <span className="font-mono font-semibold">{cracks}%</span>
              </div>
              <Slider value={[cracks]} onValueChange={([v]) => setCracks(v ?? 25)} max={100} step={5} />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span>Bounce Index</span>
                <span className="font-mono font-semibold">{bounce}%</span>
              </div>
              <Slider value={[bounce]} onValueChange={([v]) => setBounce(v ?? 60)} max={100} step={5} />
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-border/50">
              <Label htmlFor="dew-toggle" className="text-xs font-medium cursor-pointer">
                Dew Factor (2nd Innings)
              </Label>
              <Switch id="dew-toggle" checked={dewExpected} onCheckedChange={setDewExpected} />
            </div>
          </div>

          {/* Balance Metrics */}
          {recommendation && (
            <div className="mt-4 pt-4 border-t border-border/50 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                  {format.toUpperCase()} Squad Balance
                </h4>
                <Badge variant="outline" className="text-[10px]">
                  11 / 11 Selected
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded border border-border/60 p-2 text-center bg-card/40">
                  <p className="text-muted-foreground">Batters</p>
                  <p className="font-bold text-base">{recommendation.balance.batters}</p>
                </div>
                <div className="rounded border border-border/60 p-2 text-center bg-card/40">
                  <p className="text-muted-foreground">All-Rounders</p>
                  <p className="font-bold text-base text-primary">
                    {recommendation.balance.allRounders}
                  </p>
                </div>
                <div className="rounded border border-border/60 p-2 text-center bg-card/40">
                  <p className="text-muted-foreground">Pace Bowlers</p>
                  <p className="font-bold text-base">{recommendation.balance.pace}</p>
                </div>
                <div className="rounded border border-border/60 p-2 text-center bg-card/40">
                  <p className="text-muted-foreground">Spin Bowlers</p>
                  <p className="font-bold text-base">{recommendation.balance.spin}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right 8 Cols: Recommended XI Lineup */}
        <div className="space-y-6 lg:col-span-8">
          {recommendation && (
            <div className="panel p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/50 pb-4">
                <div>
                  <h3 className="font-display text-xl font-bold flex items-center gap-2">
                    <span>{selectedTeam?.flag}</span>
                    <span>
                      {selectedTeam?.name} Starting XI vs {selectedOpponent?.name}
                    </span>
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <Badge variant="default" className="text-[11px] capitalize">
                      {FORMAT_CONFIGS[format].label}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{recommendation.notes[0]}</span>
                  </div>
                </div>

                <Badge
                  variant="outline"
                  className="text-xs font-semibold text-primary bg-primary/10 border-primary/30"
                >
                  <Sparkles className="size-3 mr-1" /> Opponent & Surface Tuned
                </Badge>
              </div>

              {/* Tactical Notes Banner */}
              {recommendation.notes.length > 1 && (
                <div className="rounded-lg bg-muted/50 border border-border/60 p-3 space-y-1 text-xs">
                  {recommendation.notes.slice(1).map((note, idx) => (
                    <div key={idx} className="flex items-start gap-1.5 text-muted-foreground">
                      <span className="text-primary font-bold">•</span>
                      <span>{note}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* XI Players List Header with Notes Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/40">
                <div className="flex items-center gap-2">
                  <h4 className="font-display text-sm font-bold flex items-center gap-1.5 text-foreground">
                    <Target className="size-4 text-primary" /> Starting Lineup & Tactical Selection Notes
                  </h4>
                  <Badge variant="outline" className="text-[10px] text-primary border-primary/30 font-mono">
                    11 / 11 Selected
                  </Badge>
                </div>

                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => setExpandAllNotes(!expandAllNotes)}
                  className="text-xs h-7 gap-1.5 border-primary/30 text-foreground hover:bg-primary/10"
                >
                  <Lightbulb className="size-3 text-amber-500 fill-amber-500/20" />
                  <span>{expandAllNotes ? "Collapse Notes" : "Expand All Notes"}</span>
                  {expandAllNotes ? (
                    <ChevronUp className="size-3 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="size-3 text-muted-foreground" />
                  )}
                </Button>
              </div>

              {/* XI Players List */}
              <div className="space-y-3">
                {recommendation.xi.map((item, idx) => {
                  const s = statsFor(item.player, "last_3y");
                  const isExpanded = expandAllNotes || !!expandedPlayerIds[item.player.id];
                  const h2h = item.matchupInsight;
                  const isBowler = item.player.role === "bowler";

                  return (
                    <div
                      key={item.player.id}
                      className="rounded-xl border border-border/70 p-3.5 space-y-3 hover:border-primary/50 transition-all bg-card/60 shadow-xs"
                    >
                      {/* Top Bar: Order, Name, Badges, Stats & Impact */}
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="grid size-8 place-items-center rounded-lg bg-secondary font-mono text-xs font-bold text-foreground shrink-0 border border-border/60 shadow-xs">
                            {item.battingOrder || idx + 1}
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold text-sm text-foreground">
                                {item.player.full_name}
                              </span>
                              {item.player.is_captain && (
                                <Badge
                                  variant="outline"
                                  className="text-[10px] text-primary border-primary/40 font-bold bg-primary/5"
                                >
                                  CAPTAIN
                                </Badge>
                              )}
                              {item.archetypeBadge && (
                                <span className="rounded bg-primary/10 border border-primary/25 px-2 py-0.5 text-[10px] font-semibold text-primary">
                                  {item.archetypeBadge}
                                </span>
                              )}
                              <Badge variant="secondary" className="text-[10px] capitalize font-medium">
                                {item.slot}
                              </Badge>
                              <span className="text-[11px] text-muted-foreground hidden sm:inline">
                                {item.player.batting_style}
                                {item.player.bowling_style ? ` · ${item.player.bowling_style}` : ""}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5">{item.reason}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="text-right text-xs text-muted-foreground hidden sm:block">
                            {isBowler ? (
                              <span>
                                {s?.wickets || 0} wkts · {fmt(s?.economy)} econ
                              </span>
                            ) : (
                              <span>
                                {s?.runs || 0} runs · {fmt(s?.strike_rate, 1)} SR
                              </span>
                            )}
                          </div>

                          <div className="text-right">
                            <span className="text-xs font-bold text-primary px-2.5 py-1 rounded-md bg-primary/10 border border-primary/20">
                              ★ {item.impact.toFixed(1)}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => togglePlayerNote(item.player.id)}
                            className="text-xs text-muted-foreground hover:text-foreground p-1 rounded hover:bg-secondary transition-colors"
                            title={isExpanded ? "Hide Tactical Note" : "Show Tactical Note"}
                          >
                            {isExpanded ? (
                              <ChevronUp className="size-4" />
                            ) : (
                              <ChevronDown className="size-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Detailed Tactical Selection Note & Matchup Intelligence */}
                      {isExpanded && (
                        <div className="rounded-lg bg-gradient-to-r from-primary/5 via-secondary/40 to-transparent border border-primary/25 p-3 space-y-2.5 text-xs animate-in fade-in-50 duration-200">
                          {/* Note Heading & Justification */}
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5 font-bold text-primary text-[11px] tracking-wide uppercase">
                              <Lightbulb className="size-3.5 text-amber-500 fill-amber-500/20" />
                              <span>Why Chosen in Playing XI</span>
                            </div>
                            <p className="text-foreground leading-relaxed text-[12px] font-normal">
                              {item.selectionNote || item.reason}
                            </p>
                          </div>

                          {/* Head-to-Head & Venue Performance Intelligence */}
                          {h2h && (
                            <div className="grid gap-2 sm:grid-cols-2 pt-1 border-t border-border/50">
                              {/* vs Opponent Card */}
                              <div className="rounded-md bg-card/80 border border-border/60 p-2.5 space-y-1">
                                <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
                                  <span className="flex items-center gap-1">
                                    <Swords className="size-3 text-destructive" />
                                    <span>Past Record vs {selectedOpponent?.name || "Opponent"}</span>
                                  </span>
                                  <span className="font-mono text-[10px] text-foreground">
                                    {h2h.opponentStats.matches} Matches
                                  </span>
                                </div>
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] pt-0.5">
                                  {isBowler ? (
                                    <>
                                      <span>
                                        Wickets:{" "}
                                        <strong className="text-emerald-500 font-bold">
                                          {h2h.opponentStats.wickets}
                                        </strong>
                                      </span>
                                      <span>
                                        Econ:{" "}
                                        <strong className="text-foreground">
                                          {h2h.opponentStats.economy}
                                        </strong>
                                      </span>
                                      <span>
                                        Best:{" "}
                                        <strong className="text-foreground">
                                          {h2h.opponentStats.bestBowling}
                                        </strong>
                                      </span>
                                    </>
                                  ) : (
                                    <>
                                      <span>
                                        Runs:{" "}
                                        <strong className="text-emerald-500 font-bold">
                                          {h2h.opponentStats.runs}
                                        </strong>
                                      </span>
                                      <span>
                                        Avg:{" "}
                                        <strong className="text-foreground">
                                          {h2h.opponentStats.battingAvg}
                                        </strong>
                                      </span>
                                      <span>
                                        SR:{" "}
                                        <strong className="text-foreground">
                                          {h2h.opponentStats.strikeRate}
                                        </strong>
                                      </span>
                                      {h2h.opponentStats.highScore && (
                                        <span>
                                          HS:{" "}
                                          <strong className="text-foreground">
                                            {h2h.opponentStats.highScore}
                                          </strong>
                                        </span>
                                      )}
                                    </>
                                  )}
                                </div>
                                <p className="text-[10px] text-muted-foreground italic">
                                  {h2h.vsOpponentNote}
                                </p>
                              </div>

                              {/* at Venue Card */}
                              <div className="rounded-md bg-card/80 border border-border/60 p-2.5 space-y-1">
                                <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
                                  <span className="flex items-center gap-1">
                                    <Target className="size-3 text-primary" />
                                    <span>Form at {selectedVenue?.name || "Match Venue"}</span>
                                  </span>
                                  <span className="font-mono text-[10px] text-foreground">
                                    {h2h.venueStats.matches} Matches
                                  </span>
                                </div>
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] pt-0.5">
                                  {isBowler ? (
                                    <>
                                      <span>
                                        Wickets:{" "}
                                        <strong className="text-emerald-500 font-bold">
                                          {h2h.venueStats.wickets}
                                        </strong>
                                      </span>
                                      <span>
                                        Econ:{" "}
                                        <strong className="text-foreground">
                                          {h2h.venueStats.economy}
                                        </strong>
                                      </span>
                                      {h2h.venueStats.bestBowling && (
                                        <span>
                                          Best:{" "}
                                          <strong className="text-foreground">
                                            {h2h.venueStats.bestBowling}
                                          </strong>
                                        </span>
                                      )}
                                    </>
                                  ) : (
                                    <>
                                      <span>
                                        Runs:{" "}
                                        <strong className="text-emerald-500 font-bold">
                                          {h2h.venueStats.runs}
                                        </strong>
                                      </span>
                                      <span>
                                        Avg:{" "}
                                        <strong className="text-foreground">
                                          {h2h.venueStats.battingAvg}
                                        </strong>
                                      </span>
                                      <span>
                                        SR:{" "}
                                        <strong className="text-foreground">
                                          {h2h.venueStats.strikeRate}
                                        </strong>
                                      </span>
                                    </>
                                  )}
                                </div>
                                <p className="text-[10px] text-muted-foreground italic">
                                  {h2h.atVenueNote}
                                </p>
                              </div>
                            </div>
                          )}

                          {/* Tactical Matchup Pills */}
                          {h2h && (
                            <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-border/40 text-[10px]">
                              <span className="rounded bg-primary/10 border border-primary/25 px-2 py-0.5 text-primary font-medium">
                                {h2h.conditionNote}
                              </span>
                              <span className="rounded bg-secondary/80 border border-border/60 px-2 py-0.5 text-foreground font-medium">
                                {h2h.keyAdvantage}
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Bench Players */}
              <div className="mt-6 pt-4 border-t border-border/50">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-display text-sm font-semibold text-muted-foreground flex items-center gap-1.5">
                    <Users className="size-4" /> Bench Reserves ({recommendation.bench.length}{" "}
                    Available)
                  </h4>
                  <span className="text-[11px] text-muted-foreground">
                    Ranked by Match Conditions Fit
                  </span>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                  {recommendation.bench.map((b) => (
                    <div
                      key={b.player.id}
                      className="rounded-lg border border-border/50 p-2.5 text-xs bg-muted/20 hover:border-primary/40 transition-colors flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1">
                          <p className="font-semibold truncate">{b.player.full_name}</p>
                          {b.archetypeBadge && (
                            <span className="text-[10px] opacity-80 shrink-0 font-medium">{b.archetypeBadge}</span>
                          )}
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2 italic">
                          {b.reason}
                        </p>
                      </div>
                      <div className="flex justify-between items-center text-muted-foreground mt-2 pt-1.5 border-t border-border/40 text-[11px]">
                        <span className="capitalize">{b.player.role}</span>
                        <span className="font-bold text-foreground">
                          ★ {b.impact.toFixed(1)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
