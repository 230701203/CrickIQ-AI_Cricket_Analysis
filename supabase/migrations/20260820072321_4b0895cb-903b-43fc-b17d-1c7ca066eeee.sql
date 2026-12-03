-- ============ ENUMS ============
CREATE TYPE public.app_role AS ENUM ('management','coach','analyst','player');
CREATE TYPE public.player_role AS ENUM ('batter','bowler','all-rounder','wicketkeeper');
CREATE TYPE public.stat_span AS ENUM ('last_3y','career');
CREATE TYPE public.match_status AS ENUM ('scheduled','live','completed','abandoned');
CREATE TYPE public.tournament_status AS ENUM ('upcoming','ongoing','completed');

-- ============ PROFILES + ROLES ============
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  organization TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles readable by authenticated" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "own profile update" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());
CREATE POLICY "own profile insert" ON public.profiles FOR INSERT TO authenticated WITH CHECK (id = auth.uid());

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own roles readable" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r public.app_role;
BEGIN
  INSERT INTO public.profiles (id, full_name, organization)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name',''), COALESCE(NEW.raw_user_meta_data->>'organization',''))
  ON CONFLICT (id) DO NOTHING;
  BEGIN
    r := COALESCE((NEW.raw_user_meta_data->>'role')::public.app_role, 'coach');
  EXCEPTION WHEN others THEN r := 'coach';
  END;
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, r) ON CONFLICT DO NOTHING;
  RETURN NEW;
END; $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============ REFERENCE DATA ============
CREATE TABLE public.teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  short_name TEXT NOT NULL,
  country TEXT NOT NULL,
  accent TEXT NOT NULL DEFAULT '#22c55e',
  flag TEXT NOT NULL DEFAULT '',
  t20i_rating INT NOT NULL DEFAULT 250,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.teams TO authenticated, anon;
GRANT ALL ON public.teams TO service_role;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
CREATE POLICY "teams public read" ON public.teams FOR SELECT USING (true);

CREATE TABLE public.players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES public.teams ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  country TEXT NOT NULL,
  role public.player_role NOT NULL,
  batting_style TEXT NOT NULL DEFAULT 'Right-hand bat',
  bowling_style TEXT,
  dob DATE,
  is_captain BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (full_name, team_id)
);
GRANT SELECT ON public.players TO authenticated, anon;
GRANT ALL ON public.players TO service_role;
ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;
CREATE POLICY "players public read" ON public.players FOR SELECT USING (true);

CREATE TABLE public.player_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id UUID NOT NULL REFERENCES public.players ON DELETE CASCADE,
  span public.stat_span NOT NULL DEFAULT 'last_3y',
  matches INT NOT NULL DEFAULT 0,
  innings INT NOT NULL DEFAULT 0,
  runs INT NOT NULL DEFAULT 0,
  balls_faced INT NOT NULL DEFAULT 0,
  high_score INT NOT NULL DEFAULT 0,
  batting_avg NUMERIC(6,2) NOT NULL DEFAULT 0,
  strike_rate NUMERIC(6,2) NOT NULL DEFAULT 0,
  fifties INT NOT NULL DEFAULT 0,
  hundreds INT NOT NULL DEFAULT 0,
  wickets INT NOT NULL DEFAULT 0,
  balls_bowled INT NOT NULL DEFAULT 0,
  runs_conceded INT NOT NULL DEFAULT 0,
  economy NUMERIC(6,2) NOT NULL DEFAULT 0,
  bowling_avg NUMERIC(6,2) NOT NULL DEFAULT 0,
  best_bowling TEXT NOT NULL DEFAULT '-',
  catches INT NOT NULL DEFAULT 0,
  UNIQUE (player_id, span)
);
GRANT SELECT ON public.player_stats TO authenticated, anon;
GRANT ALL ON public.player_stats TO service_role;
ALTER TABLE public.player_stats ENABLE ROW LEVEL SECURITY;
CREATE POLICY "player_stats public read" ON public.player_stats FOR SELECT USING (true);

