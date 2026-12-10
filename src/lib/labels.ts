import type { BattleType, Confidence, Tier } from "./types";

export const TIER_LABEL: Record<Tier, string> = { 1: "Major battle", 2: "Notable battle", 3: "Minor battle" };

export const TYPE_LABEL: Record<BattleType, string> = {
  land: "Land battle",
  siege: "Siege",
  naval: "Naval battle",
  amphibious: "Amphibious battle",
  air: "Air battle",
};

/** Badge shown next to a figure; null = no badge (reliable figure). */
export const CONFIDENCE_BADGE: Record<Confidence, string | null> = {
  high: null,
  medium: null,
  low: "estimate",
  disputed: "disputed",
  unknown: null,
};

