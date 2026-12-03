import { createServerFn } from "@tanstack/react-start";
import { phaseProfile, players } from "./stats";
import { geminiJson } from "./llm";

export const listPlayers = createServerFn({ method: "GET" }).handler(async () =>
  players.filter((p) => Number(p.matches) >= 10).map((p) => ({ name: p.name, team: p.team_code, role: p.role })));

export const developmentPlan = createServerFn({ method: "POST" })
  .inputValidator((d: { name: string }) => d)
  .handler(async ({ data }) => {
    const profile: any = phaseProfile(data.name);
    if (profile.error) return { ok: false as const, error: profile.error };
    const system = `You are a T20 development coach. You get a player's phase profile, already computed from ball-by-ball data and
benchmarked against the dataset. Only use the numbers given. Do not recalculate. Name the strongest and weakest phase for batting and
bowling where the player has 60+ balls, and give concrete training suggestions. If a phase has too little data, say so.
Reply with JSON only: {"strengths":[""],"weaknesses":[""],"training":[{"focus":"","drill":""}],"data_caveats":""}`;
    const plan = await geminiJson(system, JSON.stringify(profile));
    return { ok: true as const, profile, plan };
  });
