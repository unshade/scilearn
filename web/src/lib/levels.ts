// Difficulty levels: 0 (the very first steps) to 5 (the most advanced). Only the number is shown:
// no ages or school stages, so nobody feels "too old" for a concept. Used for badges, ordering
// and (later) roadmaps.

export const levels = [0, 1, 2, 3, 4, 5] as const;
export type Level = (typeof levels)[number];
export const maxLevel: Level = 5;

export function isLevel(value: number): value is Level {
  return (levels as readonly number[]).includes(value);
}
