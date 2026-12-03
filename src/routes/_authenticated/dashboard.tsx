import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Activity, BarChart3, LineChart, Swords, Target, Users } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

import { AppShell } from "@/components/layout/AppShell";
import { StatCard } from "@/components/cricket/StatCard";
import { Button } from "@/components/ui/button";
import { playersQuery, profileQuery, teamsQuery } from "@/lib/data";
import { impactScore } from "@/lib/engine";
import type { Player } from "@/lib/cricket";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — CrickIQ" },
      {
        name: "description",
        content:
          "Role-based cricket command centre: squad strength, tactical reads, and AI insights.",
      },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { data: profile } = useQuery(profileQuery);
  const { data: teams = [] } = useQuery(teamsQuery);
  const { data: players = [] } = useQuery(playersQuery);

  const topImpact = (players as Player[])
    .map((p) => ({
      name: p.full_name.split(" ").slice(-1)[0],
      impact: impactScore(p).total,
      country: p.country,
    }))
    .sort((a, b) => b.impact - a.impact)
    .slice(0, 8);

  return (
    <AppShell
      title={`Welcome back, ${profile?.full_name?.split(" ")[0] ?? ""}`}
      subtitle="Everything on your plate today — squad depth, pitch reads, and T20 model output."
      actions={
        <Button asChild size="sm">
          <Link to="/selection">
            <Target className="size-4 mr-1.5" /> Recommend Playing XI
          </Link>
        </Button>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Teams tracked"
          value={teams.length}
          icon={Users}
          hint="International T20I dataset"
        />
        <StatCard
          label="Players in database"
          value={players.length}
          icon={Target}
          tone="primary"
          hint="Last 3 years of T20I form"
        />
        <StatCard
          label="Match Format"
          value="T20"
          icon={Activity}
          hint="White-ball 20-over optimization"
        />
        <StatCard
          label="Analytics Modules"
          value="6 Active"
          icon={BarChart3}
          tone="accent"
          hint="Selection, Pitch, Opponent & more"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <section className="panel p-5 lg:col-span-3">
          <h2 className="font-display text-lg font-semibold">Highest impact players</h2>
          <p className="text-sm text-muted-foreground">
            Composite rating from runs per innings, strike-rate edge, wickets per match and economy.
          </p>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topImpact}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    color: "var(--popover-foreground)",
                  }}
                />
                <Bar dataKey="impact" fill="var(--primary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel p-5 lg:col-span-2">
          <h2 className="font-display text-lg font-semibold">Tactical Quick Access</h2>
          <p className="text-sm text-muted-foreground">
            Direct links to tactical decision modules.
          </p>
          <div className="mt-4 space-y-2.5">
            <Link
              to="/selection"
              className="flex items-center justify-between rounded-lg border border-border/60 p-3 hover:border-primary/50 hover:bg-secondary/40 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Target className="size-4 text-primary" />
                <div>
                  <p className="text-sm font-medium">Playing XI Recommendation</p>
                  <p className="text-xs text-muted-foreground">
                    Constraint-based squad optimization for T20
                  </p>
                </div>
              </div>
              <span className="text-xs text-primary font-medium">Open &rarr;</span>
            </Link>

            <Link
              to="/pitch"
              className="flex items-center justify-between rounded-lg border border-border/60 p-3 hover:border-primary/50 hover:bg-secondary/40 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Activity className="size-4 text-primary" />
                <div>
                  <p className="text-sm font-medium">AI Pitch Analysis</p>
                  <p className="text-xs text-muted-foreground">
                    Condition inputs to par score and toss strategy
                  </p>
                </div>
              </div>
              <span className="text-xs text-primary font-medium">Open &rarr;</span>
            </Link>

            <Link
              to="/opponent"
              className="flex items-center justify-between rounded-lg border border-border/60 p-3 hover:border-primary/50 hover:bg-secondary/40 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Swords className="size-4 text-primary" />
                <div>
                  <p className="text-sm font-medium">Opponent Analysis</p>
                  <p className="text-xs text-muted-foreground">
                    Phase matchups, key threats & bowling plans
                  </p>
                </div>
              </div>
              <span className="text-xs text-primary font-medium">Open &rarr;</span>
            </Link>

            <Link
              to="/development"
              className="flex items-center justify-between rounded-lg border border-border/60 p-3 hover:border-primary/50 hover:bg-secondary/40 transition-colors"
            >
              <div className="flex items-center gap-3">
                <LineChart className="size-4 text-primary" />
                <div>
                  <p className="text-sm font-medium">Player Development</p>
                  <p className="text-xs text-muted-foreground">
                    Weakness detection vs pace/spin with training drills
                  </p>
                </div>
              </div>
              <span className="text-xs text-primary font-medium">Open &rarr;</span>
            </Link>
          </div>
        </section>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {[
          {
            to: "/selection",
            label: "Recommend a Playing XI",
            icon: Target,
            body: "Constraint-based selection tuned to pitch conditions and opponent matchups.",
          },
          {
            to: "/pitch",
            label: "Read the pitch",
            icon: Activity,
            body: "Grass, moisture, cracks and dew converted into toss and total calls.",
          },
          {
            to: "/opponent",
            label: "Opponent breakdown",
            icon: Swords,
            body: "Phase-by-phase tactical plans against each batter and bowler.",
          },
        ].map((c) => (
          <Link
            key={c.to}
            to={c.to}
            className="panel group p-5 transition-colors hover:border-primary/60"
          >
            <c.icon className="size-5 text-primary" />
            <p className="mt-3 font-medium">{c.label}</p>
            <p className="mt-1 text-sm text-muted-foreground">{c.body}</p>
          </Link>
        ))}
      </div>
    </AppShell>
  );
}
