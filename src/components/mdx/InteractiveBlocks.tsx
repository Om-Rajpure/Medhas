"use client";

import { useState } from "react";
import { CheckCircle2, HelpCircle, RotateCw, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function KnowledgeCheck({
  question,
  options,
  correctIndex,
  explanation,
}: {
  question: string;
  options: string[] | string;
  correctIndex: number | string;
  explanation: string;
}) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);

  let parsedOptions: string[] = [];
  try {
    parsedOptions = typeof options === "string" ? (JSON.parse(options) as string[]) : options;
  } catch {
    return null;
  }
  const numericCorrectIndex = Number(correctIndex);
  const isCorrect = checked && selectedIndex === numericCorrectIndex;

  return (
    <section
      aria-label="Knowledge Checkpoint"
      className="my-6 rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-5"
    >
      <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-brand-orange uppercase">
        <HelpCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Knowledge Checkpoint</span>
      </div>
      <p className="mt-2 text-base font-bold text-ink">{question}</p>

      <div className="mt-4 space-y-2" role="radiogroup" aria-label={question}>
        {parsedOptions.map((option, idx) => {
          const isSelected = selectedIndex === idx;
          const isRightOption = checked && idx === numericCorrectIndex;
          const isWrongChoice = checked && isSelected && idx !== numericCorrectIndex;

          return (
            <button
              key={idx}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => {
                setSelectedIndex(idx);
                setChecked(false);
              }}
              className={cn(
                "flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition-colors",
                isRightOption
                  ? "border-accent-green bg-accent-green-soft text-ink"
                  : isWrongChoice
                    ? "border-accent-red bg-accent-red-soft text-ink"
                    : isSelected
                      ? "border-brand-orange bg-brand-orange-tint/70 text-ink"
                      : "border-border-warm bg-canvas text-ink hover:border-brand-orange/45",
              )}
            >
              <span>{option}</span>
              {isRightOption && (
                <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-accent-green" aria-hidden="true" />
              )}
              {isWrongChoice && (
                <XCircle className="h-4.5 w-4.5 shrink-0 text-accent-red" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={selectedIndex === null}
          onClick={() => setChecked(true)}
          className="inline-flex min-h-11 items-center rounded-xl bg-brand-orange px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-brand-orange-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          Check Answer
        </button>
        {checked && (
          <button
            type="button"
            onClick={() => {
              setSelectedIndex(null);
              setChecked(false);
            }}
            className="inline-flex min-h-11 items-center rounded-xl border border-border-warm bg-canvas px-4 py-2 text-sm font-semibold text-ink hover:border-brand-orange/45"
          >
            Reset
          </button>
        )}
      </div>

      {checked && (
        <div
          role="status"
          className={cn(
            "mt-4 rounded-xl border p-3.5 text-sm leading-relaxed",
            isCorrect
              ? "border-accent-green/35 bg-accent-green-soft text-ink"
              : "border-accent-red/35 bg-accent-red-soft text-ink",
          )}
        >
          <p className="font-bold">
            {isCorrect ? "Correct!" : "Not quite — review the explanation:"}
          </p>
          <p className="mt-1 text-ink">{explanation}</p>
        </div>
      )}
    </section>
  );
}

export interface FlashcardItem {
  front: string;
  back: string;
}

export function FlashcardDeck({ cards }: { cards: FlashcardItem[] | string }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  let parsedCards: FlashcardItem[] = [];
  try {
    parsedCards = typeof cards === "string" ? (JSON.parse(cards) as FlashcardItem[]) : cards;
  } catch {
    return null;
  }

  if (!parsedCards.length) {
    return null;
  }

  const current = parsedCards[index] ?? parsedCards[0];
  if (!current) return null;

  return (
    <section
      aria-label="Concept Flashcards"
      className="my-6 rounded-2xl border border-border-warm bg-surface p-4 sm:p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold tracking-wider text-brand-orange uppercase">
          Quick Recall Flashcards
        </span>
        <span className="font-mono text-xs text-ink-muted">
          Card {index + 1} of {parsedCards.length}
        </span>
      </div>

      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-pressed={flipped}
        className="mt-3 flex min-h-36 w-full flex-col items-center justify-center rounded-xl border border-border-warm bg-canvas p-5 text-center transition-colors hover:border-brand-orange/50"
      >
        <span className="text-[11px] font-bold tracking-wider text-ink-muted uppercase">
          {flipped ? "Answer" : "Prompt — Tap or press Enter to flip"}
        </span>
        <p className="mt-2 text-base font-bold text-ink sm:text-lg">
          {flipped ? current.back : current.front}
        </p>
      </button>

      <div className="mt-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            setFlipped(false);
            setIndex((i) => (i - 1 + parsedCards.length) % parsedCards.length);
          }}
          className="inline-flex min-h-10 items-center rounded-xl border border-border-warm bg-canvas px-3.5 py-2 text-xs font-semibold text-ink hover:border-brand-orange/45"
        >
          Previous
        </button>

        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-3.5 py-2 text-xs font-semibold text-ink hover:border-brand-orange/45"
        >
          <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Flip</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setFlipped(false);
            setIndex((i) => (i + 1) % parsedCards.length);
          }}
          className="inline-flex min-h-10 items-center rounded-xl bg-brand-orange px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-orange-hover"
        >
          Next
        </button>
      </div>
    </section>
  );
}
