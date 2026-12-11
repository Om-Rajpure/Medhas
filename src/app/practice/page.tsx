import { PracticeArenaClient } from "@/components/learning/PracticeArenaClient";

export const metadata = {
  title: "Practice Arena",
  description: "Topic-based quizzes, instant explanations, and interview checks on MEDHAS.",
};

export default function PracticePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 max-w-2xl">
        <p className="text-xs font-bold tracking-wider text-brand-orange uppercase">
          Practice &amp; Self-Check
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-ink">Practice Arena</h1>
        <p className="mt-2 text-base text-ink-muted">
          Test SQL, Python, NumPy, Pandas, and Machine Learning concepts with instant feedback,
          explanations, and incorrect-answer review.
        </p>
      </div>

      <PracticeArenaClient />
    </div>
  );
}
