import { gemini } from "./coach";

export async function geminiJson(system: string, prompt: string): Promise<any> {
  const r = await gemini({
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.3, responseMimeType: "application/json" },
  });
  const text = (r.candidates?.[0]?.content?.parts ?? []).map((p: any) => p.text ?? "").join("");
  return JSON.parse(text.replace(/```json|```/g, "").trim());
}
