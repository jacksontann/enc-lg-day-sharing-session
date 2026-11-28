import type { Category, Question } from "../data/questions";

export type Round = 1 | 2;

export const ROUND_WEIGHTS: Record<Round, Record<Category, number>> = {
  1: { fun: 60, personal: 40, deep: 0, faith: 0 },
  2: { fun: 0, personal: 0, deep: 1, faith: 1 },
};

export const ROUND_NAMES: Record<Round, string> = {
  1: "Warm-up",
  2: "Real Talk",
};

/** Questions still available for a round (eligible category, not yet used). */
export function remainingFor(round: Round, questions: Question[], used: Set<string>): Question[] {
  const weights = ROUND_WEIGHTS[round];
  return questions.filter((q) => weights[q.category] > 0 && !used.has(q.id));
}

/**
 * Round 2 returns the next question in its fixed order. Round 1 picks
 * a category by the round's weights (renormalised over categories that
 * still have unused questions), then a random unused question in it.
 * Returns null when the round is exhausted.
 */
export function drawQuestion(
  round: Round,
  questions: Question[],
  used: Set<string>,
  random: () => number = Math.random,
): Question | null {
  const weights = ROUND_WEIGHTS[round];
  const pool = remainingFor(round, questions, used);
  if (pool.length === 0) return null;

  // Real Talk is a fixed path: always the next unanswered question, in order.
  if (round === 2) return pool[0];

  const byCategory = new Map<Category, Question[]>();
  for (const q of pool) {
    const list = byCategory.get(q.category) ?? [];
    list.push(q);
    byCategory.set(q.category, list);
  }

  const cats = [...byCategory.keys()];
  const total = cats.reduce((sum, c) => sum + weights[c], 0);
  let r = random() * total;
  let chosen = cats[cats.length - 1];
  for (const c of cats) {
    r -= weights[c];
    if (r < 0) {
      chosen = c;
      break;
    }
  }

  const list = byCategory.get(chosen)!;
  return list[Math.floor(random() * list.length)] ?? list[0];
}
