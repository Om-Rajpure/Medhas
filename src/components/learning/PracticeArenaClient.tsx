"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, RotateCcw, Trophy, XCircle } from "lucide-react";
import { DifficultyBadge } from "@/components/learning/DifficultyBadge";
import { PRACTICE_QUIZZES, type QuizSet } from "@/data/quizzes";
import { useLearnerProgress } from "@/hooks/useLearnerProgress";
import { cn } from "@/lib/utils";

export function PracticeArenaClient() {
  const { store, saveQuizResult } = useLearnerProgress();
  const [activeQuiz, setActiveQuiz] = useState<QuizSet>(PRACTICE_QUIZZES[0]!);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [checkedQuestions, setCheckedQuestions] = useState<Record<string, boolean>>({});
  const [finished, setFinished] = useState(false);

  const currentQuestion = activeQuiz.questions[questionIndex] ?? activeQuiz.questions[0]!;
  const chosenOption = selectedAnswers[currentQuestion.id];
  const isChecked = Boolean(checkedQuestions[currentQuestion.id]);
  const isCorrect = isChecked && chosenOption === currentQuestion.correctIndex;

  const summary = useMemo(() => {
    const incorrect = activeQuiz.questions.filter(
      (q) => selectedAnswers[q.id] !== q.correctIndex,
    );
    return {
      score: activeQuiz.questions.length - incorrect.length,
      total: activeQuiz.questions.length,
      incorrect,
    };
  }, [activeQuiz, selectedAnswers]);

  const selectQuiz = (quiz: QuizSet) => {
    setActiveQuiz(quiz);
    setQuestionIndex(0);
    setSelectedAnswers({});
    setCheckedQuestions({});
    setFinished(false);
  };

  const handleFinish = () => {
    setFinished(true);
    saveQuizResult({
      quizId: activeQuiz.id,
      technology: activeQuiz.technology,
      score: summary.score,
      total: summary.total,
      incorrectQuestionIds: summary.incorrect.map((q) => q.id),
    });
  };

  const handleRetry = () => {
    setQuestionIndex(0);
    setSelectedAnswers({});
    setCheckedQuestions({});
    setFinished(false);
  };

  return (
    <div className="space-y-6">
      {/* Quiz Selector */}
      <div className="grid gap-3 md:grid-cols-3">
        {PRACTICE_QUIZZES.map((quiz) => {
          const isSelected = quiz.id === activeQuiz.id;
          return (
            <button
              key={quiz.id}
              type="button"
              onClick={() => selectQuiz(quiz)}
              className={cn(
                "flex flex-col justify-between rounded-2xl border p-4 text-left transition-all",
                isSelected
                  ? "border-brand-orange bg-brand-orange-tint/45 shadow-2xs"
                  : "border-border-warm bg-surface hover:border-brand-orange/45",
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-brand-orange uppercase">
                    {quiz.technologyName}
                  </span>
                  <DifficultyBadge difficulty={quiz.difficulty} />
                </div>
                <h2 className="mt-2 text-base font-extrabold text-ink">{quiz.title}</h2>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">{quiz.description}</p>
              </div>
              <p className="mt-3 font-mono text-[11px] font-semibold text-ink-muted">
                {quiz.questions.length} questions
              </p>
            </button>
          );
        })}
      </div>

      {/* Active Quiz Panel */}
      {!finished ? (
        <section
          aria-label={activeQuiz.title}
          className="rounded-2xl border border-border-warm bg-surface p-5 shadow-2xs sm:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold tracking-wider text-brand-orange uppercase">
                {currentQuestion.topic}
              </span>
              <p className="text-xs text-ink-muted">
                Question {questionIndex + 1} of {activeQuiz.questions.length}
              </p>
            </div>
            <DifficultyBadge difficulty={currentQuestion.difficulty} />
          </div>

          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-subtle">
            <div
              className="h-full rounded-full bg-brand-orange transition-all duration-200"
              style={{
                width: `${((questionIndex + 1) / activeQuiz.questions.length) * 100}%`,
              }}
            />
          </div>

          <h3 className="mt-5 text-lg font-extrabold text-ink sm:text-xl">
            {currentQuestion.prompt}
          </h3>

          <div className="mt-4 space-y-2.5" role="radiogroup" aria-label={currentQuestion.prompt}>
            {currentQuestion.options.map((opt, idx) => {
              const selected = chosenOption === idx;
              const rightOpt = isChecked && idx === currentQuestion.correctIndex;
              const wrongChosen = isChecked && selected && idx !== currentQuestion.correctIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={isChecked}
                  onClick={() =>
                    setSelectedAnswers((prev) => ({ ...prev, [currentQuestion.id]: idx }))
                  }
                  className={cn(
                    "flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors",
                    rightOpt
                      ? "border-accent-green bg-accent-green-soft text-ink"
                      : wrongChosen
                        ? "border-accent-red bg-accent-red-soft text-ink"
                        : selected
                          ? "border-brand-orange bg-brand-orange-tint/70 text-ink"
                          : "border-border-warm bg-canvas text-ink hover:border-brand-orange/45",
                  )}
                >
                  <span>{opt}</span>
                  {rightOpt && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-accent-green" aria-hidden="true" />
                  )}
                  {wrongChosen && (
                    <XCircle className="h-5 w-5 shrink-0 text-accent-red" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>

          {isChecked && (
            <div
              role="status"
              className={cn(
                "mt-4 rounded-xl border p-4 text-sm leading-relaxed",
                isCorrect
                  ? "border-accent-green/35 bg-accent-green-soft text-ink"
                  : "border-accent-red/35 bg-accent-red-soft text-ink",
              )}
            >
              <p className="font-bold">
                {isCorrect ? "Correct Answer" : "Incorrect — Review Explanation"}
              </p>
              <p className="mt-1">{currentQuestion.explanation}</p>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            {!isChecked ? (
              <button
                type="button"
                disabled={chosenOption === undefined}
                onClick={() =>
                  setCheckedQuestions((prev) => ({ ...prev, [currentQuestion.id]: true }))
                }
                className="inline-flex min-h-11 items-center rounded-xl bg-brand-orange px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-orange-hover disabled:cursor-not-allowed disabled:opacity-45"
              >
                Check Answer
              </button>
            ) : questionIndex < activeQuiz.questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setQuestionIndex((i) => i + 1)}
                className="inline-flex min-h-11 items-center rounded-xl bg-brand-orange px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-orange-hover"
              >
                Next Question
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent-green px-5 py-2.5 text-sm font-bold text-white hover:opacity-95"
              >
                <Trophy className="h-4 w-4" aria-hidden="true" />
                <span>Finish &amp; Review Score</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-4 py-2 text-xs font-semibold text-ink-muted hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Restart Quiz</span>
            </button>
          </div>
        </section>
      ) : (
        <section
          aria-label="Quiz Results Summary"
          className="rounded-2xl border border-border-warm bg-surface p-5 shadow-2xs sm:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-wider text-brand-orange uppercase">
                Quiz Completed · Saved Locally
              </p>
              <h3 className="mt-1 text-2xl font-extrabold text-ink">
                You scored {summary.score} out of {summary.total} (
                {Math.round((summary.score / summary.total) * 100)}%)
              </h3>
            </div>
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-orange px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-orange-hover"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Retry Quiz</span>
            </button>
          </div>

          {summary.incorrect.length === 0 ? (
            <div className="mt-5 rounded-xl border border-accent-green/35 bg-accent-green-soft p-4 text-sm font-semibold text-ink">
              Clean sweep! Every question in {activeQuiz.title} was answered accurately.
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              <h4 className="text-sm font-extrabold text-ink">
                Incorrect Answer Review ({summary.incorrect.length})
              </h4>
              {summary.incorrect.map((q) => {
                const userIdx = selectedAnswers[q.id];
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-accent-red/30 bg-accent-red-soft/50 p-4 text-sm"
                  >
                    <p className="font-bold text-ink">{q.prompt}</p>
                    <p className="mt-1.5 text-xs text-accent-red">
                      Your answer: {userIdx !== undefined ? q.options[userIdx] : "No selection"}
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-accent-green">
                      Correct answer: {q.options[q.correctIndex]}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-ink">{q.explanation}</p>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Recent Attempts History */}
      {store.quizResults.length > 0 && (
        <section aria-label="Recent Quiz Attempts" className="rounded-2xl border border-border-warm bg-surface p-5">
          <h3 className="text-sm font-extrabold text-ink">Recent Browser Quiz Attempts</h3>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {store.quizResults.slice(0, 6).map((attempt, idx) => (
              <div
                key={`${attempt.quizId}-${attempt.attemptedAt}-${idx}`}
                className="rounded-xl border border-border-warm bg-canvas p-3 text-xs"
              >
                <p className="font-mono font-bold text-brand-orange uppercase">
                  {attempt.technology}
                </p>
                <p className="mt-0.5 font-bold text-ink">
                  Score: {attempt.score} / {attempt.total}
                </p>
                <p className="mt-0.5 text-ink-muted">
                  {new Date(attempt.attemptedAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
