import { createServerFn } from "@tanstack/react-start";
import { gemini, runTool, tools } from "./coach";

type Msg = { role: "user" | "model"; text: string };

const SYSTEM = `You are the analyst for a T20 coaching staff. Your data covers men's T20 internationals from the last 3 years
for India, Australia, England, Pakistan and New Zealand, plus their matches against other teams.
Call tools for every statistic, probability or record you mention. Never do arithmetic yourself and never quote a figure
a tool did not return. If a tool returns an error or the data does not cover the question (for example other teams, other
formats, live scores), say so plainly instead of guessing. Keep answers short and practical.`;

export const askCoach = createServerFn({ method: "POST" })
  .inputValidator((d: { history: Msg[] }) => d)
  .handler(async ({ data }) => {
    const contents: any[] = data.history.slice(-12).map((m) => ({ role: m.role, parts: [{ text: m.text }] }));
    for (let step = 0; step < 10; step++) {
      const r = await gemini({ systemInstruction: { parts: [{ text: SYSTEM }] }, contents, tools, generationConfig: { temperature: 0.3 } });
      const parts = r.candidates?.[0]?.content?.parts ?? [];
      const calls = parts.filter((p: any) => p.functionCall);
      if (!calls.length) return { text: parts.map((p: any) => p.text ?? "").join("").trim() || "No answer came back." };
      contents.push({ role: "model", parts });
      contents.push({ role: "user", parts: calls.map((c: any) => ({
        functionResponse: { name: c.functionCall.name, response: { result: runTool(c.functionCall.name, c.functionCall.args ?? {}) } } })) });
    }
    return { text: "That took too many lookups. Try a narrower question." };
  });
