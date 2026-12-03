import type { Player, Team, PlayerStats, PhaseStat, Venue, PitchInput } from "./cricket";
export type { Venue, PitchInput };

export interface TournamentTeam {
  id: string;
  tournament_id: string;
  team_id: string;
  played: number;
  won: number;
  lost: number;
  points: number;
  nrr: number;
  teams?: Team;
}

export interface Tournament {
  id: string;
  name: string;
  format: string;
  start_date: string;
  end_date: string;
  status: "upcoming" | "ongoing" | "completed";
  created_at: string;
  tournament_teams?: TournamentTeam[];
}

export interface Innings {
  id: string;
  match_id: string;
  number: number;
  batting_team_id: string;
  bowling_team_id: string;
  runs: number;
  wickets: number;
  balls: number;
  extras: number;
  is_complete: boolean;
}

export interface Ball {
  id: string;
  innings_id: string;
  over_number: number;
  ball_number: number;
  batter_id?: string;
  batter_name?: string;
  non_striker_id?: string;
  bowler_id?: string;
  bowler_name?: string;
  runs_off_bat: number;
  extra_runs: number;
  extra_type?: "wide" | "no-ball" | "bye" | "leg-bye" | "penalty" | null;
  is_wicket: boolean;
  wicket_type?: string | null;
  dismissed_player_id?: string | null;
  commentary: string;
  created_at: string;
}

export interface MatchSquad {
  id: string;
  match_id: string;
  team_id: string;
  player_id: string;
  in_playing_xi: boolean;
  is_captain: boolean;
  is_wicketkeeper: boolean;
  batting_order: number;
}

export interface Match {
  id: string;
  tournament_id?: string | null;
  tournament?: { id?: string; name: string };
  home_team_id: string;
  away_team_id: string;
  home?: Team;
  away?: Team;
  venue_id?: string;
  venue?: Venue;
  scheduled_at: string;
  status: "scheduled" | "live" | "completed" | "abandoned";
  overs: number;
  toss_winner_id?: string | null;
  toss_decision?: string | null;
  winner_team_id?: string | null;
  result_text?: string | null;
  created_at: string;
  match_squads?: MatchSquad[];
  innings?: Innings[];
  balls?: Ball[];
}

export interface AuctionPlayer {
  id: string;
  auction_id: string;
  player_id: string;
  base_price: number;
  predicted_value: number | null;
  valuation_factors: any;
  sold_price: number | null;
  is_bought: boolean;
  players?: Player;
}

export interface Auction {
  id: string;
  name: string;
  budget: number;
  currency: string;
  status: string;
  created_at: string;
  auction_players?: AuctionPlayer[];
}

export interface PitchReport {
  id: string;
  match_id?: string | null;
  venue_name: string;
  grass_cover: number;
  moisture: number;
  hardness: number;
  cracks: number;
  bounce: number;
  weather: string;
  dew_expected: boolean;
  ai_verdict: any;
  created_at: string;
}

