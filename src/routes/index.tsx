import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity,
  BarChart3,
  Brain,
  LineChart,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  ArrowRight,
} from "lucide-react";

import heroImage from "../assets/hero-stadium.jpg";
import analysisRoom from "../assets/analysis-room.jpg";
import pitchCloseup from "../assets/pitch-closeup.jpg";
import { Button } from "../components/ui/button";
import { TimeClock } from "../components/layout/TimeClock";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CrickIQ — AI Cricket Analytics & Squad Selection for Coaches" },
      {
        name: "description",
        content:
          "CrickIQ turns 3 years of T20 international data from India, Australia, England, South Africa, Pakistan, New Zealand, West Indies and Sri Lanka into playing XI recommendations, pitch reads and live scoring.",
      },
      { property: "og:title", content: "CrickIQ — AI Cricket Analytics & Squad Selection" },
      {
        property: "og:description",
        content:
          "Playing XI recommendations, pitch analysis, opponent breakdowns and live ball-by-ball scoring in one platform.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const modules = [
  {
    to: "/dashboard",
    icon: Sparkles,
    title: "Command Dashboard",
    body: "Centralized workspace: squad strength charts, tactical reads, and AI insights.",
  },
  {
    to: "/teams",
    icon: Users,
    title: "Squad Management",
    body: "200 current international players across 8 teams with 3-year T20I records, roles and styles.",
  },
  {
    to: "/selection",
    icon: Target,
    title: "Playing XI Recommendation",
    body: "Constraint-aware XI built from impact scores, pitch read and squad balance rules.",
  },
  {
    to: "/pitch",
    icon: Activity,
    title: "AI Pitch Analysis",
    body: "Enter grass, moisture, hardness, cracks, bounce, and dew to get a conditions verdict.",
  },
  {
    to: "/opponent",
    icon: Brain,
    title: "Opponent Analysis",
    body: "Phase-by-phase batting and bowling matchups with clear plans against each threat.",
  },
  {
    to: "/development",
    icon: LineChart,
    title: "Player Development",
    body: "Weakness detection versus pace and spin by phase, with tailored drill recommendations.",
  },
  {
    to: "/analytics",
    icon: BarChart3,
    title: "Analytics Hub",
    body: "Multi-dimensional team rankings, strike-rate scatter plots, and par scores.",
  },
  {
    to: "/reports",
    icon: ShieldCheck,
    title: "Reports & Exports",
    body: "Custom player sheets and standings with CSV, JSON, and Print layouts.",
  },
];