CREATE TABLE public.player_phase_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id UUID NOT NULL REFERENCES public.players ON DELETE CASCADE,
  phase TEXT NOT NULL,
  vs_type TEXT NOT NULL,
  runs INT NOT NULL DEFAULT 0,
  balls INT NOT NULL DEFAULT 0,
  strike_rate NUMERIC(6,2) NOT NULL DEFAULT 0,
  dismissals INT NOT NULL DEFAULT 0,
  UNIQUE (player_id, phase, vs_type)
);
GRANT SELECT ON public.player_phase_stats TO authenticated, anon;
GRANT ALL ON public.player_phase_stats TO service_role;
ALTER TABLE public.player_phase_stats ENABLE ROW LEVEL SECURITY;
CREATE POLICY "phase stats public read" ON public.player_phase_stats FOR SELECT USING (true);

CREATE TABLE public.venues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  city TEXT NOT NULL,
  country TEXT NOT NULL,
  avg_first_innings INT NOT NULL DEFAULT 165,
  pace_factor NUMERIC(4,2) NOT NULL DEFAULT 1.0,
  spin_factor NUMERIC(4,2) NOT NULL DEFAULT 1.0,
  notes TEXT NOT NULL DEFAULT ''
);
GRANT SELECT ON public.venues TO authenticated, anon;
GRANT ALL ON public.venues TO service_role;
ALTER TABLE public.venues ENABLE ROW LEVEL SECURITY;
CREATE POLICY "venues public read" ON public.venues FOR SELECT USING (true);

-- ============ TOURNAMENTS / MATCHES ============
CREATE TABLE public.tournaments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_by UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users ON DELETE CASCADE,
  name TEXT NOT NULL,
  format TEXT NOT NULL DEFAULT 'T20',
  start_date DATE,
  end_date DATE,
  status public.tournament_status NOT NULL DEFAULT 'upcoming',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tournaments TO authenticated;
GRANT ALL ON public.tournaments TO service_role;
ALTER TABLE public.tournaments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own tournaments" ON public.tournaments FOR ALL TO authenticated
  USING (created_by = auth.uid() OR public.has_role(auth.uid(),'management'))
  WITH CHECK (created_by = auth.uid());

CREATE TABLE public.tournament_teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id UUID NOT NULL REFERENCES public.tournaments ON DELETE CASCADE,
  team_id UUID NOT NULL REFERENCES public.teams ON DELETE CASCADE,
  played INT NOT NULL DEFAULT 0,
  won INT NOT NULL DEFAULT 0,
  lost INT NOT NULL DEFAULT 0,
  points INT NOT NULL DEFAULT 0,
  nrr NUMERIC(6,3) NOT NULL DEFAULT 0,
  UNIQUE (tournament_id, team_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tournament_teams TO authenticated;
GRANT ALL ON public.tournament_teams TO service_role;
ALTER TABLE public.tournament_teams ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tournament teams follow tournament" ON public.tournament_teams FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.tournaments t WHERE t.id = tournament_id AND (t.created_by = auth.uid() OR public.has_role(auth.uid(),'management'))))
  WITH CHECK (EXISTS (SELECT 1 FROM public.tournaments t WHERE t.id = tournament_id AND t.created_by = auth.uid()));

CREATE TABLE public.matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_by UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users ON DELETE CASCADE,
  tournament_id UUID REFERENCES public.tournaments ON DELETE SET NULL,
  home_team_id UUID NOT NULL REFERENCES public.teams,
  away_team_id UUID NOT NULL REFERENCES public.teams,
  venue_id UUID REFERENCES public.venues,
  scheduled_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  status public.match_status NOT NULL DEFAULT 'scheduled',
  overs INT NOT NULL DEFAULT 20,
  toss_winner_id UUID REFERENCES public.teams,
  toss_decision TEXT,
  winner_team_id UUID REFERENCES public.teams,
  result_text TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.matches TO authenticated;
GRANT ALL ON public.matches TO service_role;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own matches" ON public.matches FOR ALL TO authenticated
  USING (created_by = auth.uid() OR public.has_role(auth.uid(),'management'))
  WITH CHECK (created_by = auth.uid());

CREATE TABLE public.match_squads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID NOT NULL REFERENCES public.matches ON DELETE CASCADE,
  team_id UUID NOT NULL REFERENCES public.teams ON DELETE CASCADE,
  player_id UUID NOT NULL REFERENCES public.players ON DELETE CASCADE,
  in_playing_xi BOOLEAN NOT NULL DEFAULT true,
  is_captain BOOLEAN NOT NULL DEFAULT false,
  is_wicketkeeper BOOLEAN NOT NULL DEFAULT false,
  batting_order INT NOT NULL DEFAULT 0,
  UNIQUE (match_id, player_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.match_squads TO authenticated;
GRANT ALL ON public.match_squads TO service_role;
ALTER TABLE public.match_squads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "squads follow match" ON public.match_squads FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.matches m WHERE m.id = match_id AND (m.created_by = auth.uid() OR public.has_role(auth.uid(),'management'))))
  WITH CHECK (EXISTS (SELECT 1 FROM public.matches m WHERE m.id = match_id AND m.created_by = auth.uid()));

