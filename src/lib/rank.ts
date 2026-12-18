import { isEn } from "./i18n";
import { loadForReps } from "./one-rm";

// Client-safe helpers for the rank estimator. The data comes from getRankSets() in scores.ts.

export type RankZone = "strength" | "endurance" | "metcon";

// [rank, value] for a zone, sorted by rank; [points, overall rank] for the overall ranking, sorted by points.
export type RankPoint = [number, number];

export type RankSet = {
  id: string;
  label: string;
  athletes: number;
  zones: Record<RankZone, RankPoint[]>;
  overall: RankPoint[];
};

export const RANK_ZONES: RankZone[] = ["strength", "endurance", "metcon"];

const HIGHER_IS_BETTER: Record<RankZone, boolean> = { strength: true, endurance: true, metcon: false };

// Place a new score among the known (rank, score) pairs, interpolating between the two closest ranks.
export function rankForValue(zone: RankZone, points: RankPoint[], value: number, athletes: number) {
  if (!points.length || !Number.isFinite(value)) return null;
  const higher = HIGHER_IS_BETTER[zone];
  const atLeast = (a: number, b: number) => (higher ? a >= b : a <= b);
  if (atLeast(value, points[0][1])) return 1;
  for (let i = 1; i < points.length; i++) {
    const [rankBefore, valueBefore] = points[i - 1];
    const [rankAfter, valueAfter] = points[i];
    if (atLeast(value, valueAfter)) {
      const share = valueBefore === valueAfter ? 0.5 : (value - valueBefore) / (valueAfter - valueBefore);
      return Math.min(athletes, Math.max(1, Math.round(rankBefore + share * (rankAfter - rankBefore))));
    }
  }
  return athletes;
}

// The overall ranking adds up the three zone ranks (fewest points wins).
// Returns null past the last overall place in the data, where an estimate would be a guess.
export function rankForPoints(overall: RankPoint[], points: number) {
  if (!overall.length) return null;
  if (points <= overall[0][0]) return 1;
  for (let i = 1; i < overall.length; i++) {
    const [pointsBefore, rankBefore] = overall[i - 1];
    const [pointsAfter, rankAfter] = overall[i];
    if (points <= pointsAfter) {
      const share = pointsAfter === pointsBefore ? 0.5 : (points - pointsBefore) / (pointsAfter - pointsBefore);
      return Math.max(1, Math.round(rankBefore + share * (rankAfter - rankBefore)));
    }
  }
  return null;
}

// 2026 Strength zone: 1RM strict press + 3RM back squat + 5RM deadlift, estimated from 1RMs.
export function strength2026FromOneRms(press: number, squat: number, deadlift: number) {
  return press + loadForReps(squat, 3) + loadForReps(deadlift, 5);
}

export function topShare(rank: number, athletes: number) {
  return Math.max(1, Math.ceil((rank / athletes) * 100));
}

export function ordinal(rank: number, feminine: boolean) {
  if (isEn) {
    const tens = rank % 100;
    const suffix = tens >= 11 && tens <= 13 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[rank % 10] ?? "th";
    return `${rank}${suffix}`;
  }
  if (rank === 1) return feminine ? "1ʳᵉ" : "1ᵉʳ";
  return `${rank}ᵉ`;
}