function Landing() {
  return (
    <div className="min-h-screen">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-md bg-primary text-primary-foreground">
              <Sparkles className="size-4" />
            </span>
            <span className="font-display text-xl font-semibold tracking-wide">CrickIQ</span>
          </div>
          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a href="#modules" className="transition-colors hover:text-foreground">
              Modules
            </a>
            <a href="#data" className="transition-colors hover:text-foreground">
              Data
            </a>
            <a href="#ai" className="transition-colors hover:text-foreground">
              AI Models
            </a>
          </nav>
          <div className="flex items-center gap-2.5">
            <TimeClock />
            <Button asChild variant="outline" size="sm">
              <Link to="/auth">Sign In / Demo</Link>
            </Button>
            <Button asChild size="sm">
              <Link to="/dashboard">Open Dashboard</Link>
            </Button>
          </div>
        </div>
      </header>

      <section className="relative flex min-h-[92vh] items-center overflow-hidden pt-16">
        <img
          src={heroImage}
          alt="Floodlit international cricket stadium seen from behind the bowler's arm"
          width={1920}
          height={1088}
          className="absolute inset-0 size-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/85 to-background/40" />
        <div className="relative mx-auto w-full max-w-6xl px-5 py-20">
          <p className="label-caps">T20 internationals · last 3 years · 8 nations</p>
          <h1 className="mt-4 max-w-3xl text-5xl leading-[1.05] font-semibold sm:text-6xl md:text-7xl">
            Pick the right XI before the toss, not after the post-mortem.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
            CrickIQ is a decision-support platform for cricket coaches and team staff. Real
            international player records, live ball-by-ball scoring, and explainable AI that tells
            you <em>why</em> it recommends a selection — never just a number.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link to="/dashboard">Enter Platform</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/auth">Choose Role (Demo)</Link>
            </Button>
          </div>
          <dl className="mt-14 grid max-w-3xl grid-cols-2 gap-6 sm:grid-cols-4">
            {[
              ["200", "International players"],
              ["8", "Nations covered"],
              ["22", "Venue profiles"],
              ["12", "AI decision tools"],
            ].map(([v, l]) => (
              <div key={l}>
                <dd className="stat-value gradient-text">{v}</dd>
                <dt className="label-caps mt-1">{l}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="modules" className="mx-auto max-w-6xl px-5 py-24">
        <h2 className="text-4xl font-semibold sm:text-5xl">
          Everything a support staff actually does
        </h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Built module by module: management, coach, analyst and player each get their own dashboard
          on top of one shared statistics engine.
        </p>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((m) => (
            <Link
              key={m.title}
              to={m.to}
              className="panel p-5 transition-all hover:border-primary/50 hover:bg-card/90 group flex flex-col justify-between"
            >
              <div>
                <m.icon className="size-5 text-primary group-hover:scale-110 transition-transform" />
                <h3 className="mt-4 text-xl font-semibold">{m.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{m.body}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-border/40 text-xs font-semibold text-primary flex items-center gap-1">
                Open Feature{" "}
                <ArrowRight className="size-3 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section id="data" className="border-y border-border/60 bg-card/40">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-24 lg:grid-cols-2">
          <div>
            <p className="label-caps">The dataset</p>
            <h2 className="mt-3 text-4xl font-semibold">
              Real international records. No invented players.
            </h2>
            <p className="mt-4 text-muted-foreground">
              Every player in CrickIQ is a current international from India, Australia, England,
              South Africa, Pakistan, New Zealand, West Indies or Sri Lanka, with their last-three-year
              T20I batting and bowling record plus a career record. Franchise (IPL) data is deliberately
              excluded so selection logic stays true to international conditions.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {[
                "Batting: runs, balls, average, strike rate, fifties, hundreds, high score",
                "Bowling: wickets, overs, economy, average, best figures",
                "Phase splits: powerplay / middle / death versus pace and spin",
                "Venues: average first-innings score and pace-vs-spin bias",
              ].map((t) => (
                <li key={t} className="flex gap-3">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span className="text-muted-foreground">{t}</span>
                </li>
              ))}
            </ul>
          </div>
          <img
            src={analysisRoom}
            alt="Analysts reviewing cricket performance data on large screens"
            loading="lazy"
            width={1280}
            height={720}
            className="panel w-full object-cover"
          />
        </div>
      </section>

      <section
        id="ai"
        className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-24 lg:grid-cols-2"
      >
        <img
          src={pitchCloseup}
          alt="Close-up of a dry, cracked cricket pitch surface"
          loading="lazy"
          width={1280}
          height={720}
          className="panel order-2 w-full object-cover lg:order-1"
        />
        <div className="order-1 lg:order-2">
          <p className="label-caps">Explainable AI</p>
          <h2 className="mt-3 text-4xl font-semibold">Every recommendation shows its working</h2>
          <p className="mt-4 text-muted-foreground">
            Predictions come from transparent statistical models — team rating, squad impact, venue
            profile and your pitch inputs — and each one lists the factors that moved the number.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {[
              ["Winner prediction", "Logistic blend of rating, impact, venue and pitch"],
              ["XI recommendation", "Greedy selection under balance constraints"],
              ["Pitch intelligence", "Bi-directional pace/spin analysis with par totals"],
              ["Weakness detection", "Phase splits versus the player's own baseline"],
            ].map(([t, s]) => (
              <div key={t} className="panel p-4">
                <p className="font-display text-lg">{t}</p>
                <p className="mt-1 text-sm text-muted-foreground">{s}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border/60">
        <div className="mx-auto max-w-3xl px-5 py-24 text-center">
          <h2 className="text-4xl font-semibold sm:text-5xl">Ready for the next series?</h2>
          <p className="mt-4 text-muted-foreground">
            Create your account, pick your role, and build your first fixture in under a minute.
          </p>
          <Button asChild size="lg" className="mt-8">
            <Link to="/dashboard">Enter CrickIQ</Link>
          </Button>
        </div>
      </section>

      <footer className="border-t border-border/60 py-8">
        <p className="mx-auto max-w-6xl px-5 text-sm text-muted-foreground">
          CrickIQ · T20 international analytics and team management.
        </p>
      </footer>
    </div>
  );
}
