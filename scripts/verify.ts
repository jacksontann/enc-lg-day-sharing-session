import { QUESTIONS, REAL_TALK } from "../src/data/questions.ts";
import { drawQuestion, remainingFor } from "../src/lib/drawQuestion.ts";

const fail = (m: string) => { console.error("FAIL:", m); process.exit(1); };
const count = (c: string) => QUESTIONS.filter((q) => q.category === c).length;
if (count("fun") !== 25 || count("personal") !== 25) fail("fun/personal must be 25 each");
if (REAL_TALK.length !== 6 || QUESTIONS.length !== 56) fail("expected 50 warm-up + 6 real talk");
if (new Set(QUESTIONS.map((q) => q.id)).size !== QUESTIONS.length) fail("duplicate ids");

for (let trial = 0; trial < 200; trial++) {
  const used = new Set<string>();
  // a few warm-up cards first: never a Real Talk question, never a repeat
  for (let i = 0; i < 10; i++) {
    const q = drawQuestion(1, QUESTIONS, used)!;
    if (used.has(q.id) || q.step) fail("bad round 1 draw");
    used.add(q.id);
  }
  // Real Talk comes out in order 1..6, then runs out
  for (let step = 1; step <= 6; step++) {
    const q = drawQuestion(2, QUESTIONS, used)!;
    if (q.step !== step) fail(`round 2 out of order: got ${q.step}, wanted ${step}`);
    used.add(q.id);
  }
  if (drawQuestion(2, QUESTIONS, used) !== null) fail("round 2 should be finished");
  // warm-up still drains fully
  let q; while ((q = drawQuestion(1, QUESTIONS, used))) used.add(q.id);
  if (used.size !== 56 || remainingFor(1, QUESTIONS, used).length) fail("drain");
}
const t = { fun: 0, personal: 0 } as Record<string, number>;
for (let i = 0; i < 40000; i++) t[drawQuestion(1, QUESTIONS, new Set())!.category]++;
console.log("Round 1 %:", Math.round(t.fun / 400), "fun /", Math.round(t.personal / 400), "personal");
console.log("All checks passed: 50 warm-up cards, 6 Real Talk questions in fixed order, no repeats.");
