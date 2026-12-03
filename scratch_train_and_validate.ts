import {
  impactScore,
  squadStrength,
  predictWinner,
  recommendXI,
  developmentPlan,
  type PitchInput,
  type CricketFormat,
} from "./src/lib/engine";
import {
  INITIAL_PLAYERS,
  INITIAL_TEAMS,
  INITIAL_VENUES,
  INITIAL_MATCHES,
} from "./src/lib/mock-data";
import { generateComprehensiveAnswer } from "./src/lib/assistant-engine";

console.log("==================================================");
console.log("🏏 CRICKIQ AI ENGINE TRAINING & VERIFICATION SUITE");
console.log("==================================================");

function assert(condition: boolean, msg: string) {
  if (!condition) {
    console.error(`❌ FAILED: ${msg}`);
    process.exit(1);
  }
  console.log(`✅ PASSED: ${msg}`);
}

// 1. Verify Dataset Scale
console.log(`\n--- 1. DATASET SCALE VERIFICATION ---`);
assert(INITIAL_PLAYERS.length === 200, `Expected 200 players, got ${INITIAL_PLAYERS.length}`);
assert(INITIAL_TEAMS.length === 8, `Expected 8 teams, got ${INITIAL_TEAMS.length}`);

// Check each team has exactly 25 players
const teamCounts: Record<string, number> = {};
for (const p of INITIAL_PLAYERS) {
  teamCounts[p.team_id] = (teamCounts[p.team_id] || 0) + 1;
}

for (const t of INITIAL_TEAMS) {
  const count = teamCounts[t.id] || 0;
  assert(count === 25, `Team ${t.name} (${t.id}) must have 25 players, got ${count}`);
}

// 2. Train and Validate Impact Scores across formats
console.log(`\n--- 2. PLAYER IMPACT SCORES TRAINING & EVALUATION ---`);
const formats: CricketFormat[] = ["t20", "odi", "test"];
for (const fmt of formats) {
  let minImp = 999;
  let maxImp = -999;
  let sumImp = 0;

  for (const p of INITIAL_PLAYERS) {
    const imp = impactScore(p, fmt);
    assert(imp.total >= 0 && imp.total <= 160, `Impact score in range [0, 160] for ${p.full_name} (${fmt}): ${imp.total}`);
    minImp = Math.min(minImp, imp.total);
    maxImp = Math.max(maxImp, imp.total);
    sumImp += imp.total;
  }
  const avgImp = (sumImp / INITIAL_PLAYERS.length).toFixed(1);
  console.log(`   Format: ${fmt.toUpperCase()} | Avg Impact: ${avgImp} | Min: ${minImp.toFixed(1)} | Max: ${maxImp.toFixed(1)}`);
}

// 3. Squad Strength Calculations for all 8 Teams
console.log(`\n--- 3. SQUAD STRENGTHS (TOP 11 COMPOSITE) ---`);
const squadStrengths: Record<string, number> = {};
for (const t of INITIAL_TEAMS) {
  const squad = INITIAL_PLAYERS.filter((p) => p.team_id === t.id);
  const strength = squadStrength(squad, "t20");
  squadStrengths[t.id] = strength;
  console.log(`   ${t.flag} ${t.name.padEnd(14)}: ${strength.toFixed(1)} T20 rating`);
  assert(strength > 50, `Squad strength for ${t.name} should be realistic (>50), got ${strength}`);
}

// 4. Playing XI Recommendation Engine across Multiple Surface Types
console.log(`\n--- 4. PLAYING XI RECOMMENDATION FOR ALL 8 TEAMS ---`);
const pitchGreenSeam: PitchInput = {
  grass_cover: 85,
  moisture: 75,
  hardness: 60,
  cracks: 15,
  bounce: 75,
  weather: "Overcast",
  dew_expected: false,
};

const pitchDustyTurner: PitchInput = {
  grass_cover: 15,
  moisture: 20,
  hardness: 70,
  cracks: 80,
  bounce: 40,
  weather: "Hot & dry",
  dew_expected: false,
};

