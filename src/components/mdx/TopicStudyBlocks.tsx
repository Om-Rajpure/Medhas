"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  MessageSquareText,
  RotateCcw,
  Square,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

function parseJsonProp<T>(raw: T | string | undefined, fallback: T): T {
  if (raw === undefined) return fallback;
  if (typeof raw !== "string") return raw;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function ExamConceptCard({
  concept,
  fullForm,
  definition,
  oneLiner,
  keywords,
  facts,
  syntax,
  commonMistake,
  likelyQuestions,
}: {
  concept: string;
  fullForm?: string;
  definition: string;
  oneLiner: string;
  keywords?: string[] | string;
  facts?: string[] | string;
  syntax?: string;
  commonMistake?: string;
  likelyQuestions?: string[] | string;
}) {
  const parsedKeywords = parseJsonProp<string[]>(keywords, []);
  const parsedFacts = parseJsonProp<string[]>(facts, []);
  const parsedQuestions = parseJsonProp<string[]>(likelyQuestions, []);

  return (
    <section
      aria-label={`Exam summary: ${concept}`}
      className="my-5 rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border-warm pb-3">
        <h3 className="text-base font-extrabold text-ink sm:text-lg">{concept}</h3>
        {fullForm && (
          <span className="rounded-lg border border-border-warm bg-canvas px-2.5 py-1 font-mono text-xs font-semibold text-brand-orange">
            {fullForm}
          </span>
        )}
      </div>

      <dl className="mt-3 min-w-0 space-y-2.5 text-sm leading-relaxed">
        <div className="min-w-0">
          <dt className="text-xs font-bold tracking-wider text-ink-muted uppercase">
            Standard Definition
          </dt>
          <dd className="mt-0.5 text-ink">{definition}</dd>
        </div>

        <div className="min-w-0">
          <dt className="text-xs font-bold tracking-wider text-ink-muted uppercase">
            One-Line Recall
          </dt>
          <dd className="mt-0.5 font-semibold text-ink">{oneLiner}</dd>
        </div>

        {parsedKeywords.length > 0 && (
          <div>
            <dt className="text-xs font-bold tracking-wider text-ink-muted uppercase">
              Important Keywords
            </dt>
            <dd className="mt-1 flex flex-wrap gap-1.5">
              {parsedKeywords.map((kw) => (
                <span
                  key={kw}
                  className="rounded-md border border-border-warm bg-canvas px-2 py-0.5 font-mono text-xs text-ink"
                >
                  {kw}
                </span>
              ))}
            </dd>
          </div>
        )}

        {parsedFacts.length > 0 && (
          <div>
            <dt className="text-xs font-bold tracking-wider text-ink-muted uppercase">
              Important Facts
            </dt>
            <dd className="mt-1">
              <ul className="list-disc space-y-1 pl-5 text-ink-muted">
                {parsedFacts.map((fact, idx) => (
                  <li key={idx}>{fact}</li>
                ))}
              </ul>
            </dd>
          </div>
        )}

        {syntax && (
          <div className="min-w-0">
            <dt className="text-xs font-bold tracking-wider text-ink-muted uppercase">Syntax</dt>
            <dd className="mt-1 min-w-0 max-w-full overflow-x-auto rounded-xl bg-[#1E1D1B] p-3 font-mono text-xs text-[#F5F2ED]">
              <pre className="m-0 whitespace-pre-wrap break-words">{syntax}</pre>
            </dd>
          </div>
        )}

        {commonMistake && (
          <div className="rounded-xl border border-accent-red/25 bg-accent-red-soft/50 p-3">
            <dt className="text-xs font-bold tracking-wider text-accent-red uppercase">
              Common Mistake
            </dt>
            <dd className="mt-0.5 text-ink">{commonMistake}</dd>
          </div>
        )}

        {parsedQuestions.length > 0 && (
          <div>
            <dt className="text-xs font-bold tracking-wider text-ink-muted uppercase">
              Likely Exam Questions
            </dt>
            <dd className="mt-1">
              <ul className="list-disc space-y-1 pl-5 text-ink">
                {parsedQuestions.map((q, idx) => (
                  <li key={idx}>{q}</li>
                ))}
              </ul>
            </dd>
          </div>
        )}
      </dl>
    </section>
  );
}

export interface MCQQuestionItem {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export function MCQPractice({
  title = "MCQ Practice",
  questions,
}: {
  title?: string;
  questions: MCQQuestionItem[] | string;
}) {
  const parsedQuestions = useMemo(
    () => parseJsonProp<MCQQuestionItem[]>(questions, []),
    [questions],
  );
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  if (parsedQuestions.length === 0) {
    return null;
  }

  const checkedCount = parsedQuestions.filter((q) => Boolean(checked[q.id])).length;
  const correctCount = parsedQuestions.filter(
    (q) => checked[q.id] && selected[q.id] === q.correctIndex,
  ).length;

  const handleResetAll = () => {
    setSelected({});
    setChecked({});
  };

  return (
    <section
      aria-label={title}
      className="my-6 rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-warm pb-3">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4.5 w-4.5 text-brand-orange" aria-hidden="true" />
          <h3 className="text-base font-extrabold text-ink">{title}</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-lg border border-border-warm bg-canvas px-2.5 py-1 font-mono text-xs font-bold text-ink">
            {checkedCount === 0
              ? `${parsedQuestions.length} questions`
              : `Score: ${correctCount}/${checkedCount} checked (${parsedQuestions.length} total)`}
          </span>
          {checkedCount > 0 && (
            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-border-warm bg-canvas px-3 py-1.5 text-xs font-semibold text-ink hover:border-brand-orange/45"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry All</span>
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 space-y-5">
        {parsedQuestions.map((q, qIdx) => {
          const chosen = selected[q.id];
          const isChecked = Boolean(checked[q.id]);
          const isRight = isChecked && chosen === q.correctIndex;

          return (
            <div key={q.id} className="rounded-xl border border-border-warm bg-canvas/70 p-4">
              <p className="text-sm font-bold text-ink sm:text-[15px]">
                <span className="mr-1.5 font-mono text-brand-orange">Q{qIdx + 1}.</span>
                {q.question}
              </p>

              <div className="mt-3 space-y-2" role="radiogroup" aria-label={q.question}>
                {q.options.map((opt, optIdx) => {
                  const isSel = chosen === optIdx;
                  const rightOpt = isChecked && optIdx === q.correctIndex;
                  const wrongSel = isChecked && isSel && optIdx !== q.correctIndex;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      role="radio"
                      aria-checked={isSel}
                      onClick={() => {
                        setSelected((prev) => ({ ...prev, [q.id]: optIdx }));
                        setChecked((prev) => ({ ...prev, [q.id]: false }));
                      }}
                      className={cn(
                        "flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2 text-left text-sm transition-colors",
                        rightOpt
                          ? "border-accent-green bg-accent-green-soft font-semibold text-ink"
                          : wrongSel
                            ? "border-accent-red bg-accent-red-soft text-ink"
                            : isSel
                              ? "border-brand-orange bg-brand-orange-tint/70 font-medium text-ink"
                              : "border-border-warm bg-surface text-ink hover:border-brand-orange/45",
                      )}
                    >
                      <span>{opt}</span>
                      {rightOpt && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-accent-green" aria-hidden="true" />
                      )}
                      {wrongSel && (
                        <XCircle className="h-4 w-4 shrink-0 text-accent-red" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={chosen === undefined}
                  onClick={() => setChecked((prev) => ({ ...prev, [q.id]: true }))}
                  className="inline-flex min-h-10 items-center rounded-xl bg-brand-orange px-3.5 py-1.5 text-xs font-bold text-white hover:bg-brand-orange-hover disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Check Answer
                </button>
                {isChecked && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelected((prev) => {
                        const copy = { ...prev };
                        delete copy[q.id];
                        return copy;
                      });
                      setChecked((prev) => ({ ...prev, [q.id]: false }));
                    }}
                    className="inline-flex min-h-10 items-center rounded-xl border border-border-warm bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:border-brand-orange/45"
                  >
                    Retry Question
                  </button>
                )}
              </div>

              {isChecked && (
                <div
                  role="status"
                  className={cn(
                    "mt-3 rounded-xl border p-3 text-xs leading-relaxed sm:text-sm",
                    isRight
                      ? "border-accent-green/35 bg-accent-green-soft text-ink"
                      : "border-accent-red/35 bg-accent-red-soft text-ink",
                  )}
                >
                  <p className="font-bold">{isRight ? "Correct!" : "Incorrect — Explanation:"}</p>
                  <p className="mt-1">{q.explanation}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export type InterviewCategory =
  | "Beginner"
  | "Basic"
  | "Conceptual"
  | "Definition-Based"
  | "Scenario-Based"
  | "Tricky"
  | "Follow-Up";

export interface InterviewQAItem {
  id: string;
  category: InterviewCategory;
  question: string;
  modelAnswer: string;
  detailedExplanation: string;
  example?: string;
  commonMistakeToAvoid?: string;
  followUp: string;
  interviewerExpects: string;
}

const INTERVIEW_CATEGORIES: Array<InterviewCategory | "All"> = [
  "All",
  "Beginner",
  "Basic",
  "Conceptual",
  "Definition-Based",
  "Scenario-Based",
  "Tricky",
  "Follow-Up",
];

export function InterviewQA({ items }: { items: InterviewQAItem[] | string }) {
  const parsedItems = useMemo(() => parseJsonProp<InterviewQAItem[]>(items, []), [items]);
  const [categoryFilter, setCategoryFilter] = useState<InterviewCategory | "All">("All");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  if (parsedItems.length === 0) {
    return null;
  }

  const visibleCategories = INTERVIEW_CATEGORIES.filter(
    (cat) => cat === "All" || parsedItems.some((item) => item.category === cat),
  );

  const visibleItems =
    categoryFilter === "All"
      ? parsedItems
      : parsedItems.filter((item) => item.category === categoryFilter);

  const toggleItem = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const setAllExpanded = (state: boolean) => {
    const next: Record<string, boolean> = {};
    for (const item of visibleItems) {
      next[item.id] = state;
    }
    setExpanded((prev) => ({ ...prev, ...next }));
  };

  return (
    <section aria-label="SQL Interview Questions and Answers" className="my-5 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter interview questions by category">
          {visibleCategories.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setCategoryFilter(cat)}
                className={cn(
                  "min-h-10 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors",
                  active
                    ? "border-accent-blue bg-accent-blue text-white"
                    : "border-border-warm bg-canvas text-ink-muted hover:text-ink",
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAllExpanded(true)}
            className="min-h-10 rounded-xl border border-border-warm bg-canvas px-3 py-1.5 text-xs font-semibold text-ink hover:border-brand-orange/45"
          >
            Expand All
          </button>
          <button
            type="button"
            onClick={() => setAllExpanded(false)}
            className="min-h-10 rounded-xl border border-border-warm bg-canvas px-3 py-1.5 text-xs font-semibold text-ink hover:border-brand-orange/45"
          >
            Collapse All
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {visibleItems.map((item, idx) => {
          const isOpen = Boolean(expanded[item.id]);
          return (
            <article
              key={item.id}
              className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-5"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg border border-accent-blue/25 bg-accent-blue-soft px-2.5 py-0.5 text-[11px] font-bold text-accent-blue">
                  {item.category}
                </span>
                <span className="font-mono text-xs text-ink-muted">#{idx + 1}</span>
              </div>

              <h3 className="mt-2.5 text-base font-extrabold text-ink sm:text-lg">
                {item.question}
              </h3>

              <div className="mt-3 rounded-xl border border-border-warm bg-canvas p-3.5">
                <p className="text-[11px] font-bold tracking-wider text-brand-orange uppercase">
                  Concise Model Answer
                </p>
                <p className="mt-1 text-sm leading-relaxed text-ink">{item.modelAnswer}</p>
              </div>

              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleItem(item.id)}
                className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-3.5 py-2 text-xs font-bold text-ink hover:border-brand-orange/45"
              >
                <MessageSquareText className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
                <span>{isOpen ? "Hide breakdown & follow-up" : "View explanation, example & follow-up"}</span>
                {isOpen ? (
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>

              {isOpen && (
                <div className="mt-3 space-y-3 border-t border-border-warm pt-3 text-sm leading-relaxed">
                  <div>
                    <p className="text-xs font-bold text-ink-muted uppercase">Detailed Explanation</p>
                    <p className="mt-0.5 text-ink">{item.detailedExplanation}</p>
                  </div>

                  {item.example && (
                    <div>
                      <p className="text-xs font-bold text-ink-muted uppercase">Example</p>
                      <pre className="mt-1 overflow-x-auto rounded-xl bg-[#1E1D1B] p-3 font-mono text-xs text-[#F5F2ED]">
                        <code>{item.example}</code>
                      </pre>
                    </div>
                  )}

                  {item.commonMistakeToAvoid && (
                    <div className="rounded-xl border border-accent-red/30 bg-accent-red-soft/60 p-3">
                      <p className="text-xs font-bold text-accent-red uppercase">
                        Common Incorrect Answer to Avoid
                      </p>
                      <p className="mt-0.5 text-ink">{item.commonMistakeToAvoid}</p>
                    </div>
                  )}

                  <div className="rounded-xl border border-accent-amber/35 bg-accent-amber-soft/60 p-3">
                    <p className="text-xs font-bold text-ink uppercase">Possible Follow-Up</p>
                    <p className="mt-0.5 text-ink">{item.followUp}</p>
                  </div>

                  <div className="rounded-xl border border-accent-green/30 bg-accent-green-soft/60 p-3">
                    <p className="text-xs font-bold text-accent-green uppercase">
                      What the Interviewer Expects
                    </p>
                    <p className="mt-0.5 text-ink">{item.interviewerExpects}</p>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function RevisionChecklist({
  title = "Topic Checklist",
  items,
}: {
  title?: string;
  items: string[] | string;
}) {
  const parsedItems = useMemo(() => parseJsonProp<string[]>(items, []), [items]);
  const [checkedMap, setCheckedMap] = useState<Record<number, boolean>>({});

  if (parsedItems.length === 0) {
    return null;
  }

  const checkedCount = parsedItems.filter((_, idx) => Boolean(checkedMap[idx])).length;

  return (
    <section
      aria-label={title}
      className="my-5 rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-extrabold text-ink">{title}</h3>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-bold text-ink-muted">
            {checkedCount} / {parsedItems.length} checked
          </span>
          {checkedCount > 0 && (
            <button
              type="button"
              onClick={() => setCheckedMap({})}
              className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-border-warm bg-canvas px-2.5 py-1 text-xs font-semibold text-ink hover:border-brand-orange/45"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      <ul className="mt-3 space-y-2">
        {parsedItems.map((item, idx) => {
          const isChecked = Boolean(checkedMap[idx]);
          return (
            <li key={idx}>
              <button
                type="button"
                role="checkbox"
                aria-checked={isChecked}
                onClick={() => setCheckedMap((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                className={cn(
                  "flex min-h-11 w-full items-center gap-3 rounded-xl border px-3.5 py-2 text-left text-sm transition-colors",
                  isChecked
                    ? "border-accent-green/40 bg-accent-green-soft/60 text-ink"
                    : "border-border-warm bg-canvas text-ink hover:border-brand-orange/45",
                )}
              >
                {isChecked ? (
                  <CheckSquare className="h-4.5 w-4.5 shrink-0 text-accent-green" aria-hidden="true" />
                ) : (
                  <Square className="h-4.5 w-4.5 shrink-0 text-ink-muted" aria-hidden="true" />
                )}
                <span className={cn(isChecked && "line-through text-ink-muted")}>{item}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
