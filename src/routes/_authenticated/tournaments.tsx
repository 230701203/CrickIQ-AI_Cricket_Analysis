import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, Trophy, Calendar, Users, ChevronRight, CheckCircle, Sparkles, ArrowRight } from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { tournamentsQuery, teamsQuery, matchesQuery, createLocalTournament, createLocalMatch, qk } from "@/lib/data";
import { roundRobin, type Team } from "@/lib/cricket";
import type { Tournament, Match } from "@/lib/mock-data";

export const Route = createFileRoute("/_authenticated/tournaments")({
  head: () => ({
    meta: [
      { title: "Tournaments & Fixtures — CrickIQ" },
      { name: "description", content: "Create T20 tournaments, auto-generate round-robin fixtures, and track live standings." },
    ],
  }),
  component: TournamentsPage,
});

function TournamentsPage() {
  const queryClient = useQueryClient();
  const { data: tournaments = [] } = useQuery(tournamentsQuery);
  const { data: teams = [] } = useQuery(teamsQuery);
  const { data: matches = [] } = useQuery(matchesQuery);

  const [openCreate, setOpenCreate] = useState(false);
  const [name, setName] = useState("");
  const [format, setFormat] = useState("T20I Round Robin");
  const [startDate, setStartDate] = useState("2026-09-01");
  const [endDate, setEndDate] = useState("2026-09-25");
  const [selectedTeamIds, setSelectedTeamIds] = useState<string[]>(["team-ind", "team-aus", "team-eng", "team-pak"]);
  const [activeTournamentId, setActiveTournamentId] = useState<string | null>(tournaments[0]?.id || null);

  const activeTournament = tournaments.find((t) => t.id === activeTournamentId) || tournaments[0];
  const tournamentMatches = (matches as Match[]).filter((m) => m.tournament_id === activeTournament?.id);

  function toggleTeam(teamId: string) {
    if (selectedTeamIds.includes(teamId)) {
      if (selectedTeamIds.length > 2) {
        setSelectedTeamIds(selectedTeamIds.filter((id) => id !== teamId));
      } else {
        toast.error("A tournament requires at least 2 teams");
      }
    } else {
      setSelectedTeamIds([...selectedTeamIds, teamId]);
    }
  }

  function handleCreateTournament(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Please enter a tournament name");
      return;
    }
    if (selectedTeamIds.length < 2) {
      toast.error("Please select at least 2 teams");
      return;
    }

    const selectedTeams = (teams as Team[]).filter((t) => selectedTeamIds.includes(t.id));
    const tournamentTeams = selectedTeams.map((t, idx) => ({
      id: `tt-${Date.now()}-${idx}`,
      tournament_id: "",
      team_id: t.id,
      played: 0,
      won: 0,
      lost: 0,
      points: 0,
      nrr: 0,
      teams: t,
    }));

    const newTourn = createLocalTournament({
      name,
      format,
      start_date: startDate,
      end_date: endDate,
      status: "ongoing",
      tournament_teams: tournamentTeams,
    });

    // Auto generate round robin fixtures
    const rounds = roundRobin(selectedTeamIds);
    let fixtureDay = 1;
    rounds.forEach((roundPairs) => {
      roundPairs.forEach(([homeId, awayId]) => {
        const home = (teams as Team[]).find((t) => t.id === homeId);
        const away = (teams as Team[]).find((t) => t.id === awayId);
        if (home && away) {
          const matchDate = new Date(new Date(startDate).getTime() + fixtureDay * 86400000);
          createLocalMatch({
            tournament_id: newTourn.id,
            tournament: { id: newTourn.id, name: newTourn.name },
            home_team_id: home.id,
            away_team_id: away.id,
            home,
            away,
            venue_id: "ven-1",
            scheduled_at: matchDate.toISOString(),
            status: "scheduled",
            overs: 20,
          });
          fixtureDay += 2;
        }
      });
    });

    queryClient.invalidateQueries({ queryKey: qk.tournaments });
    queryClient.invalidateQueries({ queryKey: qk.matches });
    setActiveTournamentId(newTourn.id);
    setOpenCreate(false);
    toast.success(`Created tournament "${name}" with ${fixtureDay / 2} generated fixtures!`);
  }

  return (
    <AppShell
      title="Tournaments & Fixtures"
      subtitle="Organise competitions, auto-schedule round-robin rounds, and monitor standings."
      actions={
        <Dialog open={openCreate} onOpenChange={setOpenCreate}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="size-4" /> Create tournament
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Create New Tournament</DialogTitle>
              <DialogDescription>
                Set tournament format and select teams. Round-robin fixtures will be auto-generated.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateTournament} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="tname">Tournament Name</Label>
                <Input
                  id="tname"
                  placeholder="e.g. ICC T20 Super Series 2026"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Format</Label>
                <Select value={format} onValueChange={setFormat}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="T20I Round Robin">T20I Round Robin (Circle Method)</SelectItem>
                    <SelectItem value="T20 Tri-Series">T20 Tri-Series</SelectItem>
                    <SelectItem value="T20 World League">T20 World League</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>End Date</Label>
                  <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Participating Teams ({selectedTeamIds.length} selected)</Label>
                <div className="grid grid-cols-2 gap-2">
                  {(teams as Team[]).map((t) => {
                    const isSelected = selectedTeamIds.includes(t.id);
                    return (
                      <button
                        type="button"
                        key={t.id}
                        onClick={() => toggleTeam(t.id)}
                        className={`flex items-center gap-2 rounded-md border p-2 text-left text-xs transition-colors ${
                          isSelected
                            ? "border-primary bg-primary/10 text-primary font-semibold"
                            : "border-border/60 hover:bg-secondary/60 text-muted-foreground"
                        }`}
                      >
                        <span>{t.flag}</span>
                        <span className="truncate">{t.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <Button type="submit" className="w-full">
                <Sparkles className="size-4" /> Generate Fixtures & Start
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      }
    >
      {/* Tournament Selector Tabs */}
      <div className="flex flex-wrap gap-2 pb-2">
        {(tournaments as Tournament[]).map((t) => {
          const isSelected = (activeTournament?.id === t.id);
          return (
            <button
              key={t.id}
              onClick={() => setActiveTournamentId(t.id)}
              className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-all ${
                isSelected
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-border/60 bg-card hover:bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              <Trophy className="size-4" />
              <span>{t.name}</span>
              <Badge variant={isSelected ? "outline" : "secondary"} className="text-xs">
                {t.status}
              </Badge>
            </button>
          );
        })}
      </div>

      {activeTournament ? (
        <div className="mt-6 space-y-6">
          {/* Tournament Overview Card */}
          <div className="panel p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-2xl font-bold">{activeTournament.name}</h2>
                  <Badge variant="default" className="capitalize">{activeTournament.status}</Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  Format: {activeTournament.format} · {activeTournament.start_date || "Current Season"} to {activeTournament.end_date || "Ongoing"}
                </p>
              </div>
              <Button asChild size="sm">
                <Link to="/matches">
                  View all tournament matches <ArrowRight className="size-4 ml-1" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Standings Table */}
            <div className="panel p-5 lg:col-span-7">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-semibold">Tournament Standings</h3>
                  <p className="text-xs text-muted-foreground">Ranked by Points and Net Run Rate (NRR)</p>
                </div>
                <Badge variant="secondary">{activeTournament.tournament_teams?.length || 0} Teams</Badge>
              </div>

              <div className="mt-4 overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10">#</TableHead>
                      <TableHead>Team</TableHead>
                      <TableHead className="text-center">P</TableHead>
                      <TableHead className="text-center">W</TableHead>
                      <TableHead className="text-center">L</TableHead>
                      <TableHead className="text-center">Pts</TableHead>
                      <TableHead className="text-right">NRR</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(activeTournament.tournament_teams || [])
                      .sort((a, b) => (b.points !== a.points ? b.points - a.points : b.nrr - a.nrr))
                      .map((tt, index) => {
                        const team = (teams as Team[]).find((t) => t.id === tt.team_id) || tt.teams;
                        return (
                          <TableRow key={tt.id || index}>
                            <TableCell className="font-mono text-xs font-semibold">{index + 1}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <span className="text-base">{team?.flag || "🏏"}</span>
                                <span className="font-medium">{team?.name || "Team"}</span>
                                <span className="text-xs text-muted-foreground">({team?.short_name})</span>
                              </div>
                            </TableCell>
                            <TableCell className="text-center">{tt.played}</TableCell>
                            <TableCell className="text-center font-semibold text-emerald-600 dark:text-emerald-400">{tt.won}</TableCell>
                            <TableCell className="text-center text-muted-foreground">{tt.lost}</TableCell>
                            <TableCell className="text-center font-bold text-primary">{tt.points}</TableCell>
                            <TableCell className="text-right font-mono text-xs">
                              {tt.nrr > 0 ? `+${tt.nrr.toFixed(3)}` : tt.nrr.toFixed(3)}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                  </TableBody>
                </Table>
              </div>
            </div>

            {/* Fixtures & Results */}
            <div className="panel p-5 lg:col-span-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-semibold">Fixtures & Schedule</h3>
                  <p className="text-xs text-muted-foreground">{tournamentMatches.length} Matches in tournament</p>
                </div>
              </div>

              <div className="mt-4 space-y-3 max-h-[460px] overflow-y-auto pr-1">
                {tournamentMatches.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">No fixtures scheduled for this tournament yet.</p>
                ) : (
                  tournamentMatches.map((m) => (
                    <div key={m.id} className="rounded-lg border border-border/60 p-3 hover:border-primary/50 transition-colors">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{new Date(m.scheduled_at).toLocaleDateString()}</span>
                        <Badge
                          variant={m.status === "live" ? "default" : m.status === "completed" ? "secondary" : "outline"}
                          className="capitalize text-[10px]"
                        >
                          {m.status === "live" ? "🔴 Live" : m.status}
                        </Badge>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold">
                            {m.home?.flag} {m.home?.short_name} vs {m.away?.flag} {m.away?.short_name}
                          </span>
                        </div>
                        <Link
                          to="/matches/$matchId"
                          params={{ matchId: m.id }}
                          className="text-xs font-semibold text-primary hover:underline"
                        >
                          {m.status === "live" ? "Score Match →" : "View match →"}
                        </Link>
                      </div>

                      {m.result_text ? (
                        <p className="mt-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                          {m.result_text}
                        </p>
                      ) : null}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-12 text-center">
          <Trophy className="mx-auto size-12 text-muted-foreground" />
          <h3 className="mt-3 font-display text-lg font-semibold">No Tournaments Found</h3>
          <p className="mt-1 text-sm text-muted-foreground">Click "Create tournament" above to start your first competition.</p>
        </div>
      )}
    </AppShell>
  );
}
