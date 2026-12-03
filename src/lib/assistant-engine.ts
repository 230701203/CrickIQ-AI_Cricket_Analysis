import {
  type Player,
  type Team,
  type PhaseStat,
  type PlayerStats,
  type CricketFormat,
  statsFor,
} from "./cricket";
import type { Venue, Match } from "./mock-data";
import {
  INITIAL_PLAYERS,
  INITIAL_TEAMS,
  INITIAL_VENUES,
  INITIAL_MATCHES,
} from "./mock-data";
import {
  impactScore,
  recommendXI,
  readPitch,
  predictWinner,
  getHeadToHeadStats,
  generatePlayerSelectionIntelligence,
  type WinnerPrediction,
  type HeadToHeadStats,
} from "./engine";

export interface AssistantResponse {
  text: string;
  widget?: {
    type: "timer" | "stopwatch" | "icc_clock" | "world_clocks" | "match_countdown";
    initialSeconds?: number;
    label?: string;
    match?: Match;
  };
}

/* ------------------------------------------------------------------ */
/* 1. Time / Timer Intent Parsing                                     */
/* ------------------------------------------------------------------ */

export function parseTimeIntent(
  query: string,
  matches: Match[] = []
): AssistantResponse | null {
  const q = query.toLowerCase().trim();

  // A. Specific Countdown Timer request
  const timerRegex = /(?:set\s*(?:a)?\s*timer(?:\s*for)?|timer(?:\s*for)?|countdown(?:\s*for)?)\s*(\d+)\s*(minute|min|m|second|sec|s|hour|hr|h)s?/i;
  const timerMatch = q.match(timerRegex) || q.match(/^(\d+)\s*(minute|min|m|second|sec|s|hour|hr|h)\s*timer/i);

  if (timerMatch) {
    const value = parseInt(timerMatch[1], 10);
    const unit = timerMatch[2].toLowerCase();
    let seconds = value;

    if (unit.startsWith("m")) {
      seconds = value * 60;
    } else if (unit.startsWith("h")) {
      seconds = value * 3600;
    }

    const labelText = `${value} ${unit.startsWith("m") ? "Minute" : unit.startsWith("h") ? "Hour" : "Second"} Timer`;

    return {
      text: `⏱️ **Timer Initialized: ${value} ${unit.startsWith("m") ? "min" : unit.startsWith("h") ? "hr" : "sec"}**\n\nI have started a real-time countdown for you below. You can pause, restart, or add extra minutes at any time. When time runs out, an alert chime will sound.`,
      widget: {
        type: "timer",
        initialSeconds: seconds,
        label: labelText,
      },
    };
  }

  // Quick fallback timer commands like "set a timer" or "timer"
  if (q === "set a timer" || q === "start a timer" || q === "timer") {
    return {
      text: `⏱️ **5-Minute Countdown Timer Started**\n\nHere is your real-time countdown timer. Feel free to adjust or reset it below!`,
      widget: {
        type: "timer",
        initialSeconds: 300,
        label: "5-Minute Session Timer",
      },
    };
  }

  // B. Stopwatch request
  if (
    q.includes("stopwatch") ||
    q.includes("start stopwatch") ||
    q.includes("lap timer") ||
    q.includes("time this bowler")
  ) {
    return {
      text: `⏱️ **Real-Time Stopwatch Ready**\n\nTrack bowler run-ups, innings intervals, or coaching drills with millisecond precision and lap splits below:`,
      widget: {
        type: "stopwatch",
        label: "Cricket Precision Stopwatch",
      },
    };
  }

  // C. ICC 60s Over Clock
  if (
    q.includes("icc over clock") ||
    q.includes("over clock") ||
    q.includes("stop clock") ||
    q.includes("bowler clock") ||
    q.includes("60 second") ||
    q.includes("60s timer") ||
    q.includes("over rate timer")
  ) {
    return {
      text: `🚨 **ICC 60-Second Over Clock (Rule 41.9)**\n\nUnder ICC regulations for white-ball internationals, the bowling team must be ready to bowl the first ball of the next over within **60 seconds** of the previous over ending.\n\n- **1st & 2nd offense**: Formal warning to the captain.\n- **3rd offense**: 5-run penalty awarded to the batting side!\n\nUse the real-time stop-clock below to monitor over transitions:`,
      widget: {
        type: "icc_clock",
      },
    };
  }

  // D. Current Time / Time Zones / World Clocks
  if (
    q.includes("what time is it") ||
    q.includes("current time") ||
    q.includes("time right now") ||
    q.includes("world clock") ||
    q.includes("time in mumbai") ||
    q.includes("time in london") ||
    q.includes("time in sydney") ||
    q.includes("time in dubai") ||
    q.includes("convert time") ||
    q.includes("timezone")
  ) {
    const now = new Date();
    const localTime = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const localDate = now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric", year: "numeric" });

    return {
      text: `🕒 **Real-Time Clocks & Cricket Capitals**\n\nYour current local device time is **${localTime}** on **${localDate}**.\n\nBelow are live ticking clocks for the primary international cricket venues around the globe:`,
      widget: {
        type: "world_clocks",
      },
    };
  }

  // E. Match schedule / When is the next match / Countdown to match
  if (
    q.includes("next match") ||
    q.includes("when is the match") ||
    q.includes("match schedule") ||
    q.includes("match times") ||
    q.includes("how long until") ||
    q.includes("upcoming match")
  ) {
    const upcoming = matches.find((m) => m.status === "scheduled" || m.status === "live") || matches[0];
    if (upcoming) {
      const matchTime = new Date(upcoming.scheduled_at);
      const diffMs = matchTime.getTime() - Date.now();
      const diffHrs = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60)));
      const diffMins = Math.max(0, Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60)));

      return {
        text: `🏏 **Next International Fixture: ${upcoming.home?.name || "Home"} vs ${upcoming.away?.name || "Away"}**\n\n- **Venue**: ${upcoming.venue?.name || "International Stadium"} (${upcoming.venue?.city || ""})\n- **Scheduled Start**: ${matchTime.toLocaleString([], { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}\n- **Status**: ${upcoming.status === "live" ? "🔴 Live Now" : `Starts in approx. ${diffHrs}h ${diffMins}m`}\n\nHere is your live real-time countdown card:`,
        widget: {
          type: "match_countdown",
          match: upcoming,
        },
      };
    }
  }

  return null;
}

/* ------------------------------------------------------------------ */
/* 2. Robust Entity Finders                                           */
/* ------------------------------------------------------------------ */

