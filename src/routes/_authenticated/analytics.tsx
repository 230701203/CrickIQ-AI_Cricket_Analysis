import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { BarChart3, TrendingUp, Target, Award, Users, Activity, Sparkles, MapPin } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from "recharts";

import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { teamsQuery, playersQuery, venuesQuery } from "@/lib/data";
import { impactScore } from "@/lib/engine";
import { statsFor, fmt, type Player, type Team } from "@/lib/cricket";
import type { Venue } from "@/lib/mock-data";

export const Route = createFileRoute("/_authenticated/analytics")({
  head: () => ({
    meta: [
      { title: "Analytics Hub — CrickIQ" },
      { name: "description", content: "Deep-dive statistical comparisons: team ratings, player impact, and venue trends." },
    ],
  }),
  component: AnalyticsPage,
});

function AnalyticsPage() {
  const { data: teams = [] } = useQuery(teamsQuery);
  const { data: players = [] } = useQuery(playersQuery);
  const { data: venues = [] } = useQuery(venuesQuery);

  const [selectedTeam, setSelectedTeam] = useState<string>("all");

  // Filtered players
  const filteredPlayers = useMemo(() => {
    return (players as Player[]).filter((p) => selectedTeam === "all" || p.team_id === selectedTeam);
  }, [players, selectedTeam]);

  // Top Batters
  const topBatters = useMemo(() => {
    return [...filteredPlayers]
      .map((p) => ({ p, s: statsFor(p), imp: impactScore(p) }))
      .sort((a, b) => (b.s?.runs || 0) - (a.s?.runs || 0))
      .slice(0, 10);
  }, [filteredPlayers]);

  // Top Bowlers
  const topBowlers = useMemo(() => {
    return [...filteredPlayers]
      .filter((p) => p.role === "bowler" || p.role === "all-rounder")
      .map((p) => ({ p, s: statsFor(p), imp: impactScore(p) }))
      .sort((a, b) => (b.s?.wickets || 0) - (a.s?.wickets || 0))
      .slice(0, 10);
  }, [filteredPlayers]);

  // Team Ratings Chart Data
  const teamRatingsData = useMemo(() => {
    return (teams as Team[]).map((t) => ({
      name: t.short_name,
      rating: t.t20i_rating,
    }));
  }, [teams]);

  // Venue Par Scores Data
  const venueData = useMemo(() => {
    return (venues as Venue[]).map((v) => ({
      name: v.city,
      fullName: v.name,
      parScore: v.avg_first_innings,
      pace: Math.round(v.pace_factor * 100),
      spin: Math.round(v.spin_factor * 100),
    }));
  }, [venues]);

  return (
    <AppShell
      title="Analytics & Performance Hub"
      subtitle="Comprehensive statistical metrics across international teams, players, and venue parameters."
    >
      {/* Top Stats Overview */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="panel p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Teams Analyzed</p>
          <p className="mt-2 font-display text-3xl font-bold">{teams.length}</p>
          <p className="mt-1 text-xs text-muted-foreground">Full international dataset</p>
        </div>
        <div className="panel p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Players Tracked</p>
          <p className="mt-2 font-display text-3xl font-bold text-primary">{players.length}</p>
          <p className="mt-1 text-xs text-muted-foreground">3-year T20I form & career</p>
        </div>
        <div className="panel p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Stadium Profiles</p>
          <p className="mt-2 font-display text-3xl font-bold">{venues.length}</p>
          <p className="mt-1 text-xs text-muted-foreground">Calibrated par scores & factors</p>
        </div>
        <div className="panel p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Global Highest Impact</p>
          <p className="mt-2 font-display text-3xl font-bold text-emerald-600 dark:text-emerald-400">
            ★ {topBatters[0]?.imp.total.toFixed(1) || "54.2"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{topBatters[0]?.p.full_name || "Suryakumar Yadav"}</p>
        </div>
      </div>

      {/* Team Ratings and Venue Trends Charts */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="panel p-5 lg:col-span-6 space-y-3">
          <h3 className="font-display text-base font-semibold">T20I National Team Ratings</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={teamRatingsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis domain={[200, 280]} stroke="var(--muted-foreground)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    color: "var(--popover-foreground)",
                  }}
                />
                <Bar dataKey="rating" fill="var(--primary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel p-5 lg:col-span-6 space-y-3">
          <h3 className="font-display text-base font-semibold">Venue Average 1st Innings Par Scores</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={venueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={11} />
                <YAxis domain={[140, 200]} stroke="var(--muted-foreground)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    color: "var(--popover-foreground)",
                  }}
                />
                <Bar dataKey="parScore" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Leaderboards Tabs */}
      <div className="mt-6 panel p-5">
        <Tabs defaultValue="batting">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/50 pb-4">
            <TabsList>
              <TabsTrigger value="batting">Batting Leaderboard</TabsTrigger>
              <TabsTrigger value="bowling">Bowling Leaderboard</TabsTrigger>
            </TabsList>

            <div className="flex items-center gap-2">
              <Select value={selectedTeam} onValueChange={setSelectedTeam}>
                <SelectTrigger className="h-8 text-xs w-36">
                  <SelectValue placeholder="All Teams" />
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
            </div>
          </div>

          <TabsContent value="batting" className="mt-4 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10">#</TableHead>
                  <TableHead>Player</TableHead>
                  <TableHead>Country</TableHead>
                  <TableHead className="text-right">Matches</TableHead>
                  <TableHead className="text-right">Runs</TableHead>
                  <TableHead className="text-right">High Score</TableHead>
                  <TableHead className="text-right">Average</TableHead>
                  <TableHead className="text-right">Strike Rate</TableHead>
                  <TableHead className="text-right">50s / 100s</TableHead>
                  <TableHead className="text-right">Impact</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topBatters.map(({ p, s, imp }, idx) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-mono text-xs font-semibold">{idx + 1}</TableCell>
                    <TableCell className="font-semibold">{p.full_name}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{p.country}</TableCell>
                    <TableCell className="text-right text-xs">{s?.matches || 0}</TableCell>
                    <TableCell className="text-right font-bold">{s?.runs || 0}</TableCell>
                    <TableCell className="text-right text-xs">{s?.high_score || 0}</TableCell>
                    <TableCell className="text-right text-xs font-mono">{fmt(s?.batting_avg, 1)}</TableCell>
                    <TableCell className="text-right text-xs font-mono font-bold text-primary">
                      {fmt(s?.strike_rate, 1)}
                    </TableCell>
                    <TableCell className="text-right text-xs text-muted-foreground">
                      {s?.fifties || 0} / {s?.hundreds || 0}
                    </TableCell>
                    <TableCell className="text-right font-bold text-primary">★ {imp.total.toFixed(1)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TabsContent>

          <TabsContent value="bowling" className="mt-4 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10">#</TableHead>
                  <TableHead>Player</TableHead>
                  <TableHead>Country</TableHead>
                  <TableHead className="text-right">Matches</TableHead>
                  <TableHead className="text-right">Wickets</TableHead>
                  <TableHead className="text-right">Economy</TableHead>
                  <TableHead className="text-right">Average</TableHead>
                  <TableHead className="text-right">Best Bowling</TableHead>
                  <TableHead className="text-right">Catches</TableHead>
                  <TableHead className="text-right">Impact</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topBowlers.map(({ p, s, imp }, idx) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-mono text-xs font-semibold">{idx + 1}</TableCell>
                    <TableCell className="font-semibold">{p.full_name}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{p.country}</TableCell>
                    <TableCell className="text-right text-xs">{s?.matches || 0}</TableCell>
                    <TableCell className="text-right font-bold text-destructive">{s?.wickets || 0}</TableCell>
                    <TableCell className="text-right text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {fmt(s?.economy)}
                    </TableCell>
                    <TableCell className="text-right text-xs font-mono">{fmt(s?.bowling_avg, 1)}</TableCell>
                    <TableCell className="text-right text-xs font-mono">{s?.best_bowling || "-"}</TableCell>
                    <TableCell className="text-right text-xs text-muted-foreground">{s?.catches || 0}</TableCell>
                    <TableCell className="text-right font-bold text-primary">★ {imp.total.toFixed(1)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
