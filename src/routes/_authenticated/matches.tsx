import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { Plus, Radio, Calendar, MapPin, Target, Sparkles, Filter, ChevronRight, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { matchesQuery, teamsQuery, venuesQuery, tournamentsQuery, createLocalMatch, qk } from "@/lib/data";
import type { Team } from "@/lib/cricket";
import type { Match, Venue, Tournament } from "@/lib/mock-data";

export const Route = createFileRoute("/_authenticated/matches")({
  head: () => ({
    meta: [
      { title: "Match Centre — CrickIQ" },
      { name: "description", content: "Schedule fixtures, track live ball-by-ball matches, and review scorecards." },
    ],
  }),
  component: MatchesPage,
});

function MatchesPage() {
  const queryClient = useQueryClient();
  const { data: matches = [] } = useQuery(matchesQuery);
  const { data: teams = [] } = useQuery(teamsQuery);
  const { data: venues = [] } = useQuery(venuesQuery);
  const { data: tournaments = [] } = useQuery(tournamentsQuery);

  const [openCreate, setOpenCreate] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterTeam, setFilterTeam] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // New match form state
  const [homeTeamId, setHomeTeamId] = useState("team-ind");
  const [awayTeamId, setAwayTeamId] = useState("team-aus");
  const [venueId, setVenueId] = useState("ven-1");
  const [tournamentId, setTournamentId] = useState<string>("none");
  const [matchDate, setMatchDate] = useState(new Date().toISOString().slice(0, 16));
  const [overs, setOvers] = useState("20");

  const filteredMatches = useMemo(() => {
    return (matches as Match[]).filter((m) => {
      if (filterStatus !== "all" && m.status !== filterStatus) return false;
      if (filterTeam !== "all" && m.home_team_id !== filterTeam && m.away_team_id !== filterTeam) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const homeName = m.home?.name?.toLowerCase() || "";
        const awayName = m.away?.name?.toLowerCase() || "";
        const venueName = m.venue?.name?.toLowerCase() || "";
        if (!homeName.includes(q) && !awayName.includes(q) && !venueName.includes(q)) return false;
      }
      return true;
    });
  }, [matches, filterStatus, filterTeam, searchQuery]);

  function handleScheduleMatch(e: React.FormEvent) {
    e.preventDefault();
    if (homeTeamId === awayTeamId) {
      toast.error("Home and away teams must be different");
      return;
    }

    const home = (teams as Team[]).find((t) => t.id === homeTeamId);
    const away = (teams as Team[]).find((t) => t.id === awayTeamId);
    const venue = (venues as Venue[]).find((v) => v.id === venueId);
    const tourn = (tournaments as Tournament[]).find((t) => t.id === tournamentId);

    const newMatch = createLocalMatch({
      tournament_id: tournamentId !== "none" ? tournamentId : null,
      tournament: tourn ? { id: tourn.id, name: tourn.name } : undefined,
      home_team_id: homeTeamId,
      away_team_id: awayTeamId,
      home,
      away,
      venue_id: venueId,
      venue,
      scheduled_at: new Date(matchDate).toISOString(),
      status: "scheduled",
      overs: Number(overs) || 20,
    });

    queryClient.invalidateQueries({ queryKey: qk.matches });
    setOpenCreate(false);
    toast.success(`Scheduled match: ${home?.short_name} vs ${away?.short_name}!`);
  }

  return (
    <AppShell
      title="Match Centre"
      subtitle="Live ball-by-ball scoring, match predictions, and historical scorecards."
      actions={
        <Dialog open={openCreate} onOpenChange={setOpenCreate}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="size-4" /> Schedule match
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Schedule New Match</DialogTitle>
              <DialogDescription>
                Configure teams, venue, format, and scheduled time.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleScheduleMatch} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Home Team</Label>
                  <Select value={homeTeamId} onValueChange={setHomeTeamId}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(teams as Team[]).map((t) => (
                        <SelectItem key={t.id} value={t.id}>
                          {t.flag} {t.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Away Team</Label>
                  <Select value={awayTeamId} onValueChange={setAwayTeamId}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(teams as Team[]).map((t) => (
                        <SelectItem key={t.id} value={t.id}>
                          {t.flag} {t.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Venue</Label>
                <Select value={venueId} onValueChange={setVenueId}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(venues as Venue[]).map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        {v.name} ({v.city})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Tournament (Optional)</Label>
                <Select value={tournamentId} onValueChange={setTournamentId}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Standalone Bilateral / Friendly</SelectItem>
                    {(tournaments as Tournament[]).map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Date & Time</Label>
                  <Input
                    type="datetime-local"
                    value={matchDate}
                    onChange={(e) => setMatchDate(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Overs per innings</Label>
                  <Select value={overs} onValueChange={setOvers}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="20">20 Overs (T20)</SelectItem>
                      <SelectItem value="50">50 Overs (ODI)</SelectItem>
                      <SelectItem value="10">10 Overs (T10)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button type="submit" className="w-full">
                <Calendar className="size-4" /> Save and Schedule
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      }
    >
      {/* Filters Bar */}
      <div className="panel p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
            <Filter className="size-3.5" /> Status:
          </span>
          {["all", "live", "scheduled", "completed"].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`rounded-md px-3 py-1 text-xs font-medium capitalize transition-colors ${
                filterStatus === status
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              {status === "live" ? "🔴 Live" : status}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <Select value={filterTeam} onValueChange={setFilterTeam}>
            <SelectTrigger className="h-8 text-xs w-36">
              <SelectValue placeholder="All teams" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Teams</SelectItem>
              {(teams as Team[]).map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.flag} {t.short_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Input
            placeholder="Search venue or team…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-8 text-xs max-w-[200px]"
          />
        </div>
      </div>

      {/* Matches Grid */}
      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredMatches.length === 0 ? (
          <div className="col-span-full py-16 text-center">
            <Radio className="mx-auto size-12 text-muted-foreground" />
            <h3 className="mt-3 font-display text-lg font-semibold">No Matches Found</h3>
            <p className="mt-1 text-sm text-muted-foreground">Adjust your filters or schedule a new match above.</p>
          </div>
        ) : (
          filteredMatches.map((m) => {
            const homeInnings = m.innings?.[0];
            const awayInnings = m.innings?.[1];

            return (
              <div
                key={m.id}
                className="panel p-5 flex flex-col justify-between hover:border-primary/50 transition-all group"
              >
                <div>
                  {/* Top Bar: Tournament & Status */}
                  <div className="flex items-center justify-between text-xs text-muted-foreground pb-3 border-b border-border/50">
                    <span className="truncate max-w-[180px]">{m.tournament?.name || "Bilateral Series"}</span>
                    <Badge
                      variant={m.status === "live" ? "default" : m.status === "completed" ? "secondary" : "outline"}
                      className="capitalize text-[11px]"
                    >
                      {m.status === "live" ? "🔴 Live Now" : m.status}
                    </Badge>
                  </div>

                  {/* Teams and Scores */}
                  <div className="mt-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{m.home?.flag || "🏏"}</span>
                        <div>
                          <p className="font-semibold text-base leading-tight">{m.home?.name}</p>
                          <span className="text-xs text-muted-foreground">Rating #{m.home?.t20i_rating}</span>
                        </div>
                      </div>
                      {homeInnings && (m.status === "live" || m.status === "completed") ? (
                        <span className="font-mono font-bold text-lg">
                          {homeInnings.runs}/{homeInnings.wickets}
                          <span className="text-xs text-muted-foreground font-normal ml-1">
                            ({Math.floor(homeInnings.balls / 6)}.{homeInnings.balls % 6} ov)
                          </span>
                        </span>
                      ) : null}
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{m.away?.flag || "🏏"}</span>
                        <div>
                          <p className="font-semibold text-base leading-tight">{m.away?.name}</p>
                          <span className="text-xs text-muted-foreground">Rating #{m.away?.t20i_rating}</span>
                        </div>
                      </div>
                      {awayInnings && (m.status === "live" || m.status === "completed") && awayInnings.balls > 0 ? (
                        <span className="font-mono font-bold text-lg">
                          {awayInnings.runs}/{awayInnings.wickets}
                          <span className="text-xs text-muted-foreground font-normal ml-1">
                            ({Math.floor(awayInnings.balls / 6)}.{awayInnings.balls % 6} ov)
                          </span>
                        </span>
                      ) : null}
                    </div>
                  </div>

                  {/* Result or Match Info */}
                  <div className="mt-4 pt-3 border-t border-border/50 text-xs">
                    {m.result_text ? (
                      <p className="font-semibold text-emerald-600 dark:text-emerald-400">{m.result_text}</p>
                    ) : (
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <Calendar className="size-3.5 shrink-0" />
                        <span>{new Date(m.scheduled_at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</span>
                      </div>
                    )}
                    <div className="mt-1 flex items-center gap-1.5 text-muted-foreground">
                      <MapPin className="size-3.5 shrink-0" />
                      <span className="truncate">{m.venue?.name || "Venue TBC"}</span>
                    </div>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="mt-5 pt-3 flex items-center justify-between gap-2">
                  <Button asChild size="sm" variant={m.status === "live" ? "default" : "outline"} className="w-full">
                    <Link to="/matches/$matchId" params={{ matchId: m.id }}>
                      {m.status === "live" ? "🔴 Open Live Scorer" : "View Match & XI"}
                      <ChevronRight className="size-4 ml-1" />
                    </Link>
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </AppShell>
  );
}
