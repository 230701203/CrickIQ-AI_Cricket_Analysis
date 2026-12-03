import { createServerFn } from "@tanstack/react-start";
import { playerStats, predictMatch, squadPool, venueInfo } from "./stats";

const MODEL = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";

export const tools = [{
  functionDeclarations: [
    { name: "list_squad", description: "Players of a team with 8+ T20I matches in the last 3 years, with role and match count.",
      parameters: { type: "OBJECT", properties: { team: { type: "STRING" } }, required: ["team"] } },
    { name: "get_player_stats", description: "Last-3-year T20I batting and bowling stats for one player, computed from ball-by-ball data.",
      parameters: { type: "OBJECT", properties: { name: { type: "STRING" } }, required: ["name"] } },
    { name: "get_venue", description: "Average first-innings score, chase win % and toss-field % for a venue or city.",
      parameters: { type: "OBJECT", properties: { name: { type: "STRING" } }, required: ["name"] } },
    { name: "predict_match", description: "Win probability and head-to-head from the fitted Elo model.",
      parameters: { type: "OBJECT", properties: { team_a: { type: "STRING" }, team_b: { type: "STRING" }, a_is_home: { type: "BOOLEAN" } }, required: ["team_a", "team_b"] } },
  ],
}];

export function runTool(name: string, a: any): unknown {
  if (name === "list_squad") return squadPool(a.team).map((p) => ({ name: p.name, role: p.role, matches: p.matches }));
  if (name === "get_player_stats") return playerStats(a.name);
  if (name === "get_venue") return venueInfo(a.name);
  if (name === "predict_match") return predictMatch(a.team_a, a.team_b, !!a.a_is_home);
  return { error: "unknown tool" };
}

export async function gemini(body: unknown) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set on the server");
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Gemini ${res.status}: ${await res.text()}`);
  return res.json();
}

export const recommendXI = createServerFn({ method: "POST" })
  .inputValidator((d: { team: string; opponent: string; venue: string; isHome: boolean }) => d)
  .handler(async ({ data }) => {
    const system = `You are a T20 selection assistant for a national team's coaching staff.
Rules: call tools to get every number you use. Never do arithmetic or quote a stat a tool did not return.
Pick only players returned by list_squad for ${data.team}. Choose exactly 11 with at least 5 genuine bowling options.
Use get_player_stats for your candidates and get_venue for conditions. Reply with JSON only:
{"xi":[{"name":"","role":"","reason":""}],"batting_order_note":"","bowling_plan":""}`;
    const contents: any[] = [{ role: "user", parts: [{ text: `Select the XI for ${data.team} vs ${data.opponent} at ${data.venue}.` }] }];
    let text = "";
    for (let step = 0; step < 12; step++) {
      const r = await gemini({ systemInstruction: { parts: [{ text: system }] }, contents, tools, generationConfig: { temperature: 0.2 } });
      const parts = r.candidates?.[0]?.content?.parts ?? [];
      const calls = parts.filter((p: any) => p.functionCall);
      if (!calls.length) { text = parts.map((p: any) => p.text ?? "").join(""); break; }
      contents.push({ role: "model", parts });
      contents.push({ role: "user", parts: calls.map((c: any) => ({
        functionResponse: { name: c.functionCall.name, response: { result: runTool(c.functionCall.name, c.functionCall.args ?? {}) } } })) });
    }
    let out: any;
    try { out = JSON.parse(text.replace(/```json|```/g, "").trim()); } catch { return { ok: false as const, error: "Gemini did not return valid JSON" }; }

    // Validate in code: the model's pick is checked against the data, never trusted as-is.
    const pool = new Map(squadPool(data.team).map((p) => [p.name.toLowerCase(), p]));
    const warnings: string[] = [];
    const xi = (out.xi ?? []) as { name: string; role: string; reason: string }[];
    xi.forEach((p) => { if (!pool.has(p.name.toLowerCase())) warnings.push(`${p.name} is not in ${data.team}'s squad pool`); });
    if (xi.length !== 11) warnings.push(`Expected 11 players, got ${xi.length}`);
    if (new Set(xi.map((p) => p.name)).size !== xi.length) warnings.push("Duplicate player in XI");
    const bowlers = xi.filter((p) => Number(pool.get(p.name.toLowerCase())?.balls_bowled ?? 0) >= 60).length;
    if (bowlers < 5) warnings.push(`Only ${bowlers} players with real bowling history`);
    return { ok: true as const, ...out, warnings, prediction: predictMatch(data.team, data.opponent, data.isHome) };
  });