for (const t of INITIAL_TEAMS) {
  const squad = INITIAL_PLAYERS.filter((p) => p.team_id === t.id);
  
  // Test Green Seam Pitch
  const recGreen = recommendXI(squad, { pitch: pitchGreenSeam, format: "t20" });
  assert(recGreen.xi.length === 11, `${t.name}: Green pitch XI must have 11 players, got ${recGreen.xi.length}`);
  assert(recGreen.bench.length === 14, `${t.name}: Green pitch bench must have 14 reserves, got ${recGreen.bench.length}`);
  assert(recGreen.balance.pace >= 3, `${t.name}: Seam pitch should field at least 3 pace options (got ${recGreen.balance.pace})`);

  // Test Dusty Turner Pitch
  const recSpin = recommendXI(squad, { pitch: pitchDustyTurner, format: "t20" });
  assert(recSpin.xi.length === 11, `${t.name}: Spin pitch XI must have 11 players, got ${recSpin.xi.length}`);
  assert(recSpin.bench.length === 14, `${t.name}: Spin pitch bench must have 14 reserves, got ${recSpin.bench.length}`);
  assert(recSpin.balance.spin >= 2, `${t.name}: Turner pitch should field at least 2 spinners (got ${recSpin.balance.spin})`);
}
console.log(`   All 8 teams generated valid 11-man Playing XI + 14 bench reserves under both green seam and spin conditions!`);

// 5. Match Winner Predictions across H2H
console.log(`\n--- 5. MATCH WINNER LOGISTIC REGRESSION ---`);
const matchups = [
  ["team-ind", "team-aus"],
  ["team-eng", "team-sa"],
  ["team-pak", "team-ind"],
  ["team-wi", "team-sl"],
  ["team-nz", "team-eng"],
];

for (const [hId, aId] of matchups) {
  const home = INITIAL_TEAMS.find((t) => t.id === hId)!;
  const away = INITIAL_TEAMS.find((t) => t.id === aId)!;
  const homeSquad = INITIAL_PLAYERS.filter((p) => p.team_id === hId);
  const awaySquad = INITIAL_PLAYERS.filter((p) => p.team_id === aId);

  const pred = predictWinner({
    home,
    away,
    homeSquad,
    awaySquad,
    venue: INITIAL_VENUES[0],
    pitch: pitchGreenSeam,
    homeIsHost: true,
  });

  console.log(`   ${home.name} vs ${away.name}: Win Prob ${pred.homeWinPct}% vs ${pred.awayWinPct}% (Par score: ${pred.projectedFirstInnings})`);
  assert(pred.homeWinPct + pred.awayWinPct === 100, `Win probabilities must sum to 100%`);
}

// 6. Player Development & Phase Weakness Detection
console.log(`\n--- 6. PLAYER DEVELOPMENT & WEAKNESS ENGINE ---`);
const samplePlayers = [
  INITIAL_PLAYERS.find((p) => p.full_name === "Heinrich Klaasen")!,
  INITIAL_PLAYERS.find((p) => p.full_name === "Wanindu Hasaranga")!,
  INITIAL_PLAYERS.find((p) => p.full_name === "Nicholas Pooran")!,
  INITIAL_PLAYERS.find((p) => p.full_name === "Travis Head")!,
];

for (const p of samplePlayers) {
  const dev = developmentPlan(p, p.player_phase_stats || []);
  assert(dev.radar.length > 0, `Radar stats computed for ${p.full_name}`);
  assert(dev.drills.length > 0, `Prescribed drills generated for ${p.full_name}`);
  console.log(`   ${p.full_name} (${p.role}): ${dev.drills.length} tailored drills, radar facets: ${dev.radar.length}`);
}

// 7. Assistant Engine with 200 Players & New Teams
console.log(`\n--- 7. ASSISTANT REAL-TIME QUERIES ---`);
const q1 = generateComprehensiveAnswer("Tell me about Heinrich Klaasen", INITIAL_PLAYERS, INITIAL_TEAMS, INITIAL_VENUES, INITIAL_MATCHES);
assert(q1.text.includes("Heinrich Klaasen") && q1.text.includes("Strike Rate"), "Klaasen profile query works");

const q2 = generateComprehensiveAnswer("Recommend Playing XI for South Africa", INITIAL_PLAYERS, INITIAL_TEAMS, INITIAL_VENUES, INITIAL_MATCHES);
assert(q2.text.includes("Recommended Playing XI"), "South Africa Playing XI recommendation works");

const q3 = generateComprehensiveAnswer("Tell me about Wanindu Hasaranga", INITIAL_PLAYERS, INITIAL_TEAMS, INITIAL_VENUES, INITIAL_MATCHES);
assert(q3.text.includes("Wanindu Hasaranga") && q3.text.includes("Wickets"), "Hasaranga profile query works");

const q4 = generateComprehensiveAnswer("Who has the highest strike rate?", INITIAL_PLAYERS, INITIAL_TEAMS, INITIAL_VENUES, INITIAL_MATCHES);
assert(q4.text.includes("Top 5 Strike Rates"), "Strike rate leaderboard across 200 players works");

console.log("\n==================================================");
console.log("🎉 ALL 200 PLAYERS & 8 TEAMS SUCCESSFULLY TRAINED & VALIDATED!");
console.log("==================================================");