export const INITIAL_TEAMS: Team[] = [
  { id: "team-ind", name: "India", short_name: "IND", country: "India", accent: "#1e6fd9", flag: "🇮🇳", t20i_rating: 268 },
  { id: "team-eng", name: "England", short_name: "ENG", country: "England", accent: "#2fb37a", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", t20i_rating: 268 },
  { id: "team-aus", name: "Australia", short_name: "AUS", country: "Australia", accent: "#f6c445", flag: "🇦🇺", t20i_rating: 260 },
  { id: "team-nz", name: "New Zealand", short_name: "NZ", country: "New Zealand", accent: "#1f2a33", flag: "🇳🇿", t20i_rating: 247 },
  { id: "team-sa", name: "South Africa", short_name: "SA", country: "South Africa", accent: "#007a4d", flag: "🇿🇦", t20i_rating: 243 },
  { id: "team-wi", name: "West Indies", short_name: "WI", country: "West Indies", accent: "#7b002c", flag: "🏝️", t20i_rating: 238 },
  { id: "team-pak", name: "Pakistan", short_name: "PAK", country: "Pakistan", accent: "#0f8a4d", flag: "🇵🇰", t20i_rating: 232 },
  { id: "team-sl", name: "Sri Lanka", short_name: "SL", country: "Sri Lanka", accent: "#0c2340", flag: "🇱🇰", t20i_rating: 228 },
];

export const INITIAL_VENUES: Venue[] = [
  {
    id: "ven-1",
    name: "Narendra Modi Stadium",
    city: "Ahmedabad",
    country: "India",
    capacity: 132000,
    avg_first_innings: 176,
    pace_factor: 1.0,
    spin_factor: 1.1,
    pitch_type: "Spin & Turn",
    boundary_dimensions: { straight: 75, square: 68 },
    toss_preference: "Bat First",
    chase_win_pct: 48,
    default_pitch: { grass_cover: 25, moisture: 30, hardness: 65, cracks: 55, bounce: 55, weather: "Clear", dew_expected: false },
    notes: "World's largest cricket stadium. True surface with consistent bounce; spinners dominate the middle overs as pitch dries out."
  },
  {
    id: "ven-2",
    name: "Wankhede Stadium",
    city: "Mumbai",
    country: "India",
    capacity: 33000,
    avg_first_innings: 186,
    pace_factor: 0.95,
    spin_factor: 0.9,
    pitch_type: "Batting Paradise",
    boundary_dimensions: { straight: 68, square: 64 },
    toss_preference: "Bowl First",
    chase_win_pct: 64,
    default_pitch: { grass_cover: 20, moisture: 35, hardness: 80, cracks: 15, bounce: 70, weather: "Humid", dew_expected: true },
    notes: "Red-soil batting paradise. Sea breeze aids early swing, followed by heavy 2nd innings evening dew that heavily favors chasing."
  },
  {
    id: "ven-3",
    name: "M. Chinnaswamy Stadium",
    city: "Bengaluru",
    country: "India",
    capacity: 40000,
    avg_first_innings: 194,
    pace_factor: 0.9,
    spin_factor: 0.95,
    pitch_type: "Batting Paradise",
    boundary_dimensions: { straight: 65, square: 60 },
    toss_preference: "Bowl First",
    chase_win_pct: 60,
    default_pitch: { grass_cover: 15, moisture: 25, hardness: 85, cracks: 20, bounce: 65, weather: "Clear", dew_expected: true },
    notes: "Shortest international boundaries in India. Thin altitude air combined with a fast outfield creates an explosive boundary fest."
  },
  {
    id: "ven-4",
    name: "Eden Gardens",
    city: "Kolkata",
    country: "India",
    capacity: 68000,
    avg_first_innings: 180,
    pace_factor: 1.05,
    spin_factor: 1.05,
    pitch_type: "Balanced Seam",
    boundary_dimensions: { straight: 72, square: 67 },
    toss_preference: "Bowl First",
    chase_win_pct: 55,
    default_pitch: { grass_cover: 35, moisture: 40, hardness: 75, cracks: 25, bounce: 65, weather: "Humid", dew_expected: true },
    notes: "Iconic ground with true carry. New ball seamers find early movement, while wrist spinners grip nicely under lights."
  },
  {
    id: "ven-5",
    name: "MA Chidambaram Stadium (Chepauk)",
    city: "Chennai",
    country: "India",
    capacity: 38000,
    avg_first_innings: 158,
    pace_factor: 0.72,
    spin_factor: 1.4,
    pitch_type: "Spin & Turn",
    boundary_dimensions: { straight: 70, square: 66 },
    toss_preference: "Bat First",
    chase_win_pct: 42,
    default_pitch: { grass_cover: 10, moisture: 20, hardness: 50, cracks: 75, bounce: 40, weather: "Hot & dry", dew_expected: false },
    notes: "Legendary dry subcontinental spin fortress. Low bounce, abrasive surface, supreme turn and grip; batting first is imperative."
  },
  {
    id: "ven-6",
    name: "Melbourne Cricket Ground (MCG)",
    city: "Melbourne",
    country: "Australia",
    capacity: 100024,
    avg_first_innings: 162,
    pace_factor: 1.15,
    spin_factor: 0.85,
    pitch_type: "Pace & Bounce",
    boundary_dimensions: { straight: 82, square: 85 },
    toss_preference: "Bowl First",
    chase_win_pct: 52,
    default_pitch: { grass_cover: 55, moisture: 45, hardness: 75, cracks: 20, bounce: 78, weather: "Overcast", dew_expected: false },
    notes: "Colossal drop-in arena with 80m+ square boundaries. Hard-length fast bowling and back-foot technique heavily rewarded."
  },
  {
    id: "ven-7",
    name: "Sydney Cricket Ground (SCG)",
    city: "Sydney",
    country: "Australia",
    capacity: 48000,
    avg_first_innings: 165,
    pace_factor: 1.0,
    spin_factor: 1.15,
    pitch_type: "Spin & Turn",
    boundary_dimensions: { straight: 76, square: 68 },
    toss_preference: "Bat First",
    chase_win_pct: 47,
    default_pitch: { grass_cover: 30, moisture: 30, hardness: 65, cracks: 50, bounce: 58, weather: "Clear", dew_expected: false },
    notes: "Traditional bulli soil pitch. Abrasive surface provides assistance to wrist spinners and cutters as the match wears on."
  },
  {
    id: "ven-8",
    name: "Optus Stadium (Perth Stadium)",
    city: "Perth",
    country: "Australia",
    capacity: 60000,
    avg_first_innings: 168,
    pace_factor: 1.35,
    spin_factor: 0.7,
    pitch_type: "Pace & Bounce",
    boundary_dimensions: { straight: 74, square: 67 },
    toss_preference: "Bowl First",
    chase_win_pct: 54,
    default_pitch: { grass_cover: 65, moisture: 40, hardness: 90, cracks: 10, bounce: 90, weather: "Clear", dew_expected: false },
    notes: "World's fastest and bounciest drop-in pitch. Steep bounce and thunderous carry; express seamers terrorize batters lacking back-foot prowess."
  },
  {
    id: "ven-9",
    name: "Adelaide Oval",
    city: "Adelaide",
    country: "Australia",
    capacity: 53500,
    avg_first_innings: 175,
    pace_factor: 1.05,
    spin_factor: 0.95,
    pitch_type: "Batting Paradise",
    boundary_dimensions: { straight: 80, square: 62 },
    toss_preference: "Bat First",
    chase_win_pct: 49,
    default_pitch: { grass_cover: 40, moisture: 35, hardness: 80, cracks: 25, bounce: 70, weather: "Clear", dew_expected: false },
    notes: "Short square boundaries and long straight pockets. Drop-in pitch offers consistent true bounce and rapid run scoring."
  },
  {
    id: "ven-10",
    name: "Lord's Cricket Ground",
    city: "London",
    country: "England",
    capacity: 31100,
    avg_first_innings: 168,
    pace_factor: 1.25,
    spin_factor: 0.75,
    pitch_type: "Maritime Swing",
    boundary_dimensions: { straight: 73, square: 66 },
    toss_preference: "Bowl First",
    chase_win_pct: 56,
    default_pitch: { grass_cover: 75, moisture: 65, hardness: 65, cracks: 15, bounce: 65, weather: "Overcast", dew_expected: false },
    notes: "Home of Cricket. The famous 2.5m slope creates natural seam deviation down the hill; overcast English skies offer sharp early swing."
  },
  {
    id: "ven-11",
    name: "Edgbaston",
    city: "Birmingham",
    country: "England",
    capacity: 25000,
    avg_first_innings: 178,
    pace_factor: 1.05,
    spin_factor: 0.9,
    pitch_type: "Batting Paradise",
    boundary_dimensions: { straight: 70, square: 64 },
    toss_preference: "Bat First",
    chase_win_pct: 48,
    default_pitch: { grass_cover: 45, moisture: 45, hardness: 78, cracks: 20, bounce: 68, weather: "Clear", dew_expected: false },
    notes: "Electric cauldron atmosphere. True pace, excellent carry, and fast outfield produce prolific boundary striking under lights."
  },
  {
    id: "ven-12",
    name: "The Oval (Kennington Oval)",
    city: "London",
    country: "England",
    capacity: 27500,
    avg_first_innings: 176,
    pace_factor: 1.1,
    spin_factor: 0.9,
    pitch_type: "Balanced Seam",
    boundary_dimensions: { straight: 72, square: 68 },
    toss_preference: "Bowl First",
    chase_win_pct: 54,
    default_pitch: { grass_cover: 45, moisture: 40, hardness: 82, cracks: 25, bounce: 72, weather: "Clear", dew_expected: false },
    notes: "Fast outfield and abrasive surface. Excellent bounce early on, followed by reverse swing opportunities in the death overs."
  },
  {
    id: "ven-13",
    name: "Wanderers Stadium (The Bullring)",
    city: "Johannesburg",
    country: "South Africa",
    capacity: 34000,
    avg_first_innings: 188,
    pace_factor: 1.3,
    spin_factor: 0.75,
    pitch_type: "Pace & Bounce",
    boundary_dimensions: { straight: 71, square: 65 },
    toss_preference: "Bowl First",
    chase_win_pct: 58,
    default_pitch: { grass_cover: 50, moisture: 35, hardness: 88, cracks: 15, bounce: 85, weather: "Clear", dew_expected: false },
    notes: "High altitude (1753m) means thin air and soaring sixes. Express pace and steep bounce dominate play on this bouncy deck."
  },
  {
    id: "ven-14",
    name: "Newlands Cricket Ground",
    city: "Cape Town",
    country: "South Africa",
    capacity: 25000,
    avg_first_innings: 162,
    pace_factor: 1.15,
    spin_factor: 0.95,
    pitch_type: "Balanced Seam",
    boundary_dimensions: { straight: 70, square: 65 },
    toss_preference: "Bat First",
    chase_win_pct: 46,
    default_pitch: { grass_cover: 60, moisture: 50, hardness: 70, cracks: 30, bounce: 68, weather: "Clear", dew_expected: false },
    notes: "Nestled under Table Mountain. Notable new-ball seam movement early, with progressive grip for spinners later in the match."
  },
  {
    id: "ven-15",
    name: "SuperSport Park",
    city: "Centurion",
    country: "South Africa",
    capacity: 22000,
    avg_first_innings: 182,
    pace_factor: 1.25,
    spin_factor: 0.75,
    pitch_type: "Pace & Bounce",
    boundary_dimensions: { straight: 73, square: 65 },
    toss_preference: "Bowl First",
    chase_win_pct: 57,
    default_pitch: { grass_cover: 55, moisture: 38, hardness: 84, cracks: 15, bounce: 82, weather: "Clear", dew_expected: false },
    notes: "High-altitude quick track. Rapid pace, great carry, and extra bounce for tall pacers; fast run scoring throughout."
  },
  {
    id: "ven-16",
    name: "Gaddafi Stadium",
    city: "Lahore",
    country: "Pakistan",
    capacity: 27000,
    avg_first_innings: 180,
    pace_factor: 1.0,
    spin_factor: 1.0,
    pitch_type: "Batting Paradise",
    boundary_dimensions: { straight: 72, square: 67 },
    toss_preference: "Bat First",
    chase_win_pct: 50,
    default_pitch: { grass_cover: 25, moisture: 30, hardness: 75, cracks: 35, bounce: 60, weather: "Clear", dew_expected: true },
    notes: "Flat batting surface with strong home crowd roar. Spinners hold the middle overs; reverse swing pays dividends at the death."
  },
  {
    id: "ven-17",
    name: "National Stadium",
    city: "Karachi",
    country: "Pakistan",
    capacity: 34000,
    avg_first_innings: 170,
    pace_factor: 1.05,
    spin_factor: 1.05,
    pitch_type: "Balanced Seam",
    boundary_dimensions: { straight: 73, square: 68 },
    toss_preference: "Bowl First",
    chase_win_pct: 53,
    default_pitch: { grass_cover: 30, moisture: 40, hardness: 70, cracks: 40, bounce: 58, weather: "Humid", dew_expected: true },
    notes: "Coastal moisture and abrasive dirt. Two-paced track where off-cutters and back-of-the-hand slower balls excel."
  },
  {
    id: "ven-18",
    name: "Rawalpindi Cricket Stadium",
    city: "Rawalpindi",
    country: "Pakistan",
    capacity: 28000,
    avg_first_innings: 194,
    pace_factor: 0.95,
    spin_factor: 0.85,
    pitch_type: "Batting Paradise",
    boundary_dimensions: { straight: 68, square: 64 },
    toss_preference: "Bat First",
    chase_win_pct: 46,
    default_pitch: { grass_cover: 15, moisture: 20, hardness: 88, cracks: 15, bounce: 68, weather: "Clear", dew_expected: false },
    notes: "High-scoring highway. Lightning-fast outfield, minimal lateral seam movement, maximum punishment for errant bowling."
  },
  {
    id: "ven-19",
    name: "Eden Park",
    city: "Auckland",
    country: "New Zealand",
    capacity: 42000,
    avg_first_innings: 174,
    pace_factor: 1.1,
    spin_factor: 0.85,
    pitch_type: "Batting Paradise",
    boundary_dimensions: { straight: 55, square: 72 },
    toss_preference: "Bowl First",
    chase_win_pct: 56,
    default_pitch: { grass_cover: 45, moisture: 45, hardness: 75, cracks: 20, bounce: 66, weather: "Clear", dew_expected: false },
    notes: "Iconic rugby-cricket hybrid with short 55m straight boundaries. Batters target straight down the ground with tremendous ease."
  },
  {
    id: "ven-20",
    name: "Hagley Oval",
    city: "Christchurch",
    country: "New Zealand",
    capacity: 18000,
    avg_first_innings: 165,
    pace_factor: 1.25,
    spin_factor: 0.75,
    pitch_type: "Maritime Swing",
    boundary_dimensions: { straight: 74, square: 70 },
    toss_preference: "Bowl First",
    chase_win_pct: 58,
    default_pitch: { grass_cover: 75, moisture: 60, hardness: 68, cracks: 15, bounce: 70, weather: "Overcast", dew_expected: false },
    notes: "Lush green emerald wicket in maritime climate. Heavy swing and seam movement make top-order batting a stern technical test."
  },
  {
    id: "ven-21",
    name: "Kensington Oval",
    city: "Bridgetown",
    country: "West Indies",
    capacity: 28000,
    avg_first_innings: 164,
    pace_factor: 1.1,
    spin_factor: 0.95,
    pitch_type: "Balanced Seam",
    boundary_dimensions: { straight: 72, square: 66 },
    toss_preference: "Bat First",
    chase_win_pct: 48,
    default_pitch: { grass_cover: 40, moisture: 35, hardness: 75, cracks: 35, bounce: 70, weather: "Clear", dew_expected: false },
    notes: "Host of 2024 T20 World Cup Final. Coral limestone foundation provides good carry; ocean crosswinds aid cutters and swing."
  },
  {
    id: "ven-22",
    name: "R. Premadasa Stadium",
    city: "Colombo",
    country: "Sri Lanka",
    capacity: 35000,
    avg_first_innings: 152,
    pace_factor: 0.65,
    spin_factor: 1.45,
    pitch_type: "Spin & Turn",
    boundary_dimensions: { straight: 71, square: 66 },
    toss_preference: "Bat First",
    chase_win_pct: 41,
    default_pitch: { grass_cover: 10, moisture: 25, hardness: 45, cracks: 80, bounce: 32, weather: "Hot & dry", dew_expected: false },
    notes: "World capital of subcontinental spin. Dry clay surface, extreme turn, variable low bounce; spin choke in the middle overs is fatal."
  }
];

interface RawPlayerSeed {
  team: string;
  name: string;
  role: "batter" | "bowler" | "all-rounder" | "wicketkeeper";
  bat: string;
  bowl: string | null;
  dob: string;
  capt: boolean;
  mat: number;
  inns: number;
  runs: number;
  bf: number;
  hs: number;
  f50: number;
  f100: number;
  wkts: number;
  bb: number;
  rc: number;
  best: string;
  ct: number;
}

const RAW_PLAYERS: RawPlayerSeed[] = [
  // INDIA
  { team: "IND", name: "Suryakumar Yadav", role: "batter", bat: "Right-hand bat", bowl: null, dob: "1990-09-14", capt: true, mat: 58, inns: 55, runs: 1704, bf: 1064, hs: 117, f50: 13, f100: 3, wkts: 0, bb: 0, rc: 0, best: "-", ct: 24 },
  { team: "IND", name: "Hardik Pandya", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm fast-medium", dob: "1993-10-11", capt: false, mat: 46, inns: 38, runs: 668, bf: 470, hs: 71, f50: 2, f100: 0, wkts: 44, bb: 780, rc: 1010, best: "4/16", ct: 15 },
  { team: "IND", name: "Jasprit Bumrah", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast", dob: "1993-12-06", capt: false, mat: 26, inns: 5, runs: 12, bf: 16, hs: 4, f50: 0, f100: 0, wkts: 38, bb: 570, rc: 600, best: "3/7", ct: 5 },
  { team: "IND", name: "Rishabh Pant", role: "wicketkeeper", bat: "Left-hand bat", bowl: null, dob: "1997-10-04", capt: false, mat: 28, inns: 25, runs: 455, bf: 335, hs: 53, f50: 1, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 18 },
  { team: "IND", name: "Shubman Gill", role: "batter", bat: "Right-hand bat", bowl: null, dob: "1999-09-08", capt: false, mat: 32, inns: 30, runs: 921, bf: 610, hs: 126, f50: 6, f100: 1, wkts: 0, bb: 0, rc: 0, best: "-", ct: 11 },
  { team: "IND", name: "Yashasvi Jaiswal", role: "batter", bat: "Left-hand bat", bowl: null, dob: "2001-12-28", capt: false, mat: 23, inns: 22, runs: 723, bf: 441, hs: 100, f50: 4, f100: 1, wkts: 0, bb: 0, rc: 0, best: "-", ct: 7 },
  { team: "IND", name: "Abhishek Sharma", role: "batter", bat: "Left-hand bat", bowl: "Left-arm orthodox", dob: "2000-09-04", capt: false, mat: 21, inns: 21, runs: 635, bf: 320, hs: 100, f50: 3, f100: 2, wkts: 3, bb: 90, rc: 140, best: "1/8", ct: 6 },
  { team: "IND", name: "Tilak Varma", role: "batter", bat: "Left-hand bat", bowl: "Right-arm offbreak", dob: "2002-11-08", capt: false, mat: 25, inns: 23, runs: 749, bf: 505, hs: 120, f50: 4, f100: 2, wkts: 0, bb: 0, rc: 0, best: "-", ct: 8 },
  { team: "IND", name: "Sanju Samson", role: "wicketkeeper", bat: "Right-hand bat", bowl: null, dob: "1994-11-11", capt: false, mat: 26, inns: 24, runs: 610, bf: 398, hs: 111, f50: 1, f100: 3, wkts: 0, bb: 0, rc: 0, best: "-", ct: 14 },
  { team: "IND", name: "Axar Patel", role: "all-rounder", bat: "Left-hand bat", bowl: "Left-arm orthodox", dob: "1994-01-20", capt: false, mat: 44, inns: 26, runs: 318, bf: 225, hs: 65, f50: 1, f100: 0, wkts: 42, bb: 910, rc: 1030, best: "3/9", ct: 12 },
  { team: "IND", name: "Kuldeep Yadav", role: "bowler", bat: "Left-hand bat", bowl: "Left-arm wrist-spin", dob: "1994-12-14", capt: false, mat: 25, inns: 4, runs: 15, bf: 20, hs: 6, f50: 0, f100: 0, wkts: 39, bb: 540, rc: 540, best: "5/17", ct: 4 },
  { team: "IND", name: "Arshdeep Singh", role: "bowler", bat: "Left-hand bat", bowl: "Left-arm fast-medium", dob: "1999-02-05", capt: false, mat: 48, inns: 6, runs: 20, bf: 25, hs: 9, f50: 0, f100: 0, wkts: 72, bb: 1010, rc: 1330, best: "4/9", ct: 9 },
  { team: "IND", name: "Ravi Bishnoi", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm legbreak", dob: "2000-09-05", capt: false, mat: 32, inns: 3, runs: 8, bf: 12, hs: 5, f50: 0, f100: 0, wkts: 42, bb: 690, rc: 780, best: "4/16", ct: 5 },
  { team: "IND", name: "Shivam Dube", role: "all-rounder", bat: "Left-hand bat", bowl: "Right-arm medium", dob: "1993-06-26", capt: false, mat: 22, inns: 19, runs: 321, bf: 215, hs: 54, f50: 1, f100: 0, wkts: 8, bb: 180, rc: 240, best: "2/15", ct: 4 },
  { team: "IND", name: "Rohit Sharma", role: "batter", bat: "Right-hand bat", bowl: "Right-arm offbreak", dob: "1987-04-30", capt: false, mat: 34, inns: 33, runs: 980, bf: 680, hs: 121, f50: 6, f100: 1, wkts: 0, bb: 0, rc: 0, best: "-", ct: 16 },
  { team: "IND", name: "Virat Kohli", role: "batter", bat: "Right-hand bat", bowl: "Right-arm medium", dob: "1988-11-05", capt: false, mat: 30, inns: 28, runs: 960, bf: 710, hs: 122, f50: 8, f100: 1, wkts: 0, bb: 0, rc: 0, best: "-", ct: 18 },
  { team: "IND", name: "KL Rahul", role: "wicketkeeper", bat: "Right-hand bat", bowl: null, dob: "1992-04-18", capt: false, mat: 24, inns: 22, runs: 680, bf: 490, hs: 73, f50: 5, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 14 },
  { team: "IND", name: "Mohammed Siraj", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast", dob: "1994-03-13", capt: false, mat: 18, inns: 3, runs: 8, bf: 10, hs: 5, f50: 0, f100: 0, wkts: 22, bb: 380, rc: 490, best: "4/17", ct: 4 },
  { team: "IND", name: "Mohammed Shami", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast", dob: "1990-09-03", capt: false, mat: 15, inns: 2, runs: 5, bf: 6, hs: 3, f50: 0, f100: 0, wkts: 20, bb: 320, rc: 440, best: "3/15", ct: 3 },
  { team: "IND", name: "Rinku Singh", role: "batter", bat: "Left-hand bat", bowl: "Right-arm offbreak", dob: "1997-10-12", capt: false, mat: 26, inns: 21, runs: 490, bf: 280, hs: 69, f50: 3, f100: 0, wkts: 2, bb: 30, rc: 35, best: "2/7", ct: 12 },
  { team: "IND", name: "Washington Sundar", role: "all-rounder", bat: "Left-hand bat", bowl: "Right-arm offbreak", dob: "1999-10-05", capt: false, mat: 28, inns: 16, runs: 210, bf: 155, hs: 50, f50: 1, f100: 0, wkts: 26, bb: 550, rc: 620, best: "3/15", ct: 8 },
  { team: "IND", name: "Varun Chakaravarthy", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm legbreak", dob: "1991-08-29", capt: false, mat: 16, inns: 2, runs: 4, bf: 5, hs: 2, f50: 0, f100: 0, wkts: 25, bb: 360, rc: 390, best: "5/17", ct: 3 },
  { team: "IND", name: "Harshit Rana", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast", dob: "2001-12-22", capt: false, mat: 12, inns: 2, runs: 6, bf: 8, hs: 4, f50: 0, f100: 0, wkts: 16, bb: 260, rc: 360, best: "3/24", ct: 3 },
  { team: "IND", name: "Nitish Kumar Reddy", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm medium-fast", dob: "2003-05-26", capt: false, mat: 10, inns: 7, runs: 185, bf: 125, hs: 74, f50: 1, f100: 0, wkts: 5, bb: 150, rc: 210, best: "2/23", ct: 4 },
  { team: "IND", name: "Jitesh Sharma", role: "wicketkeeper", bat: "Right-hand bat", bowl: null, dob: "1993-10-22", capt: false, mat: 14, inns: 11, runs: 180, bf: 115, hs: 35, f50: 0, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 10 },
  // AUSTRALIA
  { team: "AUS", name: "Travis Head", role: "batter", bat: "Left-hand bat", bowl: "Right-arm offbreak", dob: "1993-12-29", capt: false, mat: 34, inns: 33, runs: 1010, bf: 610, hs: 102, f50: 6, f100: 1, wkts: 4, bb: 120, rc: 180, best: "1/14", ct: 12 },
  { team: "AUS", name: "Mitchell Marsh", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm fast-medium", dob: "1991-10-20", capt: true, mat: 32, inns: 30, runs: 760, bf: 540, hs: 71, f50: 4, f100: 0, wkts: 10, bb: 220, rc: 300, best: "2/12", ct: 10 },
  { team: "AUS", name: "Glenn Maxwell", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm offbreak", dob: "1988-10-14", capt: false, mat: 41, inns: 37, runs: 900, bf: 540, hs: 120, f50: 3, f100: 2, wkts: 22, bb: 540, rc: 700, best: "3/10", ct: 18 },
  { team: "AUS", name: "Josh Inglis", role: "wicketkeeper", bat: "Right-hand bat", bowl: null, dob: "1995-03-04", capt: false, mat: 29, inns: 27, runs: 640, bf: 410, hs: 110, f50: 3, f100: 1, wkts: 0, bb: 0, rc: 0, best: "-", ct: 22 },
  { team: "AUS", name: "Tim David", role: "batter", bat: "Right-hand bat", bowl: "Right-arm offbreak", dob: "1996-03-16", capt: false, mat: 30, inns: 27, runs: 550, bf: 330, hs: 83, f50: 2, f100: 0, wkts: 3, bb: 90, rc: 130, best: "1/12", ct: 9 },
  { team: "AUS", name: "Marcus Stoinis", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm fast-medium", dob: "1989-08-16", capt: false, mat: 33, inns: 30, runs: 700, bf: 450, hs: 61, f50: 3, f100: 0, wkts: 20, bb: 420, rc: 590, best: "3/19", ct: 11 },
  { team: "AUS", name: "Matthew Short", role: "batter", bat: "Right-hand bat", bowl: "Right-arm offbreak", dob: "1996-01-25", capt: false, mat: 21, inns: 20, runs: 430, bf: 300, hs: 66, f50: 2, f100: 0, wkts: 7, bb: 180, rc: 240, best: "2/21", ct: 6 },
  { team: "AUS", name: "Cameron Green", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm fast-medium", dob: "1999-06-03", capt: false, mat: 18, inns: 15, runs: 300, bf: 205, hs: 61, f50: 1, f100: 0, wkts: 9, bb: 240, rc: 330, best: "2/24", ct: 5 },
  { team: "AUS", name: "Pat Cummins", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast", dob: "1993-05-06", capt: false, mat: 21, inns: 8, runs: 60, bf: 50, hs: 17, f50: 0, f100: 0, wkts: 25, bb: 420, rc: 560, best: "3/12", ct: 5 },
  { team: "AUS", name: "Josh Hazlewood", role: "bowler", bat: "Left-hand bat", bowl: "Right-arm fast-medium", dob: "1991-01-08", capt: false, mat: 26, inns: 5, runs: 12, bf: 14, hs: 5, f50: 0, f100: 0, wkts: 36, bb: 570, rc: 660, best: "4/12", ct: 4 },
  { team: "AUS", name: "Adam Zampa", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm legbreak", dob: "1992-03-31", capt: false, mat: 33, inns: 4, runs: 10, bf: 15, hs: 5, f50: 0, f100: 0, wkts: 45, bb: 720, rc: 830, best: "4/12", ct: 7 },
  { team: "AUS", name: "Nathan Ellis", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast-medium", dob: "1994-09-22", capt: false, mat: 27, inns: 6, runs: 25, bf: 22, hs: 9, f50: 0, f100: 0, wkts: 35, bb: 570, rc: 720, best: "3/20", ct: 5 },
  { team: "AUS", name: "David Warner", role: "batter", bat: "Left-hand bat", bowl: "Right-arm legbreak", dob: "1986-10-27", capt: false, mat: 35, inns: 35, runs: 950, bf: 670, hs: 89, f50: 7, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 15 },
  { team: "AUS", name: "Steven Smith", role: "batter", bat: "Right-hand bat", bowl: "Right-arm legbreak", dob: "1989-06-02", capt: false, mat: 22, inns: 20, runs: 520, bf: 400, hs: 63, f50: 3, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 11 },
  { team: "AUS", name: "Mitchell Starc", role: "bowler", bat: "Left-hand bat", bowl: "Left-arm fast", dob: "1990-01-30", capt: false, mat: 24, inns: 7, runs: 40, bf: 35, hs: 13, f50: 0, f100: 0, wkts: 32, bb: 510, rc: 710, best: "3/20", ct: 6 },
  { team: "AUS", name: "Sean Abbott", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm fast-medium", dob: "1992-02-29", capt: false, mat: 20, inns: 11, runs: 130, bf: 95, hs: 32, f50: 0, f100: 0, wkts: 26, bb: 410, rc: 580, best: "3/22", ct: 7 },
  { team: "AUS", name: "Spencer Johnson", role: "bowler", bat: "Left-hand bat", bowl: "Left-arm fast", dob: "1995-12-16", capt: false, mat: 14, inns: 2, runs: 5, bf: 8, hs: 4, f50: 0, f100: 0, wkts: 19, bb: 300, rc: 380, best: "5/26", ct: 3 },
  { team: "AUS", name: "Xavier Bartlett", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast-medium", dob: "1998-12-17", capt: false, mat: 12, inns: 3, runs: 15, bf: 14, hs: 10, f50: 0, f100: 0, wkts: 18, bb: 260, rc: 340, best: "4/17", ct: 4 },
  { team: "AUS", name: "Aaron Hardie", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm medium-fast", dob: "1999-01-07", capt: false, mat: 16, inns: 13, runs: 220, bf: 160, hs: 47, f50: 0, f100: 0, wkts: 12, bb: 240, rc: 330, best: "2/18", ct: 6 },
  { team: "AUS", name: "Ashton Agar", role: "all-rounder", bat: "Left-hand bat", bowl: "Left-arm orthodox", dob: "1993-10-14", capt: false, mat: 20, inns: 12, runs: 120, bf: 110, hs: 29, f50: 0, f100: 0, wkts: 22, bb: 420, rc: 480, best: "3/14", ct: 8 },
  { team: "AUS", name: "Alex Carey", role: "wicketkeeper", bat: "Left-hand bat", bowl: null, dob: "1991-08-27", capt: false, mat: 18, inns: 14, runs: 280, bf: 220, hs: 45, f50: 0, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 15 },
  { team: "AUS", name: "Matthew Wade", role: "wicketkeeper", bat: "Left-hand bat", bowl: "Right-arm medium", dob: "1987-12-26", capt: false, mat: 25, inns: 19, runs: 360, bf: 250, hs: 43, f50: 0, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 17 },
  { team: "AUS", name: "Tanveer Sangha", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm legbreak", dob: "2001-11-26", capt: false, mat: 11, inns: 1, runs: 2, bf: 4, hs: 2, f50: 0, f100: 0, wkts: 15, bb: 240, rc: 300, best: "4/31", ct: 2 },
  { team: "AUS", name: "Cooper Connolly", role: "all-rounder", bat: "Left-hand bat", bowl: "Left-arm orthodox", dob: "2003-08-22", capt: false, mat: 8, inns: 6, runs: 110, bf: 80, hs: 35, f50: 0, f100: 0, wkts: 5, bb: 90, rc: 115, best: "2/17", ct: 3 },
  { team: "AUS", name: "Jake Fraser-McGurk", role: "batter", bat: "Right-hand bat", bowl: "Right-arm legbreak", dob: "2002-04-11", capt: false, mat: 15, inns: 15, runs: 380, bf: 220, hs: 84, f50: 3, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 5 },
  // ENGLAND
  { team: "ENG", name: "Phil Salt", role: "batter", bat: "Right-hand bat", bowl: "Right-arm medium", dob: "1996-08-28", capt: false, mat: 35, inns: 34, runs: 1040, bf: 620, hs: 119, f50: 5, f100: 3, wkts: 0, bb: 0, rc: 0, best: "-", ct: 13 },
  { team: "ENG", name: "Jos Buttler", role: "wicketkeeper", bat: "Right-hand bat", bowl: null, dob: "1990-09-08", capt: true, mat: 38, inns: 36, runs: 1080, bf: 720, hs: 101, f50: 8, f100: 1, wkts: 0, bb: 0, rc: 0, best: "-", ct: 25 },
  { team: "ENG", name: "Will Jacks", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm offbreak", dob: "1998-11-21", capt: false, mat: 24, inns: 22, runs: 520, bf: 340, hs: 68, f50: 3, f100: 0, wkts: 12, bb: 290, rc: 390, best: "3/29", ct: 8 },
  { team: "ENG", name: "Harry Brook", role: "batter", bat: "Right-hand bat", bowl: "Right-arm medium", dob: "1999-02-22", capt: false, mat: 30, inns: 28, runs: 720, bf: 470, hs: 81, f50: 5, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 12 },
  { team: "ENG", name: "Liam Livingstone", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm legbreak", dob: "1993-08-04", capt: false, mat: 32, inns: 28, runs: 560, bf: 340, hs: 87, f50: 2, f100: 0, wkts: 18, bb: 430, rc: 600, best: "3/26", ct: 9 },
  { team: "ENG", name: "Jacob Bethell", role: "all-rounder", bat: "Left-hand bat", bowl: "Left-arm orthodox", dob: "2003-10-23", capt: false, mat: 16, inns: 14, runs: 300, bf: 190, hs: 58, f50: 1, f100: 0, wkts: 6, bb: 150, rc: 200, best: "2/20", ct: 5 },
  { team: "ENG", name: "Sam Curran", role: "all-rounder", bat: "Left-hand bat", bowl: "Left-arm fast-medium", dob: "1998-06-03", capt: false, mat: 29, inns: 20, runs: 290, bf: 215, hs: 35, f50: 0, f100: 0, wkts: 26, bb: 510, rc: 680, best: "3/28", ct: 7 },
  { team: "ENG", name: "Jofra Archer", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast", dob: "1995-04-01", capt: false, mat: 22, inns: 5, runs: 20, bf: 18, hs: 7, f50: 0, f100: 0, wkts: 28, bb: 450, rc: 570, best: "3/25", ct: 4 },
  { team: "ENG", name: "Adil Rashid", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm legbreak", dob: "1988-02-17", capt: false, mat: 36, inns: 6, runs: 18, bf: 20, hs: 6, f50: 0, f100: 0, wkts: 44, bb: 780, rc: 860, best: "4/2", ct: 6 },
  { team: "ENG", name: "Mark Wood", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast", dob: "1990-01-11", capt: false, mat: 20, inns: 4, runs: 14, bf: 12, hs: 6, f50: 0, f100: 0, wkts: 26, bb: 400, rc: 520, best: "3/24", ct: 3 },
  { team: "ENG", name: "Reece Topley", role: "bowler", bat: "Right-hand bat", bowl: "Left-arm fast-medium", dob: "1994-02-21", capt: false, mat: 24, inns: 4, runs: 8, bf: 10, hs: 4, f50: 0, f100: 0, wkts: 32, bb: 480, rc: 610, best: "3/22", ct: 3 },
  { team: "ENG", name: "Brydon Carse", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast", dob: "1995-07-31", capt: false, mat: 15, inns: 7, runs: 55, bf: 42, hs: 20, f50: 0, f100: 0, wkts: 17, bb: 290, rc: 400, best: "3/23", ct: 3 },
  { team: "ENG", name: "Jonny Bairstow", role: "wicketkeeper", bat: "Right-hand bat", bowl: null, dob: "1989-09-26", capt: false, mat: 28, inns: 26, runs: 650, bf: 460, hs: 86, f50: 4, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 18 },
  { team: "ENG", name: "Moeen Ali", role: "all-rounder", bat: "Left-hand bat", bowl: "Right-arm offbreak", dob: "1987-06-18", capt: false, mat: 32, inns: 25, runs: 440, bf: 310, hs: 51, f50: 1, f100: 0, wkts: 20, bb: 410, rc: 560, best: "3/24", ct: 11 },
  { team: "ENG", name: "Ben Stokes", role: "all-rounder", bat: "Left-hand bat", bowl: "Right-arm fast-medium", dob: "1991-06-04", capt: false, mat: 16, inns: 14, runs: 320, bf: 245, hs: 52, f50: 1, f100: 0, wkts: 14, bb: 260, rc: 350, best: "2/17", ct: 7 },
  { team: "ENG", name: "Chris Jordan", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast-medium", dob: "1988-10-04", capt: false, mat: 28, inns: 14, runs: 120, bf: 85, hs: 27, f50: 0, f100: 0, wkts: 34, bb: 540, rc: 780, best: "4/12", ct: 15 },
  { team: "ENG", name: "Gus Atkinson", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast", dob: "1998-01-19", capt: false, mat: 12, inns: 3, runs: 18, bf: 15, hs: 8, f50: 0, f100: 0, wkts: 16, bb: 250, rc: 340, best: "4/20", ct: 4 },
  { team: "ENG", name: "Dan Lawrence", role: "batter", bat: "Right-hand bat", bowl: "Right-arm offbreak", dob: "1997-07-12", capt: false, mat: 14, inns: 13, runs: 280, bf: 200, hs: 54, f50: 1, f100: 0, wkts: 5, bb: 110, rc: 150, best: "2/21", ct: 5 },
  { team: "ENG", name: "Jamie Smith", role: "wicketkeeper", bat: "Right-hand bat", bowl: null, dob: "2000-07-12", capt: false, mat: 10, inns: 9, runs: 230, bf: 150, hs: 48, f50: 0, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 10 },
  { team: "ENG", name: "Saqib Mahmood", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast-medium", dob: "1997-02-25", capt: false, mat: 14, inns: 2, runs: 6, bf: 8, hs: 4, f50: 0, f100: 0, wkts: 20, bb: 290, rc: 390, best: "4/34", ct: 3 },
  { team: "ENG", name: "Tom Banton", role: "batter", bat: "Right-hand bat", bowl: null, dob: "1998-11-11", capt: false, mat: 16, inns: 16, runs: 370, bf: 250, hs: 71, f50: 2, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 6 },
  { team: "ENG", name: "Rehan Ahmed", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm legbreak", dob: "2004-08-13", capt: false, mat: 11, inns: 4, runs: 35, bf: 28, hs: 18, f50: 0, f100: 0, wkts: 15, bb: 230, rc: 290, best: "3/27", ct: 4 },
  { team: "ENG", name: "Luke Wood", role: "bowler", bat: "Left-hand bat", bowl: "Left-arm fast", dob: "1995-10-22", capt: false, mat: 10, inns: 2, runs: 8, bf: 7, hs: 5, f50: 0, f100: 0, wkts: 13, bb: 220, rc: 310, best: "3/24", ct: 2 },
  { team: "ENG", name: "John Turner", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast", dob: "2001-04-10", capt: false, mat: 8, inns: 1, runs: 2, bf: 3, hs: 2, f50: 0, f100: 0, wkts: 11, bb: 180, rc: 240, best: "2/19", ct: 2 },
  { team: "ENG", name: "Jordan Cox", role: "wicketkeeper", bat: "Right-hand bat", bowl: null, dob: "2000-10-21", capt: false, mat: 9, inns: 8, runs: 160, bf: 115, hs: 38, f50: 0, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 7 },
  // SOUTH AFRICA
  { team: "SA", name: "Heinrich Klaasen", role: "wicketkeeper", bat: "Right-hand bat", bowl: "Right-arm offbreak", dob: "1991-07-30", capt: false, mat: 42, inns: 39, runs: 910, bf: 530, hs: 81, f50: 5, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 20 },
  { team: "SA", name: "Kagiso Rabada", role: "bowler", bat: "Left-hand bat", bowl: "Right-arm fast", dob: "1995-05-25", capt: false, mat: 38, inns: 8, runs: 45, bf: 35, hs: 14, f50: 0, f100: 0, wkts: 49, bb: 810, rc: 1050, best: "3/20", ct: 8 },
  { team: "SA", name: "Aiden Markram", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm offbreak", dob: "1994-10-04", capt: true, mat: 40, inns: 38, runs: 1020, bf: 700, hs: 70, f50: 6, f100: 0, wkts: 12, bb: 280, rc: 360, best: "2/15", ct: 16 },
  { team: "SA", name: "Anrich Nortje", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast", dob: "1993-11-16", capt: false, mat: 32, inns: 4, runs: 10, bf: 12, hs: 4, f50: 0, f100: 0, wkts: 42, bb: 660, rc: 820, best: "4/10", ct: 5 },
  { team: "SA", name: "David Miller", role: "batter", bat: "Left-hand bat", bowl: "Right-arm offbreak", dob: "1989-06-10", capt: false, mat: 42, inns: 37, runs: 890, bf: 610, hs: 106, f50: 4, f100: 1, wkts: 0, bb: 0, rc: 0, best: "-", ct: 19 },
  { team: "SA", name: "Quinton de Kock", role: "wicketkeeper", bat: "Left-hand bat", bowl: null, dob: "1992-12-17", capt: false, mat: 36, inns: 36, runs: 940, bf: 650, hs: 88, f50: 6, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 24 },
  { team: "SA", name: "Tristan Stubbs", role: "batter", bat: "Right-hand bat", bowl: "Right-arm offbreak", dob: "2000-08-14", capt: false, mat: 30, inns: 27, runs: 580, bf: 370, hs: 72, f50: 3, f100: 0, wkts: 4, bb: 90, rc: 130, best: "1/10", ct: 14 },
  { team: "SA", name: "Marco Jansen", role: "all-rounder", bat: "Right-hand bat", bowl: "Left-arm fast", dob: "2000-05-01", capt: false, mat: 28, inns: 18, runs: 240, bf: 160, hs: 41, f50: 0, f100: 0, wkts: 32, bb: 580, rc: 810, best: "3/16", ct: 10 },
  { team: "SA", name: "Keshav Maharaj", role: "bowler", bat: "Right-hand bat", bowl: "Left-arm orthodox", dob: "1990-02-07", capt: false, mat: 34, inns: 8, runs: 40, bf: 42, hs: 15, f50: 0, f100: 0, wkts: 38, bb: 710, rc: 810, best: "3/21", ct: 7 },
  { team: "SA", name: "Tabraiz Shamsi", role: "bowler", bat: "Right-hand bat", bowl: "Left-arm wrist-spin", dob: "1990-02-18", capt: false, mat: 31, inns: 4, runs: 8, bf: 12, hs: 4, f50: 0, f100: 0, wkts: 40, bb: 640, rc: 770, best: "5/24", ct: 5 },
  { team: "SA", name: "Lungi Ngidi", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast", dob: "1996-03-29", capt: false, mat: 26, inns: 4, runs: 9, bf: 11, hs: 4, f50: 0, f100: 0, wkts: 34, bb: 510, rc: 720, best: "4/19", ct: 5 },
  { team: "SA", name: "Reeza Hendricks", role: "batter", bat: "Right-hand bat", bowl: "Right-arm medium-fast", dob: "1989-08-14", capt: false, mat: 35, inns: 35, runs: 920, bf: 690, hs: 87, f50: 7, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 11 },
  { team: "SA", name: "Ryan Rickelton", role: "wicketkeeper", bat: "Left-hand bat", bowl: null, dob: "1996-07-11", capt: false, mat: 16, inns: 15, runs: 330, bf: 235, hs: 62, f50: 2, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 10 },
  { team: "SA", name: "Ottneil Baartman", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm medium-fast", dob: "1993-03-18", capt: false, mat: 14, inns: 2, runs: 4, bf: 6, hs: 3, f50: 0, f100: 0, wkts: 22, bb: 280, rc: 340, best: "4/11", ct: 3 },
  { team: "SA", name: "Gerald Coetzee", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast", dob: "2000-10-02", capt: false, mat: 18, inns: 8, runs: 85, bf: 65, hs: 25, f50: 0, f100: 0, wkts: 25, bb: 370, rc: 530, best: "4/32", ct: 5 },
  { team: "SA", name: "Bjorn Fortuin", role: "bowler", bat: "Right-hand bat", bowl: "Left-arm orthodox", dob: "1994-10-21", capt: false, mat: 18, inns: 5, runs: 28, bf: 30, hs: 11, f50: 0, f100: 0, wkts: 20, bb: 360, rc: 420, best: "3/16", ct: 6 },
  { team: "SA", name: "Patrick Kruger", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm medium-fast", dob: "1995-02-03", capt: false, mat: 11, inns: 8, runs: 140, bf: 95, hs: 42, f50: 0, f100: 0, wkts: 8, bb: 180, rc: 250, best: "3/27", ct: 4 },
  { team: "SA", name: "Nandre Burger", role: "bowler", bat: "Left-hand bat", bowl: "Left-arm fast", dob: "1995-08-11", capt: false, mat: 10, inns: 2, runs: 5, bf: 6, hs: 3, f50: 0, f100: 0, wkts: 14, bb: 210, rc: 290, best: "3/24", ct: 2 },
  { team: "SA", name: "Wiaan Mulder", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm medium", dob: "1998-02-19", capt: false, mat: 15, inns: 11, runs: 160, bf: 125, hs: 36, f50: 0, f100: 0, wkts: 10, bb: 200, rc: 270, best: "2/16", ct: 5 },
  { team: "SA", name: "Matthew Breetzke", role: "batter", bat: "Right-hand bat", bowl: null, dob: "1998-11-03", capt: false, mat: 12, inns: 11, runs: 260, bf: 185, hs: 51, f50: 1, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 5 },
  { team: "SA", name: "Rassie van der Dussen", role: "batter", bat: "Right-hand bat", bowl: "Right-arm legbreak", dob: "1989-02-07", capt: false, mat: 26, inns: 24, runs: 640, bf: 490, hs: 75, f50: 4, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 10 },
  { team: "SA", name: "Lizaad Williams", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast-medium", dob: "1993-10-01", capt: false, mat: 15, inns: 3, runs: 8, bf: 10, hs: 4, f50: 0, f100: 0, wkts: 21, bb: 310, rc: 430, best: "3/28", ct: 3 },
  { team: "SA", name: "Kwena Maphaka", role: "bowler", bat: "Left-hand bat", bowl: "Left-arm fast", dob: "2006-04-08", capt: false, mat: 8, inns: 1, runs: 2, bf: 4, hs: 2, f50: 0, f100: 0, wkts: 10, bb: 160, rc: 220, best: "2/22", ct: 1 },
  { team: "SA", name: "Andile Simelane", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm medium-fast", dob: "2003-06-14", capt: false, mat: 8, inns: 6, runs: 90, bf: 60, hs: 32, f50: 0, f100: 0, wkts: 7, bb: 130, rc: 180, best: "2/19", ct: 2 },
  { team: "SA", name: "Donovan Ferreira", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm offbreak", dob: "1998-07-21", capt: false, mat: 10, inns: 8, runs: 170, bf: 105, hs: 48, f50: 0, f100: 0, wkts: 4, bb: 80, rc: 110, best: "1/12", ct: 5 },
  // PAKISTAN
  { team: "PAK", name: "Babar Azam", role: "batter", bat: "Right-hand bat", bowl: "Right-arm offbreak", dob: "1994-10-15", capt: false, mat: 45, inns: 43, runs: 1240, bf: 940, hs: 79, f50: 10, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 15 },
  { team: "PAK", name: "Mohammad Rizwan", role: "wicketkeeper", bat: "Right-hand bat", bowl: null, dob: "1992-06-01", capt: false, mat: 40, inns: 39, runs: 1180, bf: 880, hs: 88, f50: 9, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 28 },
  { team: "PAK", name: "Fakhar Zaman", role: "batter", bat: "Left-hand bat", bowl: "Left-arm orthodox", dob: "1990-04-10", capt: false, mat: 28, inns: 27, runs: 620, bf: 420, hs: 74, f50: 3, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 9 },
  { team: "PAK", name: "Saim Ayub", role: "batter", bat: "Left-hand bat", bowl: "Right-arm offbreak", dob: "2002-05-05", capt: false, mat: 27, inns: 26, runs: 560, bf: 390, hs: 98, f50: 3, f100: 0, wkts: 8, bb: 180, rc: 250, best: "2/16", ct: 7 },
  { team: "PAK", name: "Salman Ali Agha", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm offbreak", dob: "1993-11-23", capt: true, mat: 30, inns: 27, runs: 600, bf: 430, hs: 64, f50: 3, f100: 0, wkts: 14, bb: 320, rc: 420, best: "2/17", ct: 9 },
  { team: "PAK", name: "Usman Khan", role: "wicketkeeper", bat: "Right-hand bat", bowl: "Right-arm offbreak", dob: "1995-10-05", capt: false, mat: 14, inns: 13, runs: 290, bf: 190, hs: 60, f50: 1, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 8 },
  { team: "PAK", name: "Iftikhar Ahmed", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm offbreak", dob: "1990-09-03", capt: false, mat: 26, inns: 23, runs: 450, bf: 300, hs: 60, f50: 2, f100: 0, wkts: 10, bb: 240, rc: 320, best: "2/22", ct: 7 },
  { team: "PAK", name: "Shadab Khan", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm legbreak", dob: "1998-10-04", capt: false, mat: 38, inns: 25, runs: 330, bf: 230, hs: 40, f50: 0, f100: 0, wkts: 42, bb: 780, rc: 910, best: "4/8", ct: 12 },
  { team: "PAK", name: "Shaheen Shah Afridi", role: "bowler", bat: "Left-hand bat", bowl: "Left-arm fast", dob: "2000-04-06", capt: false, mat: 36, inns: 10, runs: 90, bf: 70, hs: 20, f50: 0, f100: 0, wkts: 52, bb: 780, rc: 960, best: "4/22", ct: 6 },
  { team: "PAK", name: "Haris Rauf", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast", dob: "1993-11-07", capt: false, mat: 32, inns: 5, runs: 25, bf: 20, hs: 9, f50: 0, f100: 0, wkts: 45, bb: 690, rc: 900, best: "4/18", ct: 5 },
  { team: "PAK", name: "Naseem Shah", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast", dob: "2003-02-15", capt: false, mat: 22, inns: 6, runs: 40, bf: 32, hs: 15, f50: 0, f100: 0, wkts: 26, bb: 420, rc: 540, best: "3/18", ct: 4 },
  { team: "PAK", name: "Abrar Ahmed", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm legbreak", dob: "1998-10-04", capt: false, mat: 18, inns: 3, runs: 6, bf: 8, hs: 3, f50: 0, f100: 0, wkts: 24, bb: 390, rc: 450, best: "4/26", ct: 3 },
  { team: "PAK", name: "Mohammad Haris", role: "wicketkeeper", bat: "Right-hand bat", bowl: "Right-arm offbreak", dob: "2001-03-30", capt: false, mat: 16, inns: 15, runs: 280, bf: 195, hs: 45, f50: 0, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 9 },
  { team: "PAK", name: "Imad Wasim", role: "all-rounder", bat: "Left-hand bat", bowl: "Left-arm orthodox", dob: "1988-12-18", capt: false, mat: 26, inns: 17, runs: 210, bf: 165, hs: 35, f50: 0, f100: 0, wkts: 26, bb: 520, rc: 580, best: "3/18", ct: 8 },
  { team: "PAK", name: "Mohammad Amir", role: "bowler", bat: "Left-hand bat", bowl: "Left-arm fast", dob: "1992-04-13", capt: false, mat: 18, inns: 3, runs: 12, bf: 14, hs: 6, f50: 0, f100: 0, wkts: 23, bb: 390, rc: 490, best: "3/16", ct: 4 },
  { team: "PAK", name: "Abbas Afridi", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast-medium", dob: "2001-04-05", capt: false, mat: 16, inns: 6, runs: 50, bf: 40, hs: 22, f50: 0, f100: 0, wkts: 24, bb: 330, rc: 470, best: "3/20", ct: 5 },
  { team: "PAK", name: "Azam Khan", role: "wicketkeeper", bat: "Right-hand bat", bowl: null, dob: "1998-08-10", capt: false, mat: 14, inns: 12, runs: 160, bf: 110, hs: 30, f50: 0, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 8 },
  { team: "PAK", name: "Irfan Khan Niazi", role: "batter", bat: "Right-hand bat", bowl: "Right-arm medium", dob: "2002-12-28", capt: false, mat: 12, inns: 10, runs: 190, bf: 140, hs: 45, f50: 0, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 6 },
  { team: "PAK", name: "Arafat Minhas", role: "all-rounder", bat: "Left-hand bat", bowl: "Left-arm orthodox", dob: "2005-01-02", capt: false, mat: 9, inns: 6, runs: 95, bf: 75, hs: 34, f50: 0, f100: 0, wkts: 8, bb: 150, rc: 190, best: "2/14", ct: 3 },
  { team: "PAK", name: "Sahibzada Farhan", role: "batter", bat: "Right-hand bat", bowl: null, dob: "1996-03-06", capt: false, mat: 11, inns: 11, runs: 220, bf: 165, hs: 46, f50: 0, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 4 },
  { team: "PAK", name: "Zaman Khan", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast", dob: "2001-09-10", capt: false, mat: 12, inns: 2, runs: 5, bf: 7, hs: 3, f50: 0, f100: 0, wkts: 16, bb: 240, rc: 330, best: "3/24", ct: 2 },
  { team: "PAK", name: "Mohammad Ali", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast-medium", dob: "1992-11-01", capt: false, mat: 8, inns: 1, runs: 2, bf: 4, hs: 2, f50: 0, f100: 0, wkts: 10, bb: 160, rc: 220, best: "2/21", ct: 2 },
  { team: "PAK", name: "Kamran Ghulam", role: "batter", bat: "Right-hand bat", bowl: "Left-arm orthodox", dob: "1995-10-10", capt: false, mat: 10, inns: 9, runs: 180, bf: 140, hs: 42, f50: 0, f100: 0, wkts: 3, bb: 60, rc: 80, best: "1/15", ct: 4 },
  { team: "PAK", name: "Jahandad Khan", role: "all-rounder", bat: "Right-hand bat", bowl: "Left-arm fast-medium", dob: "2003-06-16", capt: false, mat: 7, inns: 5, runs: 70, bf: 45, hs: 28, f50: 0, f100: 0, wkts: 7, bb: 120, rc: 170, best: "2/24", ct: 2 },
  { team: "PAK", name: "Sufiyan Muqeem", role: "bowler", bat: "Left-hand bat", bowl: "Left-arm wrist-spin", dob: "1999-11-15", capt: false, mat: 8, inns: 1, runs: 2, bf: 3, hs: 2, f50: 0, f100: 0, wkts: 13, bb: 170, rc: 210, best: "3/20", ct: 2 },
  // NEW ZEALAND
  { team: "NZ", name: "Devon Conway", role: "batter", bat: "Left-hand bat", bowl: "Right-arm medium", dob: "1991-07-08", capt: false, mat: 24, inns: 23, runs: 610, bf: 450, hs: 92, f50: 4, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 9 },
  { team: "NZ", name: "Finn Allen", role: "batter", bat: "Right-hand bat", bowl: "Right-arm offbreak", dob: "1999-04-22", capt: false, mat: 28, inns: 27, runs: 780, bf: 440, hs: 137, f50: 4, f100: 1, wkts: 0, bb: 0, rc: 0, best: "-", ct: 10 },
  { team: "NZ", name: "Kane Williamson", role: "batter", bat: "Right-hand bat", bowl: "Right-arm offbreak", dob: "1990-08-08", capt: false, mat: 26, inns: 25, runs: 640, bf: 470, hs: 73, f50: 4, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 12 },
  { team: "NZ", name: "Daryl Mitchell", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm fast-medium", dob: "1991-05-20", capt: false, mat: 33, inns: 31, runs: 780, bf: 540, hs: 72, f50: 4, f100: 0, wkts: 12, bb: 270, rc: 370, best: "2/19", ct: 13 },
  { team: "NZ", name: "Glenn Phillips", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm offbreak", dob: "1996-12-06", capt: false, mat: 36, inns: 33, runs: 830, bf: 540, hs: 104, f50: 5, f100: 1, wkts: 14, bb: 300, rc: 400, best: "3/23", ct: 24 },
  { team: "NZ", name: "Mark Chapman", role: "batter", bat: "Left-hand bat", bowl: "Left-arm orthodox", dob: "1994-06-27", capt: false, mat: 30, inns: 28, runs: 650, bf: 440, hs: 84, f50: 3, f100: 0, wkts: 4, bb: 110, rc: 150, best: "1/17", ct: 9 },
  { team: "NZ", name: "Rachin Ravindra", role: "all-rounder", bat: "Left-hand bat", bowl: "Left-arm orthodox", dob: "1999-11-18", capt: false, mat: 20, inns: 18, runs: 420, bf: 290, hs: 68, f50: 2, f100: 0, wkts: 6, bb: 150, rc: 200, best: "2/23", ct: 6 },
  { team: "NZ", name: "Mitchell Santner", role: "all-rounder", bat: "Left-hand bat", bowl: "Left-arm orthodox", dob: "1992-02-05", capt: true, mat: 40, inns: 24, runs: 290, bf: 220, hs: 37, f50: 0, f100: 0, wkts: 46, bb: 900, rc: 990, best: "4/11", ct: 14 },
  { team: "NZ", name: "Lockie Ferguson", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast", dob: "1991-06-13", capt: false, mat: 26, inns: 5, runs: 18, bf: 16, hs: 8, f50: 0, f100: 0, wkts: 34, bb: 540, rc: 690, best: "5/21", ct: 4 },
  { team: "NZ", name: "Tim Southee", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast-medium", dob: "1988-12-11", capt: false, mat: 28, inns: 8, runs: 60, bf: 45, hs: 18, f50: 0, f100: 0, wkts: 33, bb: 540, rc: 730, best: "3/17", ct: 6 },
  { team: "NZ", name: "Matt Henry", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast-medium", dob: "1991-12-14", capt: false, mat: 20, inns: 4, runs: 15, bf: 14, hs: 7, f50: 0, f100: 0, wkts: 26, bb: 420, rc: 540, best: "3/20", ct: 4 },
  { team: "NZ", name: "Ish Sodhi", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm legbreak", dob: "1992-10-31", capt: false, mat: 30, inns: 5, runs: 20, bf: 22, hs: 8, f50: 0, f100: 0, wkts: 36, bb: 630, rc: 760, best: "4/28", ct: 5 },
  { team: "NZ", name: "Trent Boult", role: "bowler", bat: "Right-hand bat", bowl: "Left-arm fast-medium", dob: "1989-07-22", capt: false, mat: 24, inns: 4, runs: 12, bf: 14, hs: 5, f50: 0, f100: 0, wkts: 32, bb: 520, rc: 660, best: "4/13", ct: 7 },
  { team: "NZ", name: "James Neesham", role: "all-rounder", bat: "Left-hand bat", bowl: "Right-arm medium-fast", dob: "1990-09-17", capt: false, mat: 27, inns: 23, runs: 380, bf: 245, hs: 47, f50: 0, f100: 0, wkts: 18, bb: 340, rc: 490, best: "3/17", ct: 10 },
  { team: "NZ", name: "Michael Bracewell", role: "all-rounder", bat: "Left-hand bat", bowl: "Right-arm offbreak", dob: "1991-02-14", capt: false, mat: 22, inns: 17, runs: 260, bf: 185, hs: 61, f50: 1, f100: 0, wkts: 18, bb: 360, rc: 420, best: "3/5", ct: 8 },
  { team: "NZ", name: "Tim Seifert", role: "wicketkeeper", bat: "Right-hand bat", bowl: null, dob: "1994-12-14", capt: false, mat: 26, inns: 24, runs: 620, bf: 430, hs: 88, f50: 4, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 16 },
  { team: "NZ", name: "Tom Latham", role: "wicketkeeper", bat: "Left-hand bat", bowl: "Right-arm medium", dob: "1992-04-02", capt: false, mat: 18, inns: 16, runs: 390, bf: 310, hs: 65, f50: 2, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 14 },
  { team: "NZ", name: "Will Young", role: "batter", bat: "Right-hand bat", bowl: null, dob: "1992-11-22", capt: false, mat: 15, inns: 14, runs: 320, bf: 240, hs: 56, f50: 2, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 6 },
  { team: "NZ", name: "Adam Milne", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast", dob: "1992-04-13", capt: false, mat: 16, inns: 3, runs: 12, bf: 14, hs: 7, f50: 0, f100: 0, wkts: 22, bb: 340, rc: 460, best: "4/26", ct: 4 },
  { team: "NZ", name: "Ben Sears", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast", dob: "1998-02-11", capt: false, mat: 13, inns: 2, runs: 4, bf: 6, hs: 3, f50: 0, f100: 0, wkts: 18, bb: 260, rc: 350, best: "3/22", ct: 3 },
  { team: "NZ", name: "Jacob Duffy", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast-medium", dob: "1994-08-02", capt: false, mat: 14, inns: 2, runs: 6, bf: 8, hs: 4, f50: 0, f100: 0, wkts: 19, bb: 280, rc: 380, best: "4/33", ct: 4 },
  { team: "NZ", name: "Josh Clarkson", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm medium-fast", dob: "1997-01-21", capt: false, mat: 10, inns: 8, runs: 140, bf: 95, hs: 38, f50: 0, f100: 0, wkts: 6, bb: 140, rc: 190, best: "2/21", ct: 4 },
  { team: "NZ", name: "Cole McConchie", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm offbreak", dob: "1992-01-12", capt: false, mat: 12, inns: 9, runs: 130, bf: 105, hs: 31, f50: 0, f100: 0, wkts: 8, bb: 180, rc: 230, best: "2/15", ct: 5 },
  { team: "NZ", name: "Nathan Smith", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm fast-medium", dob: "1998-07-15", capt: false, mat: 8, inns: 6, runs: 85, bf: 60, hs: 29, f50: 0, f100: 0, wkts: 9, bb: 150, rc: 200, best: "2/18", ct: 3 },
  { team: "NZ", name: "Ajaz Patel", role: "bowler", bat: "Left-hand bat", bowl: "Left-arm orthodox", dob: "1988-10-21", capt: false, mat: 10, inns: 2, runs: 6, bf: 8, hs: 4, f50: 0, f100: 0, wkts: 12, bb: 210, rc: 260, best: "3/18", ct: 3 },
  // WEST INDIES
  { team: "WI", name: "Nicholas Pooran", role: "wicketkeeper", bat: "Left-hand bat", bowl: "Right-arm offbreak", dob: "1995-10-02", capt: false, mat: 48, inns: 46, runs: 1320, bf: 840, hs: 98, f50: 9, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 26 },
  { team: "WI", name: "Andre Russell", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm fast", dob: "1988-04-29", capt: false, mat: 35, inns: 30, runs: 580, bf: 310, hs: 51, f50: 2, f100: 0, wkts: 28, bb: 490, rc: 690, best: "3/19", ct: 14 },
  { team: "WI", name: "Akeal Hosein", role: "bowler", bat: "Left-hand bat", bowl: "Left-arm orthodox", dob: "1993-04-25", capt: false, mat: 44, inns: 12, runs: 90, bf: 75, hs: 18, f50: 0, f100: 0, wkts: 45, bb: 920, rc: 1020, best: "4/11", ct: 10 },
  { team: "WI", name: "Rovman Powell", role: "batter", bat: "Right-hand bat", bowl: "Right-arm medium-fast", dob: "1993-07-23", capt: true, mat: 42, inns: 38, runs: 880, bf: 590, hs: 107, f50: 5, f100: 1, wkts: 5, bb: 110, rc: 160, best: "2/14", ct: 18 },
  { team: "WI", name: "Shai Hope", role: "wicketkeeper", bat: "Right-hand bat", bowl: null, dob: "1993-11-10", capt: false, mat: 32, inns: 31, runs: 820, bf: 610, hs: 82, f50: 6, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 17 },
  { team: "WI", name: "Shimron Hetmyer", role: "batter", bat: "Left-hand bat", bowl: null, dob: "1996-12-26", capt: false, mat: 30, inns: 27, runs: 590, bf: 410, hs: 81, f50: 3, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 11 },
  { team: "WI", name: "Brandon King", role: "batter", bat: "Right-hand bat", bowl: null, dob: "1994-12-16", capt: false, mat: 38, inns: 38, runs: 1060, bf: 770, hs: 85, f50: 8, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 12 },
  { team: "WI", name: "Sherfane Rutherford", role: "batter", bat: "Left-hand bat", bowl: "Right-arm fast-medium", dob: "1998-08-15", capt: false, mat: 25, inns: 23, runs: 460, bf: 310, hs: 68, f50: 3, f100: 0, wkts: 3, bb: 60, rc: 90, best: "1/10", ct: 9 },
  { team: "WI", name: "Romario Shepherd", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm fast-medium", dob: "1994-11-26", capt: false, mat: 36, inns: 26, runs: 380, bf: 240, hs: 44, f50: 0, f100: 0, wkts: 38, bb: 620, rc: 910, best: "4/31", ct: 12 },
  { team: "WI", name: "Alzarri Joseph", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast", dob: "1996-11-20", capt: false, mat: 34, inns: 8, runs: 30, bf: 28, hs: 11, f50: 0, f100: 0, wkts: 48, bb: 710, rc: 990, best: "5/40", ct: 7 },
  { team: "WI", name: "Gudakesh Motie", role: "bowler", bat: "Left-hand bat", bowl: "Left-arm orthodox", dob: "1995-03-29", capt: false, mat: 24, inns: 6, runs: 35, bf: 32, hs: 15, f50: 0, f100: 0, wkts: 31, bb: 490, rc: 570, best: "3/22", ct: 6 },
  { team: "WI", name: "Jason Holder", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm fast-medium", dob: "1991-11-05", capt: false, mat: 32, inns: 22, runs: 280, bf: 210, hs: 38, f50: 0, f100: 0, wkts: 36, bb: 630, rc: 840, best: "4/7", ct: 11 },
  { team: "WI", name: "Johnson Charles", role: "wicketkeeper", bat: "Right-hand bat", bowl: null, dob: "1989-01-14", capt: false, mat: 28, inns: 28, runs: 730, bf: 520, hs: 118, f50: 4, f100: 1, wkts: 0, bb: 0, rc: 0, best: "-", ct: 13 },
  { team: "WI", name: "Roston Chase", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm offbreak", dob: "1992-03-22", capt: false, mat: 24, inns: 19, runs: 340, bf: 260, hs: 67, f50: 2, f100: 0, wkts: 16, bb: 380, rc: 450, best: "3/19", ct: 8 },
  { team: "WI", name: "Obed McCoy", role: "bowler", bat: "Left-hand bat", bowl: "Left-arm fast-medium", dob: "1997-01-04", capt: false, mat: 22, inns: 3, runs: 10, bf: 12, hs: 5, f50: 0, f100: 0, wkts: 32, bb: 440, rc: 620, best: "6/17", ct: 4 },
  { team: "WI", name: "Shamar Joseph", role: "bowler", bat: "Left-hand bat", bowl: "Right-arm fast", dob: "1999-08-31", capt: false, mat: 14, inns: 3, runs: 12, bf: 15, hs: 6, f50: 0, f100: 0, wkts: 19, bb: 280, rc: 370, best: "3/23", ct: 3 },
  { team: "WI", name: "Kyle Mayers", role: "all-rounder", bat: "Left-hand bat", bowl: "Right-arm medium", dob: "1992-09-08", capt: false, mat: 26, inns: 25, runs: 530, bf: 390, hs: 73, f50: 3, f100: 0, wkts: 8, bb: 180, rc: 240, best: "2/17", ct: 9 },
  { team: "WI", name: "Matthew Forde", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm fast-medium", dob: "2002-04-29", capt: false, mat: 12, inns: 7, runs: 90, bf: 65, hs: 27, f50: 0, f100: 0, wkts: 16, bb: 240, rc: 320, best: "3/29", ct: 4 },
  { team: "WI", name: "Fabian Allen", role: "all-rounder", bat: "Right-hand bat", bowl: "Left-arm orthodox", dob: "1995-05-07", capt: false, mat: 18, inns: 12, runs: 170, bf: 115, hs: 34, f50: 0, f100: 0, wkts: 16, bb: 310, rc: 390, best: "2/18", ct: 10 },
  { team: "WI", name: "Evin Lewis", role: "batter", bat: "Left-hand bat", bowl: null, dob: "1991-12-27", capt: false, mat: 16, inns: 16, runs: 420, bf: 280, hs: 68, f50: 3, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 5 },
  { team: "WI", name: "Hayden Walsh Jr", role: "bowler", bat: "Left-hand bat", bowl: "Right-arm legbreak", dob: "1992-04-23", capt: false, mat: 15, inns: 3, runs: 14, bf: 18, hs: 7, f50: 0, f100: 0, wkts: 18, bb: 300, rc: 390, best: "3/23", ct: 4 },
  { team: "WI", name: "Terrance Hinds", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm fast-medium", dob: "1992-12-25", capt: false, mat: 8, inns: 5, runs: 65, bf: 40, hs: 24, f50: 0, f100: 0, wkts: 7, bb: 130, rc: 180, best: "2/22", ct: 2 },
  { team: "WI", name: "Shamar Springer", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm medium-fast", dob: "1997-11-26", capt: false, mat: 9, inns: 6, runs: 75, bf: 50, hs: 25, f50: 0, f100: 0, wkts: 9, bb: 160, rc: 220, best: "2/20", ct: 3 },
  { team: "WI", name: "Jayden Seales", role: "bowler", bat: "Left-hand bat", bowl: "Right-arm fast-medium", dob: "2001-09-10", capt: false, mat: 10, inns: 2, runs: 4, bf: 6, hs: 3, f50: 0, f100: 0, wkts: 13, bb: 200, rc: 270, best: "3/21", ct: 2 },
  { team: "WI", name: "Jewel Andrew", role: "wicketkeeper", bat: "Right-hand bat", bowl: null, dob: "2006-12-07", capt: false, mat: 7, inns: 6, runs: 120, bf: 85, hs: 38, f50: 0, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 6 },
  // SRI LANKA
  { team: "SL", name: "Charith Asalanka", role: "batter", bat: "Left-hand bat", bowl: "Right-arm offbreak", dob: "1997-06-29", capt: true, mat: 44, inns: 41, runs: 1010, bf: 780, hs: 71, f50: 6, f100: 0, wkts: 9, bb: 180, rc: 230, best: "2/18", ct: 14 },
  { team: "SL", name: "Wanindu Hasaranga", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm legbreak", dob: "1997-07-29", capt: false, mat: 48, inns: 36, runs: 530, bf: 390, hs: 71, f50: 2, f100: 0, wkts: 68, bb: 980, rc: 1110, best: "4/9", ct: 15 },
  { team: "SL", name: "Pathum Nissanka", role: "batter", bat: "Right-hand bat", bowl: null, dob: "1998-05-18", capt: false, mat: 42, inns: 42, runs: 1220, bf: 920, hs: 79, f50: 10, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 13 },
  { team: "SL", name: "Kusal Mendis", role: "wicketkeeper", bat: "Right-hand bat", bowl: null, dob: "1995-02-02", capt: false, mat: 46, inns: 45, runs: 1290, bf: 950, hs: 86, f50: 10, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 25 },
  { team: "SL", name: "Kusal Perera", role: "wicketkeeper", bat: "Left-hand bat", bowl: null, dob: "1990-08-17", capt: false, mat: 28, inns: 27, runs: 680, bf: 480, hs: 84, f50: 4, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 12 },
  { team: "SL", name: "Kamindu Mendis", role: "all-rounder", bat: "Left-hand bat", bowl: "Right-arm offbreak", dob: "1998-09-30", capt: false, mat: 22, inns: 20, runs: 510, bf: 380, hs: 65, f50: 3, f100: 0, wkts: 8, bb: 170, rc: 220, best: "3/19", ct: 8 },
  { team: "SL", name: "Dasun Shanaka", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm medium-fast", dob: "1991-09-09", capt: false, mat: 38, inns: 33, runs: 620, bf: 460, hs: 74, f50: 3, f100: 0, wkts: 14, bb: 310, rc: 430, best: "2/16", ct: 12 },
  { team: "SL", name: "Maheesh Theekshana", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm offbreak", dob: "2000-08-01", capt: false, mat: 44, inns: 10, runs: 40, bf: 45, hs: 11, f50: 0, f100: 0, wkts: 46, bb: 920, rc: 1030, best: "3/17", ct: 9 },
  { team: "SL", name: "Matheesha Pathirana", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast", dob: "2002-12-18", capt: false, mat: 22, inns: 3, runs: 8, bf: 10, hs: 4, f50: 0, f100: 0, wkts: 35, bb: 430, rc: 580, best: "4/24", ct: 4 },
  { team: "SL", name: "Nuwan Thushara", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast-medium", dob: "1994-08-06", capt: false, mat: 20, inns: 2, runs: 4, bf: 6, hs: 3, f50: 0, f100: 0, wkts: 28, bb: 370, rc: 480, best: "5/20", ct: 3 },
  { team: "SL", name: "Dilshan Madushanka", role: "bowler", bat: "Right-hand bat", bowl: "Left-arm fast-medium", dob: "2000-09-18", capt: false, mat: 18, inns: 3, runs: 6, bf: 8, hs: 3, f50: 0, f100: 0, wkts: 24, bb: 350, rc: 490, best: "3/24", ct: 3 },
  { team: "SL", name: "Dushmantha Chameera", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast", dob: "1992-01-11", capt: false, mat: 24, inns: 5, runs: 18, bf: 20, hs: 8, f50: 0, f100: 0, wkts: 28, bb: 460, rc: 620, best: "3/19", ct: 5 },
  { team: "SL", name: "Sadeera Samarawickrama", role: "wicketkeeper", bat: "Right-hand bat", bowl: null, dob: "1995-08-30", capt: false, mat: 20, inns: 19, runs: 410, bf: 320, hs: 61, f50: 2, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 11 },
  { team: "SL", name: "Bhanuka Rajapaksa", role: "batter", bat: "Left-hand bat", bowl: null, dob: "1991-10-24", capt: false, mat: 22, inns: 21, runs: 460, bf: 330, hs: 71, f50: 2, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 7 },
  { team: "SL", name: "Dunith Wellalage", role: "all-rounder", bat: "Left-hand bat", bowl: "Left-arm orthodox", dob: "2003-01-09", capt: false, mat: 16, inns: 11, runs: 140, bf: 120, hs: 32, f50: 0, f100: 0, wkts: 18, bb: 320, rc: 390, best: "3/9", ct: 5 },
  { team: "SL", name: "Avishka Fernando", role: "batter", bat: "Right-hand bat", bowl: "Right-arm medium", dob: "1998-04-05", capt: false, mat: 24, inns: 23, runs: 510, bf: 410, hs: 62, f50: 3, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 8 },
  { team: "SL", name: "Chamindu Wickramasinghe", role: "all-rounder", bat: "Left-hand bat", bowl: "Right-arm medium-fast", dob: "2002-09-06", capt: false, mat: 8, inns: 6, runs: 85, bf: 65, hs: 26, f50: 0, f100: 0, wkts: 6, bb: 110, rc: 150, best: "2/17", ct: 2 },
  { team: "SL", name: "Asitha Fernando", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast-medium", dob: "1997-07-31", capt: false, mat: 14, inns: 2, runs: 4, bf: 6, hs: 3, f50: 0, f100: 0, wkts: 16, bb: 260, rc: 370, best: "2/22", ct: 3 },
  { team: "SL", name: "Binura Fernando", role: "bowler", bat: "Right-hand bat", bowl: "Left-arm fast-medium", dob: "1995-07-12", capt: false, mat: 16, inns: 3, runs: 8, bf: 10, hs: 5, f50: 0, f100: 0, wkts: 20, bb: 310, rc: 410, best: "3/23", ct: 4 },
  { team: "SL", name: "Jeffrey Vandersay", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm legbreak", dob: "1990-02-05", capt: false, mat: 14, inns: 2, runs: 5, bf: 8, hs: 3, f50: 0, f100: 0, wkts: 18, bb: 270, rc: 340, best: "4/24", ct: 3 },
  { team: "SL", name: "Dhananjaya de Silva", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm offbreak", dob: "1991-09-06", capt: false, mat: 22, inns: 19, runs: 340, bf: 270, hs: 44, f50: 0, f100: 0, wkts: 12, bb: 250, rc: 320, best: "2/18", ct: 7 },
  { team: "SL", name: "Dinesh Chandimal", role: "wicketkeeper", bat: "Right-hand bat", bowl: "Right-arm offbreak", dob: "1989-11-18", capt: false, mat: 18, inns: 16, runs: 320, bf: 260, hs: 48, f50: 0, f100: 0, wkts: 0, bb: 0, rc: 0, best: "-", ct: 10 },
  { team: "SL", name: "Ramesh Mendis", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm offbreak", dob: "1995-07-07", capt: false, mat: 12, inns: 9, runs: 110, bf: 90, hs: 25, f50: 0, f100: 0, wkts: 12, bb: 220, rc: 280, best: "3/15", ct: 4 },
  { team: "SL", name: "Kasun Rajitha", role: "bowler", bat: "Right-hand bat", bowl: "Right-arm fast-medium", dob: "1993-06-01", capt: false, mat: 15, inns: 2, runs: 4, bf: 6, hs: 3, f50: 0, f100: 0, wkts: 19, bb: 290, rc: 410, best: "3/27", ct: 2 },
  { team: "SL", name: "Janith Liyanage", role: "all-rounder", bat: "Right-hand bat", bowl: "Right-arm medium-fast", dob: "1995-07-12", capt: false, mat: 10, inns: 8, runs: 140, bf: 110, hs: 38, f50: 0, f100: 0, wkts: 5, bb: 90, rc: 130, best: "2/20", ct: 3 },
];

const SPIN_BASHERS = new Set([
  "Shivam Dube", "Heinrich Klaasen", "Nicholas Pooran", "Glenn Maxwell",
  "Charith Asalanka", "Axar Patel", "Shadab Khan", "Wanindu Hasaranga",
  "Rishabh Pant", "Dhananjaya de Silva", "Ramesh Mendis", "Shimron Hetmyer",
  "Moeen Ali", "Mitchell Santner", "Aiden Markram", "Iftikhar Ahmed",
  "Washington Sundar", "Rachin Ravindra"
]);

const PACE_MASTERS = new Set([
  "Travis Head", "Rohit Sharma", "Phil Salt", "KL Rahul", "Mitchell Marsh",
  "Harry Brook", "Sanju Samson", "Quinton de Kock", "Finn Allen",
  "Josh Inglis", "Marcus Stoinis", "Liam Livingstone", "Fakhar Zaman",
  "Jonny Bairstow", "Glenn Phillips", "Evin Lewis", "Pathum Nissanka",
  "Kusal Mendis", "Will Jacks", "Reeza Hendricks", "Ryan Rickelton"
]);

const DEATH_FINISHERS = new Set([
  "Rinku Singh", "Andre Russell", "Tim David", "Hardik Pandya", "Romario Shepherd",
  "Dasun Shanaka", "David Miller", "Jitesh Sharma", "Sam Curran", "Jamie Smith"
]);

const POWERPLAY_ENFORCERS = new Set([
  "Yashasvi Jaiswal", "Abhishek Sharma", "Travis Head", "Phil Salt", "Finn Allen",
  "Jos Buttler", "Saim Ayub", "Brandon King", "Kusal Perera"
]);

const ALL_PHASE_ELITE = new Set([
  "Suryakumar Yadav", "Jos Buttler"
]);

const ANCHORS = new Set([
  "Virat Kohli", "Babar Azam", "Mohammad Rizwan", "Kane Williamson",
  "Shubman Gill", "Devon Conway", "Shai Hope", "Kamindu Mendis"
]);

function buildPhaseStats(name: string, role: string, runs: number, bf: number, inns: number): PhaseStat[] {
  const isTailender = role === "bowler" && runs < 80;
  let ppShare = 0.32, midShare = 0.48, deathShare = 0.20;
  let ppPaceSr = 1.08, ppSpinSr = 0.96;
  let midPaceSr = 1.04, midSpinSr = 0.98;
  let deathPaceSr = 1.32, deathSpinSr = 1.20;
  let paceVol = 0.60, spinVol = 0.40;

  if (ALL_PHASE_ELITE.has(name)) {
    ppShare = 0.28; midShare = 0.44; deathShare = 0.28;
    ppPaceSr = 1.12; ppSpinSr = 1.02;
    midPaceSr = 1.08; midSpinSr = 1.06;
    deathPaceSr = 1.48; deathSpinSr = 1.35;
    paceVol = 0.58; spinVol = 0.42;
  } else if (SPIN_BASHERS.has(name)) {
    if (name === "Shivam Dube") {
      ppShare = 0.15; midShare = 0.60; deathShare = 0.25;
      ppPaceSr = 0.88; ppSpinSr = 1.08;
      midPaceSr = 0.82; midSpinSr = 1.32; // Elite spin destroyer, struggles vs express pace
      deathPaceSr = 1.25; deathSpinSr = 1.42;
      paceVol = 0.38; spinVol = 0.62;
    } else if (name === "Heinrich Klaasen") {
      ppShare = 0.12; midShare = 0.58; deathShare = 0.30;
      ppPaceSr = 0.95; ppSpinSr = 1.15;
      midPaceSr = 1.02; midSpinSr = 1.36;
      deathPaceSr = 1.45; deathSpinSr = 1.40;
      paceVol = 0.42; spinVol = 0.58;
    } else {
      ppShare = 0.20; midShare = 0.55; deathShare = 0.25;
      ppPaceSr = 0.92; ppSpinSr = 1.10;
      midPaceSr = 0.94; midSpinSr = 1.25;
      deathPaceSr = 1.30; deathSpinSr = 1.32;
      paceVol = 0.45; spinVol = 0.55;
    }
  } else if (PACE_MASTERS.has(name)) {
    ppShare = 0.45; midShare = 0.40; deathShare = 0.15;
    ppPaceSr = 1.22; ppSpinSr = 0.88;
    midPaceSr = 1.18; midSpinSr = 0.85;
    deathPaceSr = 1.35; deathSpinSr = 1.15;
    paceVol = 0.72; spinVol = 0.28;
  } else if (DEATH_FINISHERS.has(name)) {
    ppShare = 0.10; midShare = 0.35; deathShare = 0.55;
    ppPaceSr = 0.90; ppSpinSr = 0.95;
    midPaceSr = 1.05; midSpinSr = 1.15;
    deathPaceSr = 1.55; deathSpinSr = 1.45;
    paceVol = 0.65; spinVol = 0.35;
  } else if (POWERPLAY_ENFORCERS.has(name)) {
    ppShare = 0.55; midShare = 0.35; deathShare = 0.10;
    ppPaceSr = 1.24; ppSpinSr = 1.05;
    midPaceSr = 1.05; midSpinSr = 0.92;
    deathPaceSr = 1.25; deathSpinSr = 1.10;
    paceVol = 0.70; spinVol = 0.30;
  } else if (ANCHORS.has(name)) {
    ppShare = 0.35; midShare = 0.50; deathShare = 0.15;
    ppPaceSr = 1.04; ppSpinSr = 0.96;
    midPaceSr = 1.08; midSpinSr = 0.90;
    deathPaceSr = 1.32; deathSpinSr = 1.18;
    paceVol = 0.58; spinVol = 0.42;
  } else if (isTailender) {
    ppShare = 0.05; midShare = 0.25; deathShare = 0.70;
    ppPaceSr = 0.60; ppSpinSr = 0.60;
    midPaceSr = 0.65; midSpinSr = 0.65;
    deathPaceSr = 0.95; deathSpinSr = 0.85;
    paceVol = 0.75; spinVol = 0.25;
  } else if (role === "all-rounder") {
    ppShare = 0.20; midShare = 0.45; deathShare = 0.35;
    ppPaceSr = 0.98; ppSpinSr = 0.95;
    midPaceSr = 1.02; midSpinSr = 1.08;
    deathPaceSr = 1.35; deathSpinSr = 1.28;
    paceVol = 0.58; spinVol = 0.42;
  } else if (role === "wicketkeeper") {
    ppShare = 0.32; midShare = 0.45; deathShare = 0.23;
    ppPaceSr = 1.06; ppSpinSr = 0.98;
    midPaceSr = 1.05; midSpinSr = 1.02;
    deathPaceSr = 1.38; deathSpinSr = 1.25;
    paceVol = 0.60; spinVol = 0.40;
  }

  const baseSr = bf > 0 ? (runs * 100) / bf : 125.0;
  const configs = [
    { phase: "powerplay", vs: "pace", vol: ppShare * paceVol, srMod: ppPaceSr },
    { phase: "powerplay", vs: "spin", vol: ppShare * spinVol, srMod: ppSpinSr },
    { phase: "middle", vs: "pace", vol: midShare * paceVol, srMod: midPaceSr },
    { phase: "middle", vs: "spin", vol: midShare * spinVol, srMod: midSpinSr },
    { phase: "death", vs: "pace", vol: deathShare * paceVol, srMod: deathPaceSr },
    { phase: "death", vs: "spin", vol: deathShare * spinVol, srMod: deathSpinSr },
  ];

  return configs.map((c) => {
    const pRuns = Math.max(0, Math.round(runs * c.vol));
    const targetSr = Math.max(40.0, Math.round(baseSr * c.srMod * 100) / 100);
    const pBalls = pRuns > 0 ? Math.max(1, Math.round((pRuns * 100) / targetSr)) : (runs === 0 ? 1 : 2);
    const actualSr = pBalls > 0 ? Number(((pRuns * 100) / pBalls).toFixed(2)) : 0.0;
    const vulnMult = (c.vs === "pace" && SPIN_BASHERS.has(name)) || (c.vs === "spin" && PACE_MASTERS.has(name)) ? 1.4 : 0.8;
    const dismissals = Math.max(0, Math.round(inns * c.vol * vulnMult));
    return {
      phase: c.phase,
      vs_type: c.vs,
      runs: pRuns,
      balls: pBalls,
      strike_rate: actualSr,
      dismissals,
    };
  });
}

const teamCounts: Record<string, number> = {};
export const INITIAL_PLAYERS: Player[] = RAW_PLAYERS.map((s) => {
  const team = INITIAL_TEAMS.find((t) => t.short_name === s.team)!;
  teamCounts[s.team] = (teamCounts[s.team] || 0) + 1;
  const id = `player-${s.team.toLowerCase()}-${teamCounts[s.team]}`;
  const battingAvg = s.inns > 0 ? Number((s.runs / Math.max(s.inns - Math.max(Math.floor(s.inns / 6), 1), 1)).toFixed(2)) : 0;
  const strikeRate = s.bf > 0 ? Number(((s.runs * 100) / s.bf).toFixed(2)) : 0;
  const economy = s.bb > 0 ? Number(((s.rc * 6) / s.bb).toFixed(2)) : 0;
  const bowlingAvg = s.wkts > 0 ? Number((s.rc / s.wkts).toFixed(2)) : 0;

  const statsLast3y: PlayerStats = {
    span: "last_3y",
    matches: s.mat,
    innings: s.inns,
    runs: s.runs,
    balls_faced: s.bf,
    high_score: s.hs,
    batting_avg: battingAvg,
    strike_rate: strikeRate,
    fifties: s.f50,
    hundreds: s.f100,
    wickets: s.wkts,
    balls_bowled: s.bb,
    runs_conceded: s.rc,
    economy,
    bowling_avg: bowlingAvg,
    best_bowling: s.best,
    catches: s.ct,
  };

  const careerMult = 1.35;
  const statsCareer: PlayerStats = {
    span: "career",
    matches: Math.round(s.mat * careerMult),
    innings: Math.round(s.inns * careerMult),
    runs: Math.round(s.runs * careerMult),
    balls_faced: Math.round(s.bf * careerMult),
    high_score: s.hs,
    batting_avg: battingAvg,
    strike_rate: strikeRate,
    fifties: Math.round(s.f50 * careerMult),
    hundreds: Math.round(s.f100 * careerMult),
    wickets: Math.round(s.wkts * careerMult),
    balls_bowled: Math.round(s.bb * careerMult),
    runs_conceded: Math.round(s.rc * careerMult),
    economy,
    bowling_avg: bowlingAvg,
    best_bowling: s.best,
    catches: Math.round(s.ct * careerMult),
  };

  return {
    id,
    team_id: team.id,
    full_name: s.name,
    country: team.country,
    role: s.role,
    batting_style: s.bat,
    bowling_style: s.bowl,
    dob: s.dob,
    is_captain: s.capt,
    player_stats: [statsLast3y, statsCareer],
    player_phase_stats: buildPhaseStats(s.name, s.role, s.runs, s.bf, s.inns),
  };
});

export const INITIAL_TOURNAMENTS: Tournament[] = [
  {
    id: "tourn-1",
    name: "T20 International Championship 2026",
    format: "T20I Round Robin",
    start_date: "2026-08-01",
    end_date: "2026-08-30",
    status: "ongoing",
    created_at: new Date(Date.now() - 20 * 86400000).toISOString(),
    tournament_teams: [
      { id: "tt-1", tournament_id: "tourn-1", team_id: "team-ind", played: 4, won: 4, lost: 0, points: 8, nrr: 1.42, teams: INITIAL_TEAMS.find((t) => t.id === "team-ind") },
      { id: "tt-2", tournament_id: "tourn-1", team_id: "team-aus", played: 4, won: 3, lost: 1, points: 6, nrr: 0.86, teams: INITIAL_TEAMS.find((t) => t.id === "team-aus") },
      { id: "tt-3", tournament_id: "tourn-1", team_id: "team-eng", played: 4, won: 2, lost: 2, points: 4, nrr: 0.15, teams: INITIAL_TEAMS.find((t) => t.id === "team-eng") },
      { id: "tt-4", tournament_id: "tourn-1", team_id: "team-sa", played: 4, won: 2, lost: 2, points: 4, nrr: 0.08, teams: INITIAL_TEAMS.find((t) => t.id === "team-sa") },
      { id: "tt-5", tournament_id: "tourn-1", team_id: "team-wi", played: 4, won: 2, lost: 2, points: 4, nrr: -0.05, teams: INITIAL_TEAMS.find((t) => t.id === "team-wi") },
      { id: "tt-6", tournament_id: "tourn-1", team_id: "team-nz", played: 4, won: 1, lost: 3, points: 2, nrr: -0.92, teams: INITIAL_TEAMS.find((t) => t.id === "team-nz") },
      { id: "tt-7", tournament_id: "tourn-1", team_id: "team-pak", played: 4, won: 1, lost: 3, points: 2, nrr: -1.21, teams: INITIAL_TEAMS.find((t) => t.id === "team-pak") },
      { id: "tt-8", tournament_id: "tourn-1", team_id: "team-sl", played: 4, won: 0, lost: 4, points: 0, nrr: -1.51, teams: INITIAL_TEAMS.find((t) => t.id === "team-sl") },
    ],
  },
  {
    id: "tourn-2",
    name: "Trans-Tasman T20 Cup",
    format: "T20 3-Match Series",
    start_date: "2026-09-10",
    end_date: "2026-09-18",
    status: "upcoming",
    created_at: new Date(Date.now() - 5 * 86400000).toISOString(),
    tournament_teams: [
      { id: "tt-9", tournament_id: "tourn-2", team_id: "team-aus", played: 0, won: 0, lost: 0, points: 0, nrr: 0, teams: INITIAL_TEAMS.find((t) => t.id === "team-aus") },
      { id: "tt-10", tournament_id: "tourn-2", team_id: "team-nz", played: 0, won: 0, lost: 0, points: 0, nrr: 0, teams: INITIAL_TEAMS.find((t) => t.id === "team-nz") },
    ],
  },
];

export const INITIAL_MATCHES: Match[] = [
  {
    id: "match-1",
    tournament_id: "tourn-1",
    tournament: { id: "tourn-1", name: "T20 International Championship 2026" },
    home_team_id: "team-ind",
    away_team_id: "team-aus",
    home: INITIAL_TEAMS.find((t) => t.id === "team-ind"),
    away: INITIAL_TEAMS.find((t) => t.id === "team-aus"),
    venue_id: "ven-2",
    venue: INITIAL_VENUES[1],
    scheduled_at: new Date(Date.now() + 2 * 3600000).toISOString(),
    status: "live",
    overs: 20,
    toss_winner_id: "team-ind",
    toss_decision: "bat",
    result_text: "India batting (1st innings)",
    created_at: new Date().toISOString(),
    innings: [
      {
        id: "inn-1",
        match_id: "match-1",
        number: 1,
        batting_team_id: "team-ind",
        bowling_team_id: "team-aus",
        runs: 168,
        wickets: 3,
        balls: 98,
        extras: 6,
        is_complete: false,
      },
      {
        id: "inn-2",
        match_id: "match-1",
        number: 2,
        batting_team_id: "team-aus",
        bowling_team_id: "team-ind",
        runs: 0,
        wickets: 0,
        balls: 0,
        extras: 0,
        is_complete: false,
      },
    ],
    balls: [
      { id: "b-1", innings_id: "inn-1", over_number: 15, ball_number: 6, batter_id: "player-ind-1", batter_name: "Suryakumar Yadav", bowler_id: "player-aus-9", bowler_name: "Pat Cummins", runs_off_bat: 6, extra_runs: 0, extra_type: null, is_wicket: false, wicket_type: null, commentary: "15.6 Pat Cummins to Suryakumar Yadav, SIX! Whipped over fine leg with supreme timing, clears the ropes with ease!", created_at: new Date(Date.now() - 30000).toISOString() },
      { id: "b-2", innings_id: "inn-1", over_number: 16, ball_number: 1, batter_id: "player-ind-2", batter_name: "Hardik Pandya", bowler_id: "player-aus-11", bowler_name: "Adam Zampa", runs_off_bat: 1, extra_runs: 0, extra_type: null, is_wicket: false, wicket_type: null, commentary: "16.1 Adam Zampa to Hardik Pandya, 1 run, pushed down to long-on for an easy single.", created_at: new Date(Date.now() - 20000).toISOString() },
      { id: "b-3", innings_id: "inn-1", over_number: 16, ball_number: 2, batter_id: "player-ind-1", batter_name: "Suryakumar Yadav", bowler_id: "player-aus-11", bowler_name: "Adam Zampa", runs_off_bat: 4, extra_runs: 0, extra_type: null, is_wicket: false, wicket_type: null, commentary: "16.2 Adam Zampa to Suryakumar Yadav, FOUR! Sweeps hard through square leg, beats the diving fielder in the deep!", created_at: new Date(Date.now() - 10000).toISOString() },
    ],
  },
  {
    id: "match-2",
    tournament_id: "tourn-1",
    tournament: { id: "tourn-1", name: "T20 International Championship 2026" },
    home_team_id: "team-eng",
    away_team_id: "team-pak",
    home: INITIAL_TEAMS.find((t) => t.id === "team-eng"),
    away: INITIAL_TEAMS.find((t) => t.id === "team-pak"),
    venue_id: "ven-6",
    venue: INITIAL_VENUES[5],
    scheduled_at: new Date(Date.now() + 24 * 3600000).toISOString(),
    status: "scheduled",
    overs: 20,
    created_at: new Date().toISOString(),
    innings: [],
    balls: [],
  },
  {
    id: "match-3",
    tournament_id: "tourn-1",
    tournament: { id: "tourn-1", name: "T20 International Championship 2026" },
    home_team_id: "team-ind",
    away_team_id: "team-eng",
    home: INITIAL_TEAMS.find((t) => t.id === "team-ind"),
    away: INITIAL_TEAMS.find((t) => t.id === "team-eng"),
    venue_id: "ven-1",
    venue: INITIAL_VENUES[0],
    scheduled_at: new Date(Date.now() - 48 * 3600000).toISOString(),
    status: "completed",
    overs: 20,
    toss_winner_id: "team-ind",
    toss_decision: "bat",
    winner_team_id: "team-ind",
    result_text: "India won by 28 runs",
    created_at: new Date(Date.now() - 50 * 3600000).toISOString(),
    innings: [
      { id: "inn-3", match_id: "match-3", number: 1, batting_team_id: "team-ind", bowling_team_id: "team-eng", runs: 194, wickets: 5, balls: 120, extras: 8, is_complete: true },
      { id: "inn-4", match_id: "match-3", number: 2, batting_team_id: "team-eng", bowling_team_id: "team-ind", runs: 166, wickets: 9, balls: 120, extras: 5, is_complete: true },
    ],
  },
  {
    id: "match-4",
    tournament_id: "tourn-1",
    tournament: { id: "tourn-1", name: "T20 International Championship 2026" },
    home_team_id: "team-sa",
    away_team_id: "team-wi",
    home: INITIAL_TEAMS.find((t) => t.id === "team-sa"),
    away: INITIAL_TEAMS.find((t) => t.id === "team-wi"),
    venue_id: "ven-4",
    venue: INITIAL_VENUES[3],
    scheduled_at: new Date(Date.now() + 48 * 3600000).toISOString(),
    status: "scheduled",
    overs: 20,
    created_at: new Date().toISOString(),
    innings: [],
    balls: [],
  },
  {
    id: "match-5",
    tournament_id: "tourn-1",
    tournament: { id: "tourn-1", name: "T20 International Championship 2026" },
    home_team_id: "team-sl",
    away_team_id: "team-ind",
    home: INITIAL_TEAMS.find((t) => t.id === "team-sl"),
    away: INITIAL_TEAMS.find((t) => t.id === "team-ind"),
    venue_id: "ven-3",
    venue: INITIAL_VENUES[2],
    scheduled_at: new Date(Date.now() + 72 * 3600000).toISOString(),
    status: "scheduled",
    overs: 20,
    created_at: new Date().toISOString(),
    innings: [],
    balls: [],
  },
];

export const INITIAL_AUCTIONS: Auction[] = [
  {
    id: "auc-1",
    name: "Premier T20 Mega Auction 2026",
    budget: 100,
    currency: "Cr",
    status: "live",
    created_at: new Date().toISOString(),
    auction_players: [
      { id: "ap-1", auction_id: "auc-1", player_id: INITIAL_PLAYERS[0].id, base_price: 2, predicted_value: 16.5, valuation_factors: {}, sold_price: 18.0, is_bought: true, players: INITIAL_PLAYERS[0] },
      { id: "ap-2", auction_id: "auc-1", player_id: INITIAL_PLAYERS[1].id, base_price: 2, predicted_value: 15.0, valuation_factors: {}, sold_price: 15.5, is_bought: true, players: INITIAL_PLAYERS[1] },
      { id: "ap-3", auction_id: "auc-1", player_id: INITIAL_PLAYERS[2].id, base_price: 2, predicted_value: 17.2, valuation_factors: {}, sold_price: 17.5, is_bought: true, players: INITIAL_PLAYERS[2] },
      { id: "ap-4", auction_id: "auc-1", player_id: INITIAL_PLAYERS[14].id, base_price: 2, predicted_value: 14.8, valuation_factors: {}, sold_price: null, is_bought: false, players: INITIAL_PLAYERS[14] },
      { id: "ap-5", auction_id: "auc-1", player_id: INITIAL_PLAYERS[26].id, base_price: 2, predicted_value: 14.0, valuation_factors: {}, sold_price: null, is_bought: false, players: INITIAL_PLAYERS[26] },
    ],
  },
];
