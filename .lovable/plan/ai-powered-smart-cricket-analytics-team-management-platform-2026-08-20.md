# AI-Powered Smart Cricket Analytics & Team Management Platform

Scope: T20 international cricket only, last 3 years, 5 teams (India, Australia, England, Pakistan, New Zealand). No IPL. Primary users: coaches and team staff.

## Two things to settle before code

1. **Stack**: this environment builds React + TypeScript + Tailwind on the frontend with a built-in Lovable Cloud backend (PostgreSQL + auth + server functions + AI gateway). FastAPI/Python and Docker are not supported here, and the ML libraries (scikit-learn, XGBoost, LightGBM) cannot run in this runtime. Equivalent capability plan:
   - Auth/JWT -> Lovable Cloud auth (JWT under the hood) with role tables and row-level security.
   - PostgreSQL -> same, managed.
   - ML -> two layers: (a) deterministic, explainable statistical models written in TypeScript on the server (Elo-style team rating, weighted recent-form regression, squad-balance scoring, player valuation) and (b) Lovable AI for language work (coach assistant, pitch analysis narrative, match summaries, training plans). Every prediction ships with the factors that drove it, so it is defensible in a viva.
   - If you must have FastAPI/Docker for the viva, the honest answer is that it needs a separate repo run locally; this platform will be fully working on the supported stack.
2. **"Real-time real player data"**: there is no free, licensed live ball-by-ball international feed available here. What is realistic:
   - Curated real dataset: actual players and their real T20I career/last-3-years aggregate numbers for the 5 teams (approx. 90-110 players), loaded via a database migration.
   - Live-ness for your own matches: real-time ball-by-ball scoring you enter in the app, with stats, dashboards and AI updating instantly (subscriptions, no page reloads).
   - If you later obtain an API key (e.g. Cricbuzz/ESPN partner, CricAPI), a sync job can be added to refresh fixtures and scorecards automatically.

## Architecture

```text
React 19 + TanStack Start (SSR) + Tailwind + Recharts
   |  typed RPC (server functions)      realtime subscriptions
   v                                    v
Server layer: auth middleware, role checks, stats engine,
prediction engine, report builders, AI orchestration
   |                         |
PostgreSQL (RLS)        Lovable AI (chat, summaries, assistant)
```

Roles: management, coach, analyst, player. Role stored in a dedicated `user_roles` table (never on profiles), checked by a security-definer `has_role()` function used in every policy. Each role gets its own dashboard shell and navigation.

## Database schema (ER level)

- **organizations** (id, name, type, logo)
- **profiles** (id -> auth user, full_name, org_id, avatar)
- **user_roles** (user_id, role enum) — separate table, RLS-protected
- **teams** (id, org_id, name, country, is_international, logo)
- **players** (id, team_id, full_name, country, dob, role: batter/bowler/all-rounder/wk, batting_style, bowling_style, photo_url, is_international)
- **player_career_stats** (player_id, format T20I, window: career | last_3y, matches, innings, runs, balls, avg, sr, hs, 50s, 100s, wickets, overs, econ, bowl_avg, bowl_sr, best, catches)
- **player_phase_stats** (player_id, phase: powerplay/middle/death, vs_pace/vs_spin, runs, balls, sr, dismissals) — feeds strengths/weaknesses
- **tournaments** (id, org_id, name, format T20, start/end, status)
- **tournament_teams** (tournament_id, team_id, points, nrr, played, won, lost)
- **venues** (id, name, city, country, avg_first_innings, pace_or_spin_bias)
- **matches** (id, tournament_id, home_team, away_team, venue_id, scheduled_at, status, toss_winner, toss_decision, result, winner_team_id)
- **match_squads** (match_id, team_id, player_id, is_playing_xi, is_captain, is_wk, batting_order)
- **innings** (id, match_id, batting_team, bowling_team, number, runs, wickets, overs, extras)
- **balls** (id, innings_id, over, ball_in_over, bowler_id, batter_id, non_striker_id, runs_off_bat, extras, extra_type, wicket_type, dismissed_player_id, fielder_id, phase, line/length optional)
- **match_player_stats** (derived, refreshed by the stats engine on each ball)
- **pitch_reports** (match_id/venue, grass, moisture, hardness, cracks, bounce, weather, dew_expected, ai_verdict jsonb)
- **predictions** (match_id, type: winner | xi | opponent | valuation, output jsonb, factors jsonb, model_version, created_at)
- **auctions** (id, org_id, tournament_id, budget, status), **auction_players** (auction_id, player_id, base_price, predicted_value, sold_to_team, sold_price)
- **ai_conversations / ai_messages** (coach assistant threads)
- **reports** (id, type, scope_id, generated_by, payload jsonb) for PDF/Excel exports

Every public table gets explicit GRANTs plus RLS scoped by org membership and role.

## API surface (server functions + routes)

Auth: signup, login, logout, session, role fetch.
Org/Team/Player: CRUD teams, CRUD players, list/search players with filters, player profile with career + phase stats.
Tournaments: CRUD tournament, add teams, auto-generate fixtures (round-robin / knockout), standings table.
Matches: schedule, list by status, match detail, set toss, select squad and playing XI.
Scoring: record ball, undo last ball, end over, end innings, complete match, live match state stream.
Stats engine: recompute match stats, recompute player aggregates, leaderboards (top run scorers, wicket takers, best SR/econ).
Analytics: player analytics, team analytics, tournament analytics, head-to-head, form trend series, player comparison.
AI: predict winner, recommend playing XI, opponent analysis, pitch analysis, auction valuation + squad balance, player development plan, coach assistant chat (streaming), match summary.
Reports: build PDF, build Excel.

## Folder structure

```text
src/
  routes/            index, auth, dashboards per role, teams, players,
                     tournaments, matches, scoring, analytics, auction,
                     assistant, reports, api/public/*
  components/        ui/, layout/, charts/, cricket/ (scorecard, pitch,
                     xi-builder, comparison, radar)
  lib/               *.functions.ts (RPC), *.server.ts (engines: stats,
                     prediction, valuation, ai), analytics helpers
  integrations/supabase/
supabase/migrations/  schema + real-player seed data
```

## Build order (module by module, verified each step)

M1: design system + auth/roles -> org/team/player management -> tournaments & fixtures -> match scheduling -> ball-by-ball scoring -> statistics engine -> dashboards & reports -> basic match prediction.
M2: playing XI recommendation -> pitch analysis -> opponent analysis -> auction intelligence -> player development -> AI coach assistant -> advanced/explainable analytics.

## Timeline risks and fallbacks

- Trained ML models (XGBoost/LightGBM) are the main risk. Fallback already baked in: transparent weighted statistical models with visible factor breakdowns — faster, explainable, and viva-friendly.
- Live external data feed is the second risk. Fallback: curated real dataset + real-time in-app scoring, with a documented sync hook for a future API key.
- PDF/Excel export: client-side generation (jspdf, xlsx) instead of a server render pipeline.

## Look and feel

Dark stadium-grade UI: deep pitch-green and floodlight-amber accents, condensed sporty display type, data-dense cards, animated charts, generated hero and team imagery. No purple, no generic SaaS template.