CREATE TABLE public.innings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID NOT NULL REFERENCES public.matches ON DELETE CASCADE,
  number INT NOT NULL,
  batting_team_id UUID NOT NULL REFERENCES public.teams,
  bowling_team_id UUID NOT NULL REFERENCES public.teams,
  runs INT NOT NULL DEFAULT 0,
  wickets INT NOT NULL DEFAULT 0,
  balls INT NOT NULL DEFAULT 0,
  extras INT NOT NULL DEFAULT 0,
  is_complete BOOLEAN NOT NULL DEFAULT false,
  UNIQUE (match_id, number)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.innings TO authenticated;
GRANT ALL ON public.innings TO service_role;
ALTER TABLE public.innings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "innings follow match" ON public.innings FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.matches m WHERE m.id = match_id AND (m.created_by = auth.uid() OR public.has_role(auth.uid(),'management'))))
  WITH CHECK (EXISTS (SELECT 1 FROM public.matches m WHERE m.id = match_id AND m.created_by = auth.uid()));

CREATE TABLE public.balls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  innings_id UUID NOT NULL REFERENCES public.innings ON DELETE CASCADE,
  over_number INT NOT NULL,
  ball_number INT NOT NULL,
  batter_id UUID REFERENCES public.players,
  non_striker_id UUID REFERENCES public.players,
  bowler_id UUID REFERENCES public.players,
  runs_off_bat INT NOT NULL DEFAULT 0,
  extra_runs INT NOT NULL DEFAULT 0,
  extra_type TEXT,
  is_wicket BOOLEAN NOT NULL DEFAULT false,
  wicket_type TEXT,
  dismissed_player_id UUID REFERENCES public.players,
  commentary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX balls_innings_idx ON public.balls (innings_id, created_at);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.balls TO authenticated;
GRANT ALL ON public.balls TO service_role;
ALTER TABLE public.balls ENABLE ROW LEVEL SECURITY;
CREATE POLICY "balls follow match" ON public.balls FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.innings i JOIN public.matches m ON m.id = i.match_id WHERE i.id = innings_id AND (m.created_by = auth.uid() OR public.has_role(auth.uid(),'management'))))
  WITH CHECK (EXISTS (SELECT 1 FROM public.innings i JOIN public.matches m ON m.id = i.match_id WHERE i.id = innings_id AND m.created_by = auth.uid()));

-- ============ AI TABLES ============
CREATE TABLE public.pitch_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_by UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users ON DELETE CASCADE,
  match_id UUID REFERENCES public.matches ON DELETE SET NULL,
  venue_name TEXT NOT NULL DEFAULT '',
  grass_cover INT NOT NULL DEFAULT 50,
  moisture INT NOT NULL DEFAULT 50,
  hardness INT NOT NULL DEFAULT 50,
  cracks INT NOT NULL DEFAULT 20,
  bounce INT NOT NULL DEFAULT 50,
  weather TEXT NOT NULL DEFAULT 'Clear',
  dew_expected BOOLEAN NOT NULL DEFAULT false,
  ai_verdict JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pitch_reports TO authenticated;