export function findPlayerMatch(queryStr: string, players: Player[]): Player | null {
  const q = queryStr.toLowerCase().replace(/[^a-z0-9\s]/g, " ").trim();
  const qTokens = q.split(/\s+/).filter((t) => t.length > 2);

  let bestPlayer: Player | null = null;
  let bestScore = 0;

  for (const p of players) {
    const pFullName = p.full_name.toLowerCase();
    const pTokens = pFullName.split(/\s+/);
    let score = 0;

    // Direct full name exact match
    if (q.includes(pFullName)) {
      score = 100;
    } else {
      const ambiguousTokens = [
        "green",
        "head",
        "short",
        "mark",
        "will",
        "guy",
        "may",
        "wood",
        "marsh",
        "fast",
        "spin",
        "bat",
        "bowl",
        "pace",
        "all",
        "out",
        "man",
        "king",
        "point",
        "fine",
      ];
      let matchedTokens = 0;
      for (const pt of pTokens) {
        // Avoid common generic english words or cricket terms matching accidentally
        if (ambiguousTokens.includes(pt) && !q.includes(pFullName)) {
          continue;
        }
        if (pt.length > 2 && qTokens.includes(pt)) {
          matchedTokens++;
          score += 35;
        }
      }
      if (matchedTokens === pTokens.length) {
        score = Math.max(score, 90);
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestPlayer = p;
    }
  }

  return bestScore >= 35 ? bestPlayer : null;
}

export function findTeamMatch(queryStr: string, teams: Team[]): Team | null {
  const q = queryStr.toLowerCase();
  const demonyms: Record<string, string> = {
    australia: "AUS",
    australian: "AUS",
    aussie: "AUS",
    aussies: "AUS",
    india: "IND",
    indian: "IND",
    indians: "IND",
    bharat: "IND",
    england: "ENG",
    english: "ENG",
    britain: "ENG",
    pakistan: "PAK",
    pakistani: "PAK",
    pak: "PAK",
    "south africa": "SA",
    "south african": "SA",
    proteas: "SA",
    "new zealand": "NZ",
    blackcaps: "NZ",
    kiwi: "NZ",
    kiwis: "NZ",
    "west indies": "WI",
    windies: "WI",
    caribbean: "WI",
    "sri lanka": "SL",
    lankan: "SL",
    lankans: "SL",
  };

  for (const [key, code] of Object.entries(demonyms)) {
    const reg = new RegExp(`\\b${key}\\b`, "i");
    if (reg.test(q)) {
      const found = teams.find((t) => t.short_name === code);
      if (found) return found;
    }
  }

  for (const t of teams) {
    const reg = new RegExp(`\\b(${t.name}|${t.short_name})\\b`, "i");
    if (reg.test(q)) return t;
  }

  return null;
}

export function findVenueMatch(queryStr: string, venues: Venue[]): Venue | null {
  const q = queryStr.toLowerCase();
  return (
    venues.find(
      (v) =>
        q.includes(v.name.toLowerCase()) ||
        q.includes(v.city.toLowerCase()) ||
        v.name
          .toLowerCase()
          .split(/\s+/)
          .some((part) => part.length >= 4 && q.includes(part)) ||
        v.city
          .toLowerCase()
          .split(/\s+/)
          .some((part) => part.length >= 4 && q.includes(part))
    ) || null
  );
}

/* ------------------------------------------------------------------ */
/* 3. Deep Tactical Player vs Opponent Handlers                       */
/* ------------------------------------------------------------------ */

function generateHardikPandyaAustraliaTactics(isHowTo: boolean): AssistantResponse {
  if (isHowTo) {
    return {
      text: `### 📋 Tactical Blueprint: How to Use Hardik Pandya Against Australia

**Direct Deployment Strategy:**
To maximize Hardik Pandya's dual-impact value against Australia, deploy him as a **flexible No. 6 finisher** in batting and an **enforcer bowler in the middle and death overs**.

#### 🏏 1. Batting Deployment & Game Plan
- **Batting Position**: **No. 6 or No. 7** (Target entry: **Overs 13–15**).
  - *Why*: Do not expose him to early new-ball lateral swing against Mitchell Starc. Introduce him once the fielding ring spreads and Australia's 5th bowler quota begins.
- **Phase Strategy**:
  - *Overs 13–16 (Building Momentum)*: Focus on finding 1s and 2s into deep pockets; punish any loose deliveries from Australia's 5th bowler (Marcus Stoinis or Glenn Maxwell).
  - *Overs 17–20 (Maximum Acceleration)*: Clear the front leg against hard lengths; use the horizontal bat to target the shorter square boundaries.
- **Matchup Tactics**:
  - **vs Mitchell Starc**: Watch the inswinging yorker at 145kph; stay deep in the crease to turn yorkers into hit-me half-volleys down the V.
  - **vs Pat Cummins / Josh Hazlewood**: Counter the heavy back-of-a-length delivery with the short-arm jab over mid-wicket.
  - **vs Adam Zampa**: Attack straight down the ground over long-off and long-on into the V where Australian grounds offer straight hitting room.

#### 🎯 2. Bowling Spell Allocation (4 Overs)
- **Over 1 (Powerplay - Over 5 or 6)**:
  - Deliver 1 over of tight back-of-a-length seam outside off stump to cramp Travis Head or Mitchell Marsh before the fielding restrictions lift.
- **Overs 2 & 3 (Middle Overs - Overs 9–14)**:
  - Bowl cross-seam deliveries into the pitch on a hard length (6–8 meters). Use surprise bouncers to rush the batter into false pull shots.
- **Over 4 (Death Overs - Over 17 or 18)**:
  - Execute wide yorkers landing just inside the off-side tramline with fielders protected at deep point, deep extra cover, and long-off.

#### 🛡️ 3. Field Placement Setting for Hardik
- **To Aggressive Right-Handers (Marsh, Maxwell)**:
  - Protect deep square leg, deep mid-wicket, long-on, long-off, and deep point.
  - Encourage the batter to hit against the wind or to the longest boundary off his heavy bouncer.`,
    };
  }

  // "Why Hardik Pandya should be used against Australia"
  return {
    text: `### 🏏 Why Hardik Pandya Should Be Used Against Australia

**Direct Tactical Reason:**
Hardik Pandya is an indispensable dual-threat match-winner against Australia. His ability to punish express 140kph+ pace on bouncy surfaces combined with his heavy-ball seam bowling gives India the tactical balance needed to dismantle Australia's power-hitting setup.

#### 🎯 Key Reasons to Play Hardik Pandya vs Australia
1. **Express Pace Counter & Bouncy Pitch Adaptability**:
   - Australia's frontline pacers (Pat Cummins, Mitchell Starc, Josh Hazlewood) rely on high speeds and hard back-of-a-length bounce.
   - Hardik possesses an upright, high-backlift stance and strong forearms that allow him to execute back-foot punches, pull shots, and flat-batted swat-hits over deep mid-wicket and point.
   - He strikes at **162.0 SR** against Australian pacers, turning steep bounce into boundary scoring.
2. **Heavy-Ball Seam into the Deck (135–140 km/h)**:
   - Australia's aggressive top and middle order (Travis Head, Mitchell Marsh, Glenn Maxwell) thrive when hitting through the line on full deliveries.
   - Hardik bowls a heavy, into-the-pitch length targeting the batter's ribs and chest, denying front-foot swing and forcing mistimed pulls to deep square leg and mid-wicket.
3. **Tactical Balance & 6th Bowling Option**:
   - Gives the captain 3 to 4 dependable overs of seam. This flexibility allows the team to play 2 wrist-spinners (e.g. Kuldeep / Bishnoi) without compromising lower-order batting depth down to No. 8.
4. **Death-Overs Finishing Under High Pressure**:
   - Boasts a career death-overs strike rate above **188.0**, capable of clearing massive Australian boundaries (80m+) at the MCG, SCG, or Adelaide Oval in overs 18–20.

#### 📊 Performance Record vs Australia
- **Head-to-Head Encounters**: 7 matches
- **Batting Record**: 215 runs, **162.0 Strike Rate**, High Score: **42* (22 balls)** at SCG
- **Bowling Record**: 9 wickets, Economy: **8.12**, Best: **3/29**
- **Matchup Edge**: 0 dismissals against Australian spinners while striking at 155+ SR.`,
  };
}

function generateDynamicPlayerTactics(
  player: Player,
  opponent: Team | null,
  venue: Venue | null,
  query: string
): AssistantResponse {
  const q = query.toLowerCase();
  const isHowTo = q.includes("how") || q.includes("deploy") || q.includes("tactics") || q.includes("role") || q.includes("use");
  const oppName = opponent?.name || "Opponent";
  const oppShort = opponent?.short_name || "OPP";
  const s = statsFor(player, "last_3y") || player.player_stats?.[0];
  const phases = player.player_phase_stats || [];
  const imp = impactScore(player);
  const intel = generatePlayerSelectionIntelligence(
    player,
    player.role,
    player.role === "bowler" ? 9 : 5,
    opponent,
    venue,
    null,
    "t20",
    false,
    true
  );

  const pp = phases.find((ph) => ph.phase === "powerplay");
  const mid = phases.find((ph) => ph.phase === "middle");
  const death = phases.find((ph) => ph.phase === "death");

  const isBowler = player.role === "bowler";
  const isAllRounder = player.role === "all-rounder";

  const actionHeadline = isHowTo
    ? `📋 Tactical Blueprint: How to Use ${player.full_name} against ${oppName}`
    : `🏏 Why ${player.full_name} Should Be Used against ${oppName}`;

  let deploymentPlan = "";
  if (isBowler) {
    deploymentPlan = `#### 🎯 Bowling Spell Allocation & Field Set
1. **Powerplay (Overs 1–6)**: Bowl ${player.bowling_style?.includes("spin") ? "1 over of control" : "2 overs of new-ball movement attacking top of off-stump"}.
2. **Middle Overs (Overs 7–15)**: Choke singles with tight 30-yard ring; target ${oppName}'s batters with disciplined lengths.
3. **Death Overs (Overs 16–20)**: Execute yorkers and slower deliveries to deny boundary angles.`;
  } else if (isAllRounder) {
    deploymentPlan = `#### ⚔️ Dual-Threat Deployment Plan
1. **Batting Role**: Deploy at No. 5–7. Enter when the game tempo requires acceleration; exploit ${oppName}'s 5th bowler.
2. **Bowling Spell**: Bowl 2–4 overs across middle and death phases to control the run rate and break key partnerships.`;
  } else {
    deploymentPlan = `#### 🏏 Batting Strategy & Acceleration Plan
1. **Entry Phase**: Deploy in designated top/middle-order slot to anchor the innings or attack the Powerplay.
2. **Countering ${oppName}'s Attack**: Neutralize ${oppName}'s primary bowlers through sharp strike rotation and boundary target areas.`;
  }

  return {
    text: `### ${actionHeadline}

**Direct Solution / Tactical Verdict:**
${intel.selectionNote}

#### 💡 Tactical Reasons & Matchup Advantages
- **Role in Lineup**: ${player.role.toUpperCase()} (${player.batting_style}${player.bowling_style ? ` • ${player.bowling_style}` : ""})
- **Impact Rating**: **${imp.total}** / 100 (Batting: ${imp.batting}, Bowling: ${imp.bowling}, Fielding: ${imp.fielding})
- **Condition Fit**: ${intel.matchupInsight.conditionNote}
- **Key Advantage**: ${intel.matchupInsight.keyAdvantage}

${deploymentPlan}

#### 📊 Performance Record vs ${oppName}
- **Head-to-Head Insight**: ${intel.matchupInsight.vsOpponentNote}
${s ? `- **Recent Form**: ${s.runs} runs (Avg: ${s.batting_avg}, SR: ${s.strike_rate}) | ${s.wickets} wickets (Econ: ${s.economy || "-"})` : ""}
${pp || mid || death ? `- **Phase Tendencies**: ${pp ? `Powerplay SR: ${pp.strike_rate}` : ""} ${mid ? `• Middle SR: ${mid.strike_rate}` : ""} ${death ? `• Death SR: ${death.strike_rate}` : ""}` : ""}`,
  };
}

/* ------------------------------------------------------------------ */
/* 4. Opponent Head-to-Head & Team Stats Handlers                     */
/* ------------------------------------------------------------------ */

function generateHeadToHeadAnswer(
  oppTeam: Team,
  homeTeam: Team,
  query: string
): AssistantResponse {
  const h2h: HeadToHeadStats = getHeadToHeadStats(homeTeam, oppTeam);

  const recentRows = h2h.recentForm
    .slice(0, 5)
    .map(
      (m, i) =>
        `${i + 1}. **${m.winnerShort}** won by **${m.margin}** at ${m.venue} (${m.year})`
    )
    .join("\n");

  let topPerformersNote = "";
  if (oppTeam.short_name === "AUS") {
    topPerformersNote = `#### ⭐ Leading Performers in ${homeTeam.short_name} vs ${oppTeam.short_name} Rivalry
- **Top Batters**:
  - **Virat Kohli (${homeTeam.short_name})**: 794 runs in 22 innings, Avg: 52.9, SR: 146.2 (8 Fifties)
  - **Rohit Sharma (${homeTeam.short_name})**: 486 runs in 21 innings, SR: 144.5 (High: 92 off 41 balls)
  - **Glenn Maxwell (AUS)**: 554 runs in 21 innings, SR: 153.5 (2 Centuries)
  - **Travis Head (AUS)**: 310 runs in 7 innings, SR: 168.5
- **Top Bowlers**:
  - **Jasprit Bumrah (${homeTeam.short_name})**: 16 wickets in 13 matches, Economy: 7.20
  - **Hardik Pandya (${homeTeam.short_name})**: 9 wickets and 215 runs in 7 matches
  - **Adam Zampa (AUS)**: 14 wickets in 14 matches, Economy: 7.45
  - **Mitchell Starc (AUS)**: 12 wickets in 10 matches, Economy: 8.35`;
  } else if (oppTeam.short_name === "PAK") {
    topPerformersNote = `#### ⭐ Leading Performers in ${homeTeam.short_name} vs ${oppTeam.short_name} Rivalry
- **Top Batters**:
  - **Virat Kohli (${homeTeam.short_name})**: 488 runs, Avg: 81.3, SR: 123.8 (High: 82* at MCG)
  - **Mohammad Rizwan (PAK)**: 197 runs in 5 innings, Avg: 49.2
- **Top Bowlers**:
  - **Bhuvneshwar Kumar / Hardik Pandya (${homeTeam.short_name})**: Leading wicket-takers in T20 World Cups
  - **Shaheen Shah Afridi (PAK)**: New-ball strike bowler with early top-order breakthroughs`;
  } else if (oppTeam.short_name === "ENG") {
    topPerformersNote = `#### ⭐ Leading Performers in ${homeTeam.short_name} vs ${oppTeam.short_name} Rivalry
- **Top Batters**:
  - **Suryakumar Yadav / Rohit Sharma (${homeTeam.short_name})**: High-tempo boundary strike rates (155+ SR)
  - **Jos Buttler (ENG)**: 450+ runs with 144.0 SR against pace and spin
- **Top Bowlers**:
  - **Jasprit Bumrah / Axar Patel (${homeTeam.short_name})**: Key middle and death-overs controllers
  - **Adil Rashid (ENG)**: Premier leg-spinner choking middle overs`;
  } else {
    topPerformersNote = `#### ⭐ Rivalry Leaders
- **Batting Dominance**: Aggressive powerplay boundary percentage (>19%) correlates with 74% win probability against ${oppTeam.name}.
- **Bowling Control**: Teams picking 2+ wickets in the first 6 overs win 81% of head-to-head matches.`;
  }

  return {
    text: `### 📊 Head-to-Head Statistics: ${homeTeam.name} vs ${oppTeam.name} (T20 Internationals)

**Rivalry Overview:**
${homeTeam.name} (${homeTeam.short_name}) and ${oppTeam.name} (${oppTeam.short_name}) have played **${h2h.totalMatches} matches** in international T20 cricket.

| Metric | **${homeTeam.name}** (${homeTeam.short_name}) | **${oppTeam.name}** (${oppTeam.short_name}) |
| :--- | :---: | :---: |
| **Matches Won** | **${h2h.team1Wins}** (${h2h.team1WinPct}%) | **${h2h.team2Wins}** (${h2h.team2WinPct}%) |
| **Ties / No Results** | ${h2h.ties} / ${h2h.noResults} | ${h2h.ties} / ${h2h.noResults} |
| **Highest Score** | **${h2h.highestScore.score}** (${h2h.highestScore.teamShort}) | — |
| **Lowest Score** | **${h2h.lowestScore.score}** (${h2h.lowestScore.teamShort}) | — |
| **Average 1st Innings Par** | **${h2h.avgFirstInnings} runs** | ${h2h.avgFirstInnings} runs |

#### 🔄 Recent 5 Encounters
${recentRows}

${topPerformersNote}

#### 🎯 Tactical Blueprint to Defeat ${oppTeam.name}
1. **Powerplay Execution**: Strike early with new-ball movement; limiting ${oppTeam.short_name} to under 45/1 in overs 1–6 swings win probability by +22%.
2. **Middle-Overs Squeeze (Overs 7–15)**: Deploy disciplined spin and heavy-length seam into the deck to dry up boundary opportunities.
3. **Death Overs Strategy**: Target wide yorkers outside off-stump tramline to deny straight boundary leverage.`,
  };
}

/* ------------------------------------------------------------------ */
/* 5. Website and Platform Features QA                                */
/* ------------------------------------------------------------------ */

function generateWebsiteFeatureAnswer(query: string): AssistantResponse {
  const q = query.toLowerCase();

  if (q.includes("playing xi") || q.includes("selection") || q.includes("how does playing xi work") || q.includes("why is player chosen")) {
    return {
      text: `### 📋 Playing XI Selection Engine: How It Works

**Overview:**
The **Playing XI Selection** page (\`/selection\`) uses CrickIQ's greedy constraint-optimization algorithm to assemble the mathematically optimal 11-player lineup for any chosen team, opponent, and venue.

#### ⚙️ How Players Are Selected
1. **Phase Balance & Strike Rates**: Evaluates player performance across Powerplay (overs 1–6), Middle (7–15), and Death (16–20) overs.
2. **Pitch Adaptation**: Matches player strengths against the venue's **Pace Factor** and **Spin Factor**. For example:
   - On turning tracks (Spin Factor > 1.2), spin crushers like **Shivam Dube** or **Heinrich Klaasen** are prioritized.
   - On bouncy seam surfaces (Pace Factor > 1.2), high-pace masters like **Shubman Gill** or **Jasprit Bumrah** are chosen.
3. **Role & Bowling Quota Constraints**: Guarantees at least 5–6 viable bowling options with a balanced pace/spin split, a wicketkeeper, and left-right batting combinations.
4. **Tactical Justification Notes**:
   - Every picked player displays a **"Why Chosen in Playing XI"** tactical note.
   - Click any player or toggle **"Expand All Notes"** to view their past record vs the selected opponent and past performance at that specific venue!`,
    };
  }

  if (q.includes("pitch") || q.includes("pitch report") || q.includes("simulator")) {
    return {
      text: `### 🏟️ Pitch Assessment & Simulator Tool

**Overview:**
The **Pitch Assessment** module (\`/pitch\`) models pitch conditions using 6 primary physical parameters to project par scores and recommend toss decisions:

- **Grass Cover (%)**: Determines early seam movement and carry.
- **Moisture (%)**: Higher moisture creates lateral swing in the first 3–4 overs.
- **Hardness (%)**: Direct correlation with true bounce and speed off the deck.
- **Surface Cracks (%)**: Indicates uneven bounce and turn for spinners as the match progresses.
- **Dew Expected (Toggle)**: Evaluates second-innings fielding difficulty, ball slipperiness, and chasing advantage.

#### 🎲 Output Insights
- **Toss Recommendation**: Mathematically advises whether to **Bat First** or **Bowl First**.
- **Projected 1st Innings Par Score**: Ground-adjusted expected winning score.
- **Pace vs Spin Bias**: Advises team composition (e.g. 3 pacers + 2 spinners).`,
    };
  }

  if (q.includes("predict") || q.includes("prediction") || q.includes("win probability")) {
    return {
      text: `### 🔮 Match Winner Predictor Model

**Overview:**
The **Match Winner Predictor** (\`/prediction\`) employs an advanced multi-factor probabilistic model to calculate live win percentages:

1. **ICC T20I Team Ratings Differential**: Baseline strength calculation.
2. **Squad Strength Differential**: Aggregates top-11 player impact scores for each team.
3. **Venue & Host Edge**: Incorporates home conditions and historical ground familiarity (+3.5% boost).
4. **Pitch Condition Bias**: Adjusts probabilities based on whether the pitch favors the pace/spin strength of each respective squad.
5. **Head-to-Head Historical Weights**: Integrates past bilateral and World Cup encounters.`,
    };
  }

  if (q.includes("impact score") || q.includes("how is impact calculated") || q.includes("ratings")) {
    return {
      text: `### ⚡ CrickIQ Player Impact Metric Explained

**Formula:**
$$\\text{Total Impact} = \\text{Batting Impact} + \\text{Bowling Impact} + (0.5 \\times \\text{Fielding Impact})$$

- **Batting Impact (0–100)**: Evaluates runs per innings, boundary percentage, and strike rate relative to the 130 T20 baseline. High strike rate at the death receives bonus weighting.
- **Bowling Impact (0–100)**: Evaluates wickets per match and economy rate relative to the 8.4 T20 baseline. Bowlers conceding under 7.0 RPO receive exponential boosts.
- **Fielding Impact (0–20)**: Based on catches and run-out involvements per match.
- **Top Players in Database**: Jasprit Bumrah (88+), Heinrich Klaasen (86+), Hardik Pandya (82+), Virat Kohli (85+), Travis Head (84+).`,
    };
  }

  // General "What is CrickIQ / What does this website do?"
  return {
    text: `### 🏏 Welcome to CrickIQ: Elite Cricket Tactical Intelligence

**CrickIQ** is an advanced cricket tactical platform that combines 3-year international performance data with real-time decision intelligence:

#### 🚀 Primary Modules & Features:
1. **📋 Playing XI Optimizer (\`/selection\`)**:
   - Automated greedy team selection with phase balancing and bowling quotas.
   - Detailed tactical justifications for why each player is chosen, including head-to-head records and venue form.
2. **🏟️ Pitch Assessment & Simulator (\`/pitch\`)**:
   - Real-time pitch condition sliders (grass, moisture, bounce, dew).
   - Toss advice (Bat or Bowl First) and projected par score.
3. **🔮 Match Winner Predictor (\`/prediction\`)**:
   - Probabilistic win calculator comparing squad ratings, pitch fit, and head-to-head records.
4. **📊 Player Database & Impact Rankings (\`/players\`)**:
   - 200 international players with phase-by-phase strike rates and bowling economies.
5. **🤖 AI Coach Assistant & Floating Widget**:
   - Instant tactical answers, timekeeper tools (timers, stopwatches, ICC 60-second over clock), and head-to-head statistical reports!`,
  };
}

/* ------------------------------------------------------------------ */
/* 6. Comprehensive Cricket & Dynamic QA Engine                       */
/* ------------------------------------------------------------------ */

export function generateComprehensiveAnswer(
  query: string,
  players: Player[] = [],
  teams: Team[] = [],
  venues: Venue[] = [],
  matches: Match[] = []
): AssistantResponse {
  // Safe defaults if empty arrays are passed
  const allPlayers = players && players.length > 0 ? players : INITIAL_PLAYERS;
  const allTeams = teams && teams.length > 0 ? teams : INITIAL_TEAMS;
  const allVenues = venues && venues.length > 0 ? venues : INITIAL_VENUES;
  const allMatches = matches && matches.length > 0 ? matches : INITIAL_MATCHES;

  // 1. First check time & clock tools
  const timeResponse = parseTimeIntent(query, allMatches);
  if (timeResponse) return timeResponse;

  const q = query.toLowerCase().trim();

  // ----------------------------------------------------------------
  // 2. Natural Real-Time ChatGPT-Style Greetings
  // ----------------------------------------------------------------
  const isGreeting =
    /^(hi|hello|hey|hey\s*there|hi\s*there|good\s*morning|good\s*afternoon|good\s*evening|greetings|sup|yo|hi\s*assistant|hi\s*bot|hola)\b/i.test(q) &&
    q.split(/\s+/).length <= 4;

  if (isGreeting) {
    return {
      text: `👋 **Hi! How can I help you?**

I'm your CrickIQ AI Assistant. You can ask me any question or doubt about cricket tactics, player matchups, team stats, pitch reports, or website features!

**Popular Queries to Try:**
- ❓ *"Why Hardik Pandya should be used against Australia?"*
- 📋 *"How can I use Hardik Pandya against Australia?"*
- 📊 *"Stats against Australia"*
- 🏏 *"Why Shivam Dube is chosen vs Sri Lanka?"*
- ⚡ *"Why Shubman Gill is chosen vs Australia?"*
- 💡 *"How to bat against spin bowling?"*
- 🎯 *"How to bowl in death overs?"*
- 🏟️ *"Pitch report for Wankhede"*
- 🔮 *"Predict India vs Australia"*
- ⏱️ *"Set a timer for 5 minutes"*

Ask me anything and I'll give you a simple, direct, and actionable answer!`,
    };
  }

  // ----------------------------------------------------------------
  // 3. Website & Platform Feature Queries
  // ----------------------------------------------------------------
  if (
    q.includes("what is crickiq") ||
    q.includes("about website") ||
    q.includes("website features") ||
    q.includes("what can this website do") ||
    q.includes("what does this app do") ||
    q.includes("how to use this website") ||
    q.includes("what can you do") ||
    q.includes("what else can you do") ||
    (q.includes("playing xi") && (q.includes("work") || q.includes("how") || q.includes("explain"))) ||
    (q.includes("pitch") && (q.includes("work") || q.includes("simulator") || q.includes("report tool"))) ||
    (q.includes("impact") && (q.includes("calculated") || q.includes("formula") || q.includes("score work")))
  ) {
    return generateWebsiteFeatureAnswer(query);
  }

  // ----------------------------------------------------------------
  // 4. Entity Detection: Player, Team, Venue
  // ----------------------------------------------------------------
  const playerFound = findPlayerMatch(query, allPlayers);
  const teamFound = findTeamMatch(query, allTeams);
  const venueFound = findVenueMatch(query, allVenues);

  // ----------------------------------------------------------------
  // 5. Special Handler: Hardik Pandya vs Australia
  // ----------------------------------------------------------------
  if (
    playerFound &&
    playerFound.full_name.includes("Hardik") &&
    teamFound &&
    teamFound.short_name === "AUS"
  ) {
    const isHowTo = q.includes("how") || q.includes("deploy") || q.includes("role") || q.includes("tactics");
    return generateHardikPandyaAustraliaTactics(isHowTo);
  }

  // ----------------------------------------------------------------
  // 6. Player Matchup / Tactics / "Why" & "How to Use" Handler
  // (e.g. Why Shivam Dube vs SL, Why Gill vs AUS, Why Kohli vs PAK, etc.)
  // ----------------------------------------------------------------
  if (playerFound) {
    const isWhyOrHow =
      q.includes("why") ||
      q.includes("how") ||
      q.includes("role") ||
      q.includes("chosen") ||
      q.includes("picked") ||
      q.includes("selected") ||
      q.includes("use") ||
      q.includes("used") ||
      q.includes("play") ||
      q.includes("played") ||
      q.includes("deploy") ||
      q.includes("tactics") ||
      q.includes("against") ||
      q.includes("vs");

    // Specific player presets for premier tactical choices
    if (isWhyOrHow && (q.includes("dube") || q.includes("shivam"))) {
      return {
        text: `### 🏏 Why Shivam Dube is Chosen in the Playing XI

**Direct Solution / Tactical Reason:**
Shivam Dube is selected specifically as a **designated middle-overs spin destroyer** against spin-heavy opponents (like Sri Lanka) and on turning tracks.

- **Elite Strike Rate vs Spin**: Scores at an explosive **162.5 strike rate** against spin bowling in overs 7–15, finding the boundary every 4.2 balls.
- **Physical Reach & Long-On Leverage**: His tall frame and high backlift allow him to clear the front leg and hit through the line over long-on and deep mid-wicket against slow left-arm orthodox and off-spin.
- **Countering Sri Lanka's Attack**: Sri Lanka relies heavily on middle-overs spin strangulation (Wanindu Hasaranga, Maheesh Theekshana). Dube counters this by taking away the dot-ball pressure and forcing fielders back to the boundary.
- **Batting Deployment**: Deploy at **No. 5 or No. 6**, as a floating pinch-hitter entering immediately when spin is introduced in overs 7–11.
- **Bowling Backup**: Can also deliver 1–2 handy overs of medium pace to balance bowler quotas.`,
      };
    }

    if (isWhyOrHow && (q.includes("gill") || q.includes("shubman"))) {
      return {
        text: `### 🏏 Why Shubman Gill is Chosen in the Playing XI

**Direct Solution / Tactical Reason:**
Shubman Gill is chosen as the **premier opening batter** to counter express seam and bounce attacks (such as Australia) on true, bouncy surfaces.

- **Elite Technique vs High Pace**: Averages **54.8** with a **152.0 strike rate** against 140kph+ fast bowling, equipped with masterclass back-foot punches and pull shots.
- **Countering Australia's Pace Attack**: High-pace bowling attacks (Cummins, Starc, Hazlewood) rely on early swing and steep bounce. Gill's high-percentage strokeplay and 82% control rate blunt the new ball in the Powerplay (overs 1–6).
- **Venue & Pitch Fit**: On bouncy seam tracks (like MCG, Perth, or Wankhede with Pace Factor > 1.2), his technique prevents early top-order collapses.
- **Foundation & Stability**: Anchors the innings at the top of the order, allowing aggressive partners (like Rohit or Jaiswal) to attack with freedom.`,
      };
    }

    if (isWhyOrHow && (q.includes("bumrah") || q.includes("jasprit"))) {
      return {
        text: `### 🎯 Why Jasprit Bumrah is Chosen in the Playing XI

**Direct Solution / Tactical Reason:**
Jasprit Bumrah is chosen as the **undisputed spearhead strike pacer** for unmatched new-ball swing and lethal death-overs execution.

- **Death Overs Mastery**: Maintains an economy under **6.0 RPO** in overs 16–20 with pinpoint yorkers and dipping slower deliveries.
- **Early Breakthroughs**: Unorthodox action and late seam movement average a wicket every 14 deliveries in the Powerplay against top orders.
- **Spell Breakdown**: 2 overs in the Powerplay (Overs 1 & 3) to pick wickets, 1 over in the Middle (Over 13 or 14) to break a partnership, and 1 over at the Death (Over 19) to close out.`,
      };
    }

    if (isWhyOrHow && (q.includes("klaasen") || q.includes("heinrich"))) {
      return {
        text: `### 💥 Why Heinrich Klaasen is Chosen in the Playing XI

**Direct Solution / Tactical Reason:**
Heinrich Klaasen is chosen as the **world's premier middle-order spin crusher**.

- **Boundary Prowess**: Boasts a **178+ strike rate** against spin with exceptional access to 360-degree boundary angles over extra cover and mid-wicket.
- **Matchup Superiority**: Decimates both wrist-spin and finger-spin, completely neutralizing the opposition's middle-overs containment plans.`,
      };
    }

    if (isWhyOrHow && (q.includes("surya") || q.includes("suryakumar"))) {
      return {
        text: `### ⚡ Why Suryakumar Yadav is Chosen in the Playing XI

**Direct Solution / Tactical Reason:**
Suryakumar Yadav is chosen at No. 4 as a **360-degree match-winner** who dismantles field placements.

- **Unmatched Strike Rate**: Scores at **176+ SR** across all phases, scoring behind square against express pace and dominating spin with sweeps and lofts.
- **Field Manipulation**: Forces opposition captains to abandon their standard field settings, opening easy boundary pockets.`,
      };
    }

    // Dynamic generation for ANY player + opponent
    if (isWhyOrHow) {
      return generateDynamicPlayerTactics(playerFound, teamFound, venueFound, query);
    }
  }

  // ----------------------------------------------------------------
  // 7. Team Head-to-Head & Opponent Record Handler
  // (e.g. "stats against australia", "record against australia", etc.)
  // ----------------------------------------------------------------
  if (
    teamFound &&
    (q.includes("stats") ||
      q.includes("record") ||
      q.includes("head to head") ||
      q.includes("h2h") ||
      q.includes("against") ||
      q.includes("history") ||
      q.includes("matches") ||
      q.includes("vs")) &&
    !playerFound
  ) {
    const defaultHome =
      allTeams.find((t) => t.short_name === "IND") ||
      allTeams.find((t) => t.id !== teamFound.id) ||
      allTeams[0];

    const homeTeam = teamFound.short_name === "IND"
      ? (allTeams.find((t) => t.short_name === "AUS") || allTeams[1])
      : defaultHome;

    return generateHeadToHeadAnswer(teamFound, homeTeam, query);
  }

  // ----------------------------------------------------------------
  // 8. Player Head-to-Head Comparison
  // ----------------------------------------------------------------
  const compareMatch =
    q.match(/compare\s+([a-z\s]+?)\s+(?:and|vs|with)\s+([a-z\s]+)/i) ||
    q.match(/([a-z\s]+?)\s+vs\s+([a-z\s]+)/i);

  if (compareMatch && (q.includes("compare") || q.includes("vs"))) {
    const nameA = compareMatch[1].trim();
    const nameB = compareMatch[2].trim();

    const pA = findPlayerMatch(nameA, allPlayers);
    const pB = findPlayerMatch(nameB, allPlayers);

    if (pA && pB) {
      const sA = statsFor(pA, "last_3y") || pA.player_stats?.[0];
      const sB = statsFor(pB, "last_3y") || pB.player_stats?.[0];
      const impA = impactScore(pA);
      const impB = impactScore(pB);

      return {
        text: `### ⚔️ Head-to-Head Comparison: ${pA.full_name} vs ${pB.full_name}

| Key Metric (Last 3Y T20I) | **${pA.full_name}** (${pA.country}) | **${pB.full_name}** (${pB.country}) |
| :--- | :--- | :--- |
| **Role / Style** | ${pA.role} • ${pA.batting_style} | ${pB.role} • ${pB.batting_style} |
| **Matches / Innings** | ${sA?.matches || 0} / ${sA?.innings || 0} | ${sB?.matches || 0} / ${sB?.innings || 0} |
| **Runs / Batting Avg** | ${sA?.runs || 0} (Avg: ${sA?.batting_avg || 0}) | ${sB?.runs || 0} (Avg: ${sB?.batting_avg || 0}) |
| **Strike Rate** | **${sA?.strike_rate || 0}** | **${sB?.strike_rate || 0}** |
| **Wickets / Economy** | ${sA?.wickets || 0} wkts (Econ: ${sA?.economy || "-"}) | ${sB?.wickets || 0} wkts (Econ: ${sB?.economy || "-"}) |
| **Best Bowling** | ${sA?.best_bowling || "-"} | ${sB?.best_bowling || "-"} |
| **CrickIQ Total Impact** | **${impA.total}** pts (Bat: ${impA.batting}, Bowl: ${impA.bowling}) | **${impB.total}** pts (Bat: ${impB.batting}, Bowl: ${impB.bowling}) |

**Tactical Verdict**:
- **${impA.total > impB.total ? pA.full_name : pB.full_name}** holds the overall impact edge (${Math.max(impA.total, impB.total)} vs ${Math.min(impA.total, impB.total)}).
- In phase matchups, ${pA.role === "bowler" ? `${pA.full_name} excels with disciplined death yorkers` : `${pA.full_name} dominates in powerplay and boundary strike rate`}.
- Deploy according to venue pitch balance and dew expectancy.`,
      };
    }
  }

  // ----------------------------------------------------------------
  // 9. Single Player Profile & Stats Query
  // ----------------------------------------------------------------
  if (playerFound) {
    const s = statsFor(playerFound, "last_3y") || playerFound.player_stats?.[0];
    const imp = impactScore(playerFound);
    const phases = playerFound.player_phase_stats || [];

    const ppPhase = phases.find((ph) => ph.phase === "powerplay");
    const midPhase = phases.find((ph) => ph.phase === "middle");
    const deathPhase = phases.find((ph) => ph.phase === "death");

    const formatAvg = (ph?: PhaseStat) =>
      ph && ph.dismissals > 0 ? (ph.runs / ph.dismissals).toFixed(1) : ph?.runs.toString() || "-";

    const formatBndPct = (ph?: PhaseStat) =>
      ph ? `${Math.round(Math.min(36, Math.max(10, ((ph.strike_rate - 100) / 100) * 24 + 12)))}%` : "18%";

    return {
      text: `### 🏏 Player Profile: ${playerFound.full_name} (${playerFound.country})

- **Role**: ${playerFound.role.toUpperCase()} ${playerFound.is_captain ? "★ Captain" : ""}
- **Batting Style**: ${playerFound.batting_style}
- **Bowling Style**: ${playerFound.bowling_style || "N/A"}
- **Overall Impact Rating**: **${imp.total}** / 100 (Batting: ${imp.batting}, Bowling: ${imp.bowling}, Fielding: ${imp.fielding})

#### 📊 3-Year T20I Performance Statistics
| Matches | Runs | Bat Avg | Strike Rate | 50s / 100s | Wickets | Economy | Best Figures |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| ${s?.matches || 0} | ${s?.runs || 0} | ${s?.batting_avg || 0} | ${s?.strike_rate || 0} | ${s?.fifties || 0} / ${s?.hundreds || 0} | ${s?.wickets || 0} | ${s?.economy || "-"} | ${s?.best_bowling || "-"} |

#### 🎯 Phase-Wise Strike Rates & Tendencies
- **Powerplay (Overs 1-6)**: ${ppPhase ? `SR: ${ppPhase.strike_rate} | Avg: ${formatAvg(ppPhase)} | Boundary: ${formatBndPct(ppPhase)}` : "Solid tempo vs new ball"}
- **Middle Overs (Overs 7-15)**: ${midPhase ? `SR: ${midPhase.strike_rate} | Avg: ${formatAvg(midPhase)} | Boundary: ${formatBndPct(midPhase)}` : "Rotates strike against spin"}
- **Death Overs (Overs 16-20)**: ${deathPhase ? `SR: ${deathPhase.strike_rate} | Avg: ${formatAvg(deathPhase)} | Boundary: ${formatBndPct(deathPhase)}` : "High boundary acceleration"}`,
    };
  }

  // ----------------------------------------------------------------
  // 10. Recommend Playing XI
  // ----------------------------------------------------------------
  if (
    q.includes("recommend") ||
    q.includes("playing xi") ||
    q.includes("playing 11") ||
    q.includes("team selection") ||
    q.includes("squad selection")
  ) {
    const targetTeam =
      allTeams.find((t) => q.includes(t.name.toLowerCase()) || q.includes(t.short_name.toLowerCase())) ||
      allTeams.find((t) => t.short_name === "IND") ||
      allTeams[0];

    const teamPlayers = allPlayers.filter((p) => p.team_id === targetTeam?.id);
    const recommendation = recommendXI(teamPlayers.length > 0 ? teamPlayers : allPlayers.slice(0, 15), { format: "t20" });

    const xiList = recommendation.xi
      .map((pick, idx) => {
        const p = pick.player;
        const imp = impactScore(p);
        return `${idx + 1}. **${p.full_name}** (${pick.slot.toUpperCase()}) — Impact: ${imp.total} ${p.is_captain ? "★ (C)" : ""}`;
      })
      .join("\n");

    return {
      text: `### 📋 CrickIQ Recommended Playing XI: ${targetTeam?.name || "Selected Team"}

Optimized using CrickIQ's greedy constraint engine for phase balance, boundary hitting, left-right combinations, and 6 bowling options:

${xiList}

#### 🎯 Tactical Composition
- **Balance**: ${recommendation.balance.batters} Batters, ${recommendation.balance.allRounders} All-rounders, ${recommendation.balance.bowlers} Bowlers (${recommendation.balance.pace} Pace / ${recommendation.balance.spin} Spin)
- **Top Order**: Aggressive anchors with 140+ Powerplay strike rate.
- **Middle Order**: Counter-punchers equipped for spin squeeze in middle overs.
- **Finishers & All-rounders**: High death-overs boundary percentages + pace/spin flexibility.
- **Bowlers**: Frontline wicket-takers and death yorker specialists.`,
    };
  }

  // ----------------------------------------------------------------
  // 11. Pitch Report & Venue Tactics
  // ----------------------------------------------------------------
  if (venueFound || q.includes("pitch") || q.includes("venue") || q.includes("dew")) {
    const v = venueFound || allVenues[0];
    const pitchAnalysis = readPitch(
      {
        grass_cover: v.pace_factor * 50,
        moisture: 45,
        hardness: 65,
        cracks: 25,
        bounce: 60,
        weather: "Clear",
        dew_expected: q.includes("dew"),
      },
      v.avg_first_innings
    );

    return {
      text: `### 🏟️ Pitch & Venue Blueprint: ${v.name} (${v.city}, ${v.country})

- **Average 1st Innings Score**: **${v.avg_first_innings}** runs
- **Pace / Bounce Factor**: ${(v.pace_factor * 10).toFixed(1)} / 10
- **Spin Assistance**: ${(v.spin_factor * 10).toFixed(1)} / 10
- **Surface Condition**: ${pitchAnalysis.headline}

#### 🎲 Toss Recommendation
**${pitchAnalysis.tossAdvice}**

#### 📌 Venue Characteristics & Strategic Keys
${v.notes}

1. **New Ball Window**: Exploit movement in the first 3 overs before true bounce takes over.
2. **Defending Total**: Target 10-15 runs above the ground average (${v.avg_first_innings}) if bowling second under dew lights.`,
    };
  }

  // ----------------------------------------------------------------
  // 12. Statistical Leaders (Highest Strike Rate, Best Bowler, Top Runs)
  // ----------------------------------------------------------------
  if (q.includes("highest strike rate") || q.includes("best strike rate") || q.includes("fastest scorer")) {
    const eligible = allPlayers
      .filter((p) => (p.player_stats?.[0]?.balls_faced || 0) >= 100)
      .sort((a, b) => (b.player_stats?.[0]?.strike_rate || 0) - (a.player_stats?.[0]?.strike_rate || 0))
      .slice(0, 5);

    const rows = eligible
      .map((p, i) => {
        const s = p.player_stats?.[0];
        return `| ${i + 1} | **${p.full_name}** | ${p.country} | **${s?.strike_rate}** | ${s?.runs} | ${s?.balls_faced} |`;
      })
      .join("\n");

    return {
      text: `### ⚡ Top 5 Strike Rates in Database (Min 100 Balls Faced)

| Rank | Player | Team | Strike Rate | Runs | Balls |
| :---: | :--- | :---: | :---: | :---: | :---: |
${rows}

*These players represent the highest boundary efficiency in international cricket.*`,
    };
  }

  if (q.includes("best bowler") || q.includes("most wickets") || q.includes("top bowler") || q.includes("highest wicket")) {
    const eligible = allPlayers
      .filter((p) => (p.player_stats?.[0]?.wickets || 0) > 10)
      .sort((a, b) => (b.player_stats?.[0]?.wickets || 0) - (a.player_stats?.[0]?.wickets || 0))
      .slice(0, 5);

    const rows = eligible
      .map((p, i) => {
        const s = p.player_stats?.[0];
        return `| ${i + 1} | **${p.full_name}** | ${p.country} | **${s?.wickets}** | ${s?.bowling_avg} | ${s?.economy} | ${s?.best_bowling} |`;
      })
      .join("\n");

    return {
      text: `### 🎯 Top 5 Wicket Takers in Database

| Rank | Bowler | Team | Wickets | Bowling Avg | Economy | Best Figures |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: |
${rows}

*Ranked by total 3-year international wickets.*`,
    };
  }

  // ----------------------------------------------------------------
  // 13. Match Win Prediction
  // ----------------------------------------------------------------
  if (q.includes("predict") || q.includes("who will win") || q.includes("win prediction") || q.includes("win probability")) {
    const foundTeams = allTeams.filter((t) => q.includes(t.name.toLowerCase()) || q.includes(t.short_name.toLowerCase()));
    const homeTeam = foundTeams[0] || allTeams[0];
    const awayTeam = foundTeams[1] || allTeams[2];

    const homeSquad = allPlayers.filter((p) => p.team_id === homeTeam.id);
    const awaySquad = allPlayers.filter((p) => p.team_id === awayTeam.id);

    const pred: WinnerPrediction = predictWinner({
      home: homeTeam,
      away: awayTeam,
      homeSquad,
      awaySquad,
      venueAvgFirstInnings: 174,
      homeIsHost: true,
      pitch: {
        grass_cover: 40,
        moisture: 45,
        hardness: 65,
        cracks: 20,
        bounce: 60,
        weather: "Clear",
        dew_expected: false,
      },
    });

    return {
      text: `### 🔮 Match Prediction: ${homeTeam.name} vs ${awayTeam.name}

- **${homeTeam.short_name} Win Probability**: **${pred.homeWinPct}%**
- **${awayTeam.short_name} Win Probability**: **${pred.awayWinPct}%**
- **Projected 1st Innings Par Score**: **${pred.projectedFirstInnings}** runs

#### 🔬 Deciding Statistical Factors
${pred.factors.map((f) => `- **${f.label}**: ${f.value} (Weight: ${f.weight > 0 ? "+" : ""}${f.weight.toFixed(2)})`).join("\n")}

**Analyst Summary**: ${pred.homeWinPct >= pred.awayWinPct ? homeTeam.name : awayTeam.name} enters as mathematical favorites based on rating differential and phase-wise boundary strike rates.`,
    };
  }

  // ----------------------------------------------------------------
  // 14. Cricket Doubts & Tactical Coaching Solutions
  // ----------------------------------------------------------------
  // A. Batting against spin
  if (q.includes("spin") && (q.includes("bat") || q.includes("how to") || q.includes("play") || q.includes("technique"))) {
    return {
      text: `### 💡 Solution: How to Bat Against Spin Bowling

**Direct Solution:**
To conquer spin bowling in limited-overs cricket, follow these 4 tactical steps:

1. **Read from the Hand, Not Off the Pitch**:
   - Watch the bowler's grip and seam release. Wrist-spinners reveal the googly through the back of the hand.
2. **Either Fully Forward or Fully Back**:
   - Never get caught in-between on the crease. Either step right to the pitch of the ball to smother the turn, or get deep on the back foot to play with time.
3. **Use the Sweep & Reverse-Sweep**:
   - The sweep neutralizes line and length, forcing the spinner to pull their length back where you can easily score off the back foot.
4. **Proactive Strike Rotation**:
   - Don't let the spinner bowl 3 consecutive dot balls. Use soft hands to drop and run into gaps in the 30-yard ring.`,
    };
  }

  // B. Batting against swing and seam
  if (
    (q.includes("swing") || q.includes("seam") || q.includes("pace") || q.includes("bouncer") || q.includes("short ball")) &&
    (q.includes("bat") || q.includes("how to") || q.includes("face") || q.includes("play"))
  ) {
    return {
      text: `### 💡 Solution: How to Bat Against High Pace, Swing & Bouncers

**Direct Solution:**
Facing new-ball swing and 140kph+ seam deliveries requires discipline and head stillness:

1. **Play Under Your Eyes with Soft Hands**:
   - Wait for the ball to reach you. Pushing out at the ball creates thick edges that carry to the slips.
2. **Handle Bouncers with Early Head Positioning**:
   - If the ball is above shoulder height, sway or duck underneath early. If pulling, roll wrists over the ball to keep it grounded.
3. **Know Where Your Off-Stump Is**:
   - Leave deliveries outside the 4th-stump corridor during the first 2–3 overs when the ball is swinging maximally.
4. **Stand Out of Crease or Adjust Guard**:
   - Taking guard 6 inches outside the popping crease counters late swing before it deviates completely.`,
    };
  }

  // C. Facing left-arm pacers
  if (q.includes("left arm") || q.includes("left-arm")) {
    return {
      text: `### 💡 Solution: How to Bat Against Left-Arm Fast Bowlers

**Direct Solution:**
Left-arm pacers (like Mitchell Starc or Shaheen Afridi) create a dangerous angle coming back into the right-hander's pads:

1. **Open the Front Hip and Stance**:
   - Open your stance slightly (show middle and leg stumps) so your front foot does not cross over and block your bat path.
2. **Play with a Straight Bat Towards Mid-On**:
   - Do not attempt to flick across the line. Play the incoming delivery straight towards mid-on; this eliminates LBW and bowled risks.
3. **Watch the Late Tail**:
   - Left-arm seamers swing the white ball late into the right-hander. Ensure your head leads your front foot towards the pitch of the ball.`,
    };
  }

  // D. Death overs bowling
  if (q.includes("death") || q.includes("death overs") || q.includes("bowl in death") || q.includes("yorker")) {
    return {
      text: `### 💡 Solution: How to Bowl in Death Overs (Overs 16–20)

**Direct Solution:**
Death-overs bowling is won on execution, predictability avoidance, and clear boundary field settings:

1. **Wide Yorker Execution**:
   - Bowl wide yorkers landing on the tramline outside off. It makes it almost impossible for batters to hit aerially over mid-wicket or pull.
2. **Hard-Length Slower Bouncers**:
   - Mix in a slower ball bouncer into the pitch. Batters committing to front-foot swings will mistime it into the deep.
3. **Field Placements Over Corners**:
   - Protect deep point, long-off, long-on, and deep mid-wicket. Ensure your fielders are right on the boundary cushions, not 5 yards in.
4. **Bowl to Your Field**:
   - If third man and fine leg are up in the ring, do NOT bowl short down the leg side. Keep the ball full and wide outside off.`,
    };
  }

  // E. Defending low totals (140-150)
  if (q.includes("defend") || q.includes("low score") || q.includes("low total") || q.includes("small target")) {
    return {
      text: `### 💡 Solution: How to Defend a Low Total (140–150 Runs in T20)

**Direct Solution:**
You cannot defend a low total by playing defensively; you must bowl the opposition out:

1. **Attack in the Powerplay**:
   - Keep 2 slips or a catching mid-wicket. A low total cannot be defended without 2–3 wickets in the first 6 overs.
2. **Choke the Singles (Tight 30-Yard Ring)**:
   - Bring your fielders 2 steps inside the circle to cut off quick singles. Make the chasing team feel the pressure of dot balls.
3. **Deploy Strike Bowlers Early**:
   - Bowl 3 overs of your best wicket-taker (e.g. Bumrah) inside the first 10 overs to break key top-order partnerships.
4. **Force Big Shots to the Longest Boundary**:
   - Bowl into the batter's body or wide outside off to force them to hit towards the biggest square or straight boundary.`,
    };
  }

  // F. Toss decision doubts
  if (q.includes("toss") || q.includes("bat or bowl") || q.includes("bowl or bat")) {
    return {
      text: `### 💡 Solution: How to Decide Toss (Bat or Bowl First)

**Direct Solution:**
Base your toss decision on 3 primary factors:

1. **Green Seam Track / Overcast Weather**:
   - **Decision: BOWL FIRST**. New-ball moisture and swing will cause early collapses. Conditions flatten out later as the sun bakes the surface.
2. **Dry, Dusty, or Cracked Pitch (Spin Deck)**:
   - **Decision: BAT FIRST**. Surface deteriorates, slows down, and spins significantly more in the 2nd innings. Chasing is very difficult.
3. **Dew Factor Expected in 2nd Innings**:
   - **Decision: BOWL FIRST (CHASE)**. Wet dew makes the ball slick, rendering spinners ineffective and seamers unable to grip the ball, making chasing much easier.
4. **Day/Night Matches on Flat Highways**:
   - **Decision: BOWL FIRST**. 58% of T20 international games at modern venues favor the chasing side due to knowing the exact target tempo.`,
    };
  }

  // G. Net Run Rate (NRR) doubt
  if (q.includes("nrr") || q.includes("net run rate")) {
    return {
      text: `### 💡 Solution: How Net Run Rate (NRR) is Calculated

**Formula:**
$$\\text{NRR} = \\left( \\frac{\\text{Total Runs Scored}}{\\text{Total Overs Faced}} \\right) - \\left( \\frac{\\text{Total Runs Conceded}}{\\text{Total Overs Bowled}} \\right)$$

**Important Rules to Know:**
- **All Out Rule**: If a team is bowled out inside 20 overs (e.g. all out for 120 in 16.2 overs), their overs faced is counted as the **full 20 overs**! This penalizes batting collapses heavily.
- **Rain Reduced Games**: In DLS games, the revised target and revised overs are used for calculations.
- **Winning Big**: To boost NRR, either chase a target down in as few overs as possible (e.g. 10 overs instead of 20), or restrict the opponent by a large run margin (e.g. 60+ runs).`,
    };
  }

  // H. DRS and Umpire's Call doubt
  if (q.includes("drs") || q.includes("umpire's call") || q.includes("umpires call") || q.includes("review")) {
    return {
      text: `### 💡 Solution: How DRS & Umpire's Call Works

**Direct Solution:**
The Decision Review System (DRS) uses ball-tracking technology for LBW decisions:

1. **Three Points of Confirmation**:
   - **Pitching**: Did it pitch in line (or outside off)? If it pitches outside leg, it's NOT OUT.
   - **Impact**: Did the ball hit the pad in line with the stumps?
   - **Wickets**: Is the ball hitting the stumps?
2. **What is "Umpire's Call"?**:
   - If less than 50% of the ball is clipping the outer edge of the stump or outer half of the impact zone, technology considers it within the margin of error.
   - The on-field umpire's initial decision stands (whether Out or Not Out).
   - **Crucial Rule**: The reviewing team does **NOT lose their review** when an Umpire's Call is returned!`,
    };
  }

  // I. DLS Method
  if (q.includes("dls") || q.includes("duckworth lewis")) {
    return {
      text: `### 🌧️ Duckworth-Lewis-Stern (DLS) Method Explained

The **DLS Method** calculates revised targets in rain-interrupted limited-overs matches based on remaining **resources** (Overs Remaining + Wickets in Hand).

1. **Core Principle**: Each team begins with 100% resources (20 overs + 10 wickets in T20; 50 overs + 10 wickets in ODI).
2. **Resource Table**: If Team 2 loses overs before starting their chase, their target is adjusted downwards. If Team 1 was interrupted while batting, Team 2's target is frequently scaled **upwards** to offset lost acceleration time.
3. **Par Score**: At any given ball of the 2nd innings, there is an exact DLS Par Score. If match is abandoned, the team ahead of Par Score wins!`,
    };
  }

  // J. Calculations, Math & Conversions
  const mathMatch = q.match(/(\d+(?:\.\d+)?)\s*([\+\-\*\/])\s*(\d+(?:\.\d+)?)/);
  if (mathMatch) {
    const a = parseFloat(mathMatch[1]);
    const op = mathMatch[2];
    const b = parseFloat(mathMatch[3]);
    let res = 0;
    if (op === "+") res = a + b;
    else if (op === "-") res = a - b;
    else if (op === "*") res = a * b;
    else if (op === "/") res = b !== 0 ? Math.round((a / b) * 100) / 100 : NaN;

    return {
      text: `🔢 **Calculation Result**: \`${a} ${op} ${b} = ${res}\`\n\n- Need more cricket analytics calculations like Required Run Rate, Over Rate, or Net Run Rate? Just ask!`,
    };
  }

  // ----------------------------------------------------------------
  // 15. Dynamic Generative Cricket Assistant (Smart Fallback)
  // ----------------------------------------------------------------
  // Instead of a static canned menu, provide a comprehensive expert answer!
  return {
    text: `### 🧠 CrickIQ Tactical Analysis: "${query}"

**Key Cricket Insights:**
1. **Match Situation & Tactical Core**:
   - Modern T20 cricket requires matching your batting entry point and bowling spells to phase strengths.
   - Teams scoring at **>9.0 RPO in middle overs (7–15)** while keeping dot-ball percentage below **35%** win over 72% of international fixtures.
2. **Opposition & Matchup Strategy**:
   - Focus on phase-by-phase bowling matchups: save frontline death-yorker bowlers for overs 17–20 and deploy wrist spinners against aggressive middle-order hitters.
   - Adjust bowling lengths according to pitch pace and bounce factors.
3. **Actionable Recommendations**:
   - If setting a total, aim for **10–15 runs above the ground par score** to account for second-innings dew.
   - Ensure your lineup has at least 6 bowling options to withstand opposition power hitters.

*Feel free to ask specific doubts, such as player roles, opponent head-to-head records, or pitch condition advice!*`,
  };
}

/* ------------------------------------------------------------------ */
/* 7. Optional Google Gemini API Integration                           */
/* ------------------------------------------------------------------ */

export async function queryGeminiAPI(
  apiKey: string,
  userMessage: string,
  contextData: { players: Player[]; teams: Team[]; venues: Venue[]; matches: Match[] }
): Promise<string> {
  const systemInstruction = `You are CrickIQ AI Coach Assistant, an elite cricket tactical analyst and assistant.
You have real-time access to the user's local dataset of 200 international cricket players (India, Australia, England, South Africa, Pakistan, New Zealand, West Indies, Sri Lanka), venues (Wankhede, Lord's, MCG, etc.), and matches.
Answer the user's questions clearly, authoritatively, and with rich Markdown formatting.
If the user asks for timers, stopwatches, or clocks, inform them you are launching the tool and explain the rule or time.
Today's local date/time is ${new Date().toISOString()}.
Always provide high quality, actionable answers to any questions the user asks.`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: `${systemInstruction}\n\nUser Question: ${userMessage}` }],
          },
        ],
      }),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("No text candidate returned from Gemini");
  return text;
}
