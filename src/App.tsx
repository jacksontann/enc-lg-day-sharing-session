import { useEffect, useMemo, useRef, useState } from "react";
import QuestionCard from "./components/QuestionCard";
import { QUESTIONS } from "./data/questions";
import { drawQuestion, remainingFor, ROUND_NAMES, type Round } from "./lib/drawQuestion";

const STORAGE_KEY = "between-us-session-v2";

interface Session {
  round: Round;
  currentId: string | null;
  usedIds: string[];
}

const FRESH: Session = { round: 1, currentId: null, usedIds: [] };
const VALID_IDS = new Set(QUESTIONS.map((q) => q.id));

function loadSession(): Session {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return FRESH;
    const s = JSON.parse(raw) as Partial<Session>;
    const round: Round = s.round === 2 ? 2 : 1;
    const usedIds = Array.isArray(s.usedIds) ? s.usedIds.filter((id) => VALID_IDS.has(id)) : [];
    const currentId = typeof s.currentId === "string" && VALID_IDS.has(s.currentId) ? s.currentId : null;
    return { round, currentId, usedIds };
  } catch {
    return FRESH;
  }
}

export default function App() {
  const [session, setSession] = useState<Session>(loadSession);
  const { round, currentId, usedIds } = session;
  const [leaving, setLeaving] = useState<"skip" | "next" | null>(null);
  const leaveTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(leaveTimer.current), []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } catch {
      /* storage unavailable (e.g. private mode) – app still works */
    }
  }, [session]);

  const used = useMemo(() => new Set(usedIds), [usedIds]);
  const current = currentId ? QUESTIONS.find((q) => q.id === currentId) ?? null : null;
  const remaining = remainingFor(round, QUESTIONS, used).length;
  const otherRound: Round = round === 1 ? 2 : 1;
  const otherRemaining = remainingFor(otherRound, QUESTIONS, used).length;
  const exhausted = !current && remaining === 0;

  const reveal = () => {
    const q = drawQuestion(round, QUESTIONS, used);
    if (!q) return;
    setSession({ round, currentId: q.id, usedIds: [...usedIds, q.id] });
  };

  // Next Card and Skip both consume the current card and return to a face-down deck.
  // The exit animation is purely visual; the card is consumed either way.
  const nextCard = (kind: "skip" | "next") => {
    if (!current || leaving) return;
    const consume = () => {
      setLeaving(null);
      setSession((s) => ({ ...s, currentId: null }));
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return consume();
    setLeaving(kind);
    leaveTimer.current = window.setTimeout(consume, 300);
  };

  const switchRound = (r: Round) => {
    if (r === round) return;
    window.clearTimeout(leaveTimer.current);
    setLeaving(null);
    setSession({ ...session, round: r, currentId: null });
  };

  const reset = () => {
    if (window.confirm("Start a fresh session? All cards will be shuffled back in.")) {
      window.clearTimeout(leaveTimer.current);
      setLeaving(null);
      setSession(FRESH);
    }
  };

  const roundTotal = remainingFor(round, QUESTIONS, new Set()).length;
  const progress = Math.min(1, (roundTotal - remaining) / roundTotal);
  // Stable per card: same key while face-down and revealed, new key for the next card.
  const cardKey = current ? usedIds.length - 1 : usedIds.length;

  return (
    <>
    <div className="aurora" aria-hidden="true">
      <div className={`blob blob-a ${round === 1 ? "bg-fun" : "bg-deep"}`} />
      <div className={`blob blob-b ${round === 1 ? "bg-personal" : "bg-faith"}`} />
      <div className="grain" />
    </div>
    <div className="relative isolate z-10 mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))]">
      <header className="flex items-center justify-between">
        <h1 className="font-display text-[1.7rem] font-semibold tracking-tight">Between Us</h1>
        <button
          type="button"
          onClick={reset}
          className="min-h-11 rounded-full px-4 text-sm font-medium text-white/60 transition hover:text-white focus-visible:outline-2 focus-visible:outline-white/60"
        >
          Reset
        </button>
      </header>

      <p className="mt-2 text-sm leading-relaxed text-white/55">
        Pick a card, share if you want, and let anyone join in. You can always skip.
      </p>

      <div role="tablist" aria-label="Round" className="relative mt-5 grid grid-cols-2 rounded-2xl border border-white/5 bg-ink-2/80 p-1 backdrop-blur">
        <span
          aria-hidden="true"
          className="absolute top-1 bottom-1 left-1 w-[calc(50%-0.25rem)] rounded-xl bg-paper shadow-lg transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={{ transform: round === 2 ? "translateX(100%)" : "none" }}
        />
        {([1, 2] as Round[]).map((r) => (
          <button
            key={r}
            type="button"
            role="tab"
            aria-selected={round === r}
            onClick={() => switchRound(r)}
            className={`relative min-h-12 rounded-xl text-sm font-semibold transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-white/60 ${
              round === r ? "text-paper-ink" : "text-white/60 hover:text-white"
            }`}
          >
            <span className="block text-[0.65rem] font-bold uppercase tracking-widest opacity-60">Round {r}</span>
            {ROUND_NAMES[r]}
          </button>
        ))}
      </div>

      <main className="flex flex-1 flex-col items-center justify-center py-5">
        {exhausted ? (
          <div className="animate-pop flex max-h-[30rem] min-h-[17rem] w-full max-w-sm flex-1 flex-col items-center justify-center rounded-3xl border border-white/10 bg-ink-2/80 p-7 backdrop-blur text-center">
            <p className="text-xl font-semibold">That's every {ROUND_NAMES[round]} card.</p>
            <p className="mt-2 text-sm text-white/55">
              {otherRemaining > 0 ? `Keep going with ${ROUND_NAMES[otherRound]}, or start over.` : "You've gone through the whole deck."}
            </p>
            <div className="mt-6 flex w-full flex-col gap-3">
              {otherRemaining > 0 && (
                <button
                  type="button"
                  onClick={() => switchRound(otherRound)}
                  className="min-h-12 rounded-2xl bg-paper font-semibold text-paper-ink"
                >
                  Switch to {ROUND_NAMES[otherRound]}
                </button>
              )}
              <button type="button" onClick={reset} className="min-h-12 rounded-2xl bg-ink-3 font-semibold">
                Reset session
              </button>
            </div>
          </div>
        ) : (
          <QuestionCard key={cardKey} question={current} onReveal={reveal} leaving={leaving} stackDepth={remaining - (current ? 0 : 1)} />
        )}
      </main>

      <div className="relative z-10 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => nextCard("skip")}
          disabled={!current || !!leaving}
          className="min-h-14 rounded-2xl border border-white/5 bg-ink-3/80 backdrop-blur text-base font-semibold text-white/80 transition enabled:active:scale-[0.98] disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-white/60"
        >
          Skip
        </button>
        <button
          type="button"
          onClick={() => nextCard("next")}
          disabled={!current || !!leaving}
          className="min-h-14 rounded-2xl bg-paper shadow-lg shadow-black/30 text-base font-semibold text-paper-ink transition enabled:active:scale-[0.98] disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-white/60"
        >
          Next Card
        </button>
      </div>

      <div className="mt-4 h-1 overflow-hidden rounded-full bg-white/8" aria-hidden="true">
        <div
          className="h-full rounded-full bg-paper/70 transition-[width] duration-700 ease-out motion-reduce:transition-none"
          style={{ width: `${progress * 100}%` }}
        />
      </div>
      <p className="mt-2 text-center text-xs text-white/40" aria-live="polite">
        {usedIds.length} revealed · {remaining} left in {ROUND_NAMES[round]}
      </p>
    </div>
    </>
  );
}
