import { createServerFn } from "@tanstack/react-start";
import { venueInfo } from "./stats";
import { geminiJson } from "./llm";

export type PitchInput = { venue: string; grass: number; moisture: number; hardness: number; cracks: number; dew: boolean; cloud: number; notes: string };

export const readPitch = createServerFn({ method: "POST" })
  .inputValidator((d: PitchInput) => d)
  .handler(async ({ data }) => {
    const venue: any = venueInfo(data.venue);
    const record = venue.error ? null : venue;
    const system = `You are a T20 pitch analyst. You get the curator-style inputs (0-100 scales) and, when available, the venue's real
record from recent T20Is. Do not invent numbers: only refer to the venue record you are given. The dataset has no pitch-condition
data, so your reading is expert judgement and must say so. Reply with JSON only:
{"lean":"pace"|"spin"|"balanced","toss_decision":"bat"|"bowl","score_vs_venue_average":"above"|"around"|"below","reasoning":"","team_selection_implications":""}`;
    const ai = await geminiJson(system, JSON.stringify({ inputs: data, venue_record: record ?? "none (fewer than 3 matches in the window)" }));
    return { venue_record: record, reading: ai };
  });
