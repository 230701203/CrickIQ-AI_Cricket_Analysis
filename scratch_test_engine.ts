import { parseTimeIntent, generateComprehensiveAnswer } from "./src/lib/assistant-engine";
import { INITIAL_PLAYERS, INITIAL_TEAMS, INITIAL_VENUES, INITIAL_MATCHES } from "./src/lib/mock-data";

console.log("=== RUNNING ASSISTANT ENGINE UNIT TESTS ===");

function assert(condition: boolean, msg: string) {
  if (!condition) {
    console.error("❌ FAILED:", msg);
    process.exit(1);
  }
  console.log("✅ PASSED:", msg);
}

// 1. Test 5 minute timer
const t1 = parseTimeIntent("Set a timer for 5 minutes", INITIAL_MATCHES);
assert(t1 !== null && t1.widget?.type === "timer" && t1.widget.initialSeconds === 300, "5m timer parsed to 300s");

// 2. Test 30 second timer
const t2 = parseTimeIntent("timer for 30 seconds", INITIAL_MATCHES);
assert(t2 !== null && t2.widget?.type === "timer" && t2.widget.initialSeconds === 30, "30s timer parsed to 30s");

// 3. Test stopwatch
const t3 = parseTimeIntent("Start a stopwatch", INITIAL_MATCHES);
assert(t3 !== null && t3.widget?.type === "stopwatch", "Stopwatch intent parsed");

// 4. Test ICC 60s Over Clock
const t4 = parseTimeIntent("Start ICC 60s over clock", INITIAL_MATCHES);
assert(t4 !== null && t4.widget?.type === "icc_clock", "ICC 60s clock parsed");

// 5. Test World Clocks / Time right now
const t5 = parseTimeIntent("What time is it right now?", INITIAL_MATCHES);
assert(t5 !== null && t5.widget?.type === "world_clocks", "World clocks intent parsed");

// 6. Test Match Countdown
const t6 = parseTimeIntent("When is the next match?", INITIAL_MATCHES);
assert(t6 !== null && t6.widget?.type === "match_countdown", "Match countdown intent parsed");

// 7. Test Player Query (Suryakumar Yadav / Jasprit Bumrah)
const p1 = generateComprehensiveAnswer("Tell me about Jasprit Bumrah", INITIAL_PLAYERS, INITIAL_TEAMS, INITIAL_VENUES, INITIAL_MATCHES);
assert(p1.text.includes("Jasprit Bumrah") && p1.text.includes("Economy"), "Player profile query works");

// 8. Test Player Comparison (Bumrah vs Shaheen)
const p2 = generateComprehensiveAnswer("Compare Jasprit Bumrah and Shaheen Afridi", INITIAL_PLAYERS, INITIAL_TEAMS, INITIAL_VENUES, INITIAL_MATCHES);
assert(p2.text.includes("Head-to-Head Comparison") && p2.text.includes("Bumrah") && p2.text.includes("Shaheen"), "Head-to-head comparison works");

// 9. Test Recommend Playing XI
const p3 = generateComprehensiveAnswer("Recommend Playing XI for India", INITIAL_PLAYERS, INITIAL_TEAMS, INITIAL_VENUES, INITIAL_MATCHES);
assert(p3.text.includes("Recommended Playing XI") && p3.text.includes("Tactical Composition"), "Playing XI generator works");

// 10. Test Pitch Analysis
const p4 = generateComprehensiveAnswer("What is the pitch report for Wankhede?", INITIAL_PLAYERS, INITIAL_TEAMS, INITIAL_VENUES, INITIAL_MATCHES);
assert(p4.text.includes("Wankhede") && p4.text.includes("Toss Recommendation"), "Pitch analysis works");

// 11. Test Strike Rate Leaderboard
const p5 = generateComprehensiveAnswer("Who has the highest strike rate?", INITIAL_PLAYERS, INITIAL_TEAMS, INITIAL_VENUES, INITIAL_MATCHES);
assert(p5.text.includes("Top 5 Strike Rates"), "Strike rate leaderboard works");

// 12. Test Win Prediction
const p6 = generateComprehensiveAnswer("Predict India vs Australia", INITIAL_PLAYERS, INITIAL_TEAMS, INITIAL_VENUES, INITIAL_MATCHES);
assert(p6.text.includes("Win Probability") && p6.text.includes("Par Score"), "Match prediction works");

// 13. Test Rule (DLS)
const p7 = generateComprehensiveAnswer("Explain DLS method", INITIAL_PLAYERS, INITIAL_TEAMS, INITIAL_VENUES, INITIAL_MATCHES);
assert(p7.text.includes("Duckworth-Lewis-Stern") && p7.text.includes("Par Score"), "DLS rule explanation works");

console.log("\n🎉 ALL 13 ENGINE TESTS PASSED PERFECTLY!");
