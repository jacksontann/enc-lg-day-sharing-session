import { CATEGORY_LABELS, REAL_TALK, type Question } from "../data/questions";

const ACCENT: Record<Question["category"], string> = {
  fun: "bg-fun",
  personal: "bg-personal",
  deep: "bg-deep",
  faith: "bg-faith",
};

interface Props {
  question: Question | null;
  onReveal: () => void;
  /** Exit animation to play before the card is consumed. */
  leaving: "skip" | "next" | null;
  /** How many cards remain underneath (drives the deck stack). */
  stackDepth: number;
}

export default function QuestionCard({ question, onReveal, leaving, stackDepth }: Props) {
  const flipped = question !== null;
  const leaveClass =
    leaving === "skip" ? "animate-leave-skip" : leaving === "next" ? "animate-leave-next" : "";

  return (
    <div className="relative max-h-[30rem] min-h-[17rem] w-full max-w-sm flex-1">
      {/* Category glow behind the revealed card */}
      <div
        aria-hidden="true"
        className={`glow absolute -inset-6 -z-10 rounded-[3rem] blur-3xl ${
          question ? ACCENT[question.category] : "bg-transparent"
        } ${flipped && !leaving ? "opacity-25" : "opacity-0"}`}
      />

      {/* Deck stack */}
      {stackDepth > 1 && (
        <div
          aria-hidden="true"
          className="absolute inset-0 translate-y-2 rotate-[4deg] rounded-3xl border border-white/5 bg-ink-2/70"
        />
      )}
      {stackDepth > 0 && (
        <div
          aria-hidden="true"
          className="absolute inset-0 translate-y-1 -rotate-[2.5deg] rounded-3xl border border-white/8 bg-ink-2/90"
        />
      )}

      {/* The card itself */}
      <div className={`animate-deal absolute inset-0 ${leaveClass}`}>
        <div className={`card-scene h-full w-full ${flipped ? "" : "float"}`}>
          <div className={`card-flip ${flipped ? "is-flipped" : ""}`}>
            {/* Back */}
            <button
              type="button"
              onClick={onReveal}
              disabled={flipped}
              tabIndex={flipped ? -1 : 0}
              aria-hidden={flipped}
              aria-label="Reveal a card"
              className="card-face card-back-pattern flex flex-col items-center justify-center rounded-3xl border border-white/10 shadow-2xl shadow-black/60 outline-none transition-transform active:scale-[0.98] focus-visible:ring-4 focus-visible:ring-fun/60"
            >
              <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl">
                <span className="sheen" />
              </span>
              <span className="pointer-events-none absolute inset-3 rounded-2xl border border-white/10" />
              <span className="flex" aria-hidden="true">
                <span className="h-11 w-11 rounded-full bg-fun/90 shadow-lg shadow-fun/30" />
                <span className="-ml-4 h-11 w-11 rounded-full bg-deep/80 shadow-lg shadow-deep/30 backdrop-blur" />
              </span>
              <span className="mt-5 text-lg font-semibold text-white/85">Tap to reveal</span>
              <span className="mt-1 text-sm text-white/45">a question for the group</span>
            </button>

            {/* Front */}
            <article
              aria-live="polite"
              aria-hidden={!flipped}
              className="card-face card-face-front flex flex-col rounded-3xl bg-paper p-7 text-paper-ink shadow-2xl shadow-black/60"
            >
              {question && (
                <>
                  <div className="animate-rise flex items-center gap-2" style={{ animationDelay: "260ms" }}>
                    <span className={`h-2.5 w-2.5 rounded-full ${ACCENT[question.category]}`} aria-hidden="true" />
                    <span className="text-xs font-bold uppercase tracking-[0.18em] text-paper-ink/60">
                      {question.topic ?? CATEGORY_LABELS[question.category]}
                    </span>
                    {question.step && (
                      <span className="ml-auto text-xs font-semibold text-paper-ink/45">
                        {question.step} of {REAL_TALK.length}
                      </span>
                    )}
                  </div>
                  <p
                    className="animate-rise my-auto font-display text-[clamp(1.4rem,6.4vw,1.9rem)] font-medium leading-[1.25] text-balance"
                    style={{ animationDelay: "360ms" }}
                  >
                    {question.text}
                  </p>
                  <div
                    className={`animate-rise h-1 w-12 rounded-full ${ACCENT[question.category]}`}
                    style={{ animationDelay: "480ms" }}
                    aria-hidden="true"
                  />
                </>
              )}
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}