GRANT ALL ON public.pitch_reports TO service_role;
ALTER TABLE public.pitch_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own pitch reports" ON public.pitch_reports FOR ALL TO authenticated
  USING (created_by = auth.uid() OR public.has_role(auth.uid(),'management')) WITH CHECK (created_by = auth.uid());

CREATE TABLE public.predictions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_by UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users ON DELETE CASCADE,
  match_id UUID REFERENCES public.matches ON DELETE CASCADE,
  kind TEXT NOT NULL,
  output JSONB NOT NULL DEFAULT '{}'::jsonb,
  factors JSONB NOT NULL DEFAULT '[]'::jsonb,
  model_version TEXT NOT NULL DEFAULT 'v1',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.predictions TO authenticated;
GRANT ALL ON public.predictions TO service_role;
ALTER TABLE public.predictions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own predictions" ON public.predictions FOR ALL TO authenticated
  USING (created_by = auth.uid() OR public.has_role(auth.uid(),'management')) WITH CHECK (created_by = auth.uid());

CREATE TABLE public.auctions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_by UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users ON DELETE CASCADE,
  name TEXT NOT NULL,
  budget NUMERIC(12,2) NOT NULL DEFAULT 100,
  currency TEXT NOT NULL DEFAULT 'Cr',
  status TEXT NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.auctions TO authenticated;
GRANT ALL ON public.auctions TO service_role;
ALTER TABLE public.auctions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own auctions" ON public.auctions FOR ALL TO authenticated
  USING (created_by = auth.uid() OR public.has_role(auth.uid(),'management')) WITH CHECK (created_by = auth.uid());

CREATE TABLE public.auction_players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auction_id UUID NOT NULL REFERENCES public.auctions ON DELETE CASCADE,
  player_id UUID NOT NULL REFERENCES public.players ON DELETE CASCADE,
  base_price NUMERIC(10,2) NOT NULL DEFAULT 1,
  predicted_value NUMERIC(10,2),
  valuation_factors JSONB,
  sold_price NUMERIC(10,2),
  is_bought BOOLEAN NOT NULL DEFAULT false,
  UNIQUE (auction_id, player_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.auction_players TO authenticated;
GRANT ALL ON public.auction_players TO service_role;
ALTER TABLE public.auction_players ENABLE ROW LEVEL SECURITY;
CREATE POLICY "auction players follow auction" ON public.auction_players FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.auctions a WHERE a.id = auction_id AND (a.created_by = auth.uid() OR public.has_role(auth.uid(),'management'))))
  WITH CHECK (EXISTS (SELECT 1 FROM public.auctions a WHERE a.id = auction_id AND a.created_by = auth.uid()));

CREATE TABLE public.ai_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_by UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'New conversation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_conversations TO authenticated;
GRANT ALL ON public.ai_conversations TO service_role;
ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own conversations" ON public.ai_conversations FOR ALL TO authenticated
  USING (created_by = auth.uid()) WITH CHECK (created_by = auth.uid());

CREATE TABLE public.ai_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.ai_conversations ON DELETE CASCADE,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_messages TO authenticated;
GRANT ALL ON public.ai_messages TO service_role;
ALTER TABLE public.ai_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "messages follow conversation" ON public.ai_messages FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.ai_conversations c WHERE c.id = conversation_id AND c.created_by = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.ai_conversations c WHERE c.id = conversation_id AND c.created_by = auth.uid()));

-- ============ REALTIME ============
ALTER TABLE public.balls REPLICA IDENTITY FULL;
ALTER TABLE public.innings REPLICA IDENTITY FULL;
ALTER TABLE public.matches REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.balls;
ALTER PUBLICATION supabase_realtime ADD TABLE public.innings;
ALTER PUBLICATION supabase_realtime ADD TABLE public.matches;