import Link from "next/link";
import { ArrowRight, CheckCircle2, Map as MapIcon } from "lucide-react";
import { getContentSnapshot } from "@/lib/content/discovery";

export const metadata = {
  title: "Roadmaps",
  description: "Structured Data Science, SQL, Python, and AI learning sequences on MEDHAS.",
};

interface RoadmapTrack {
  id: string;
  title: string;
  goal: string;
  techSlugs: string[];
}

const ROADMAPS: RoadmapTrack[] = [
  {
    id: "data-analytics-sql-bi",
    title: "Data Querying & Analytics Path",
    goal: "Go from relational table thinking to SQL joins, PL/SQL routines, and Power BI dashboards.",
    techSlugs: ["sql", "plsql", "power-bi"],
  },
  {
    id: "python-data-science-core",
    title: "Python & Data Science Core",
    goal: "Master Python iteration, vectorized NumPy arrays, tabular Pandas workflows, and statistical intuition.",
    techSlugs: ["python", "numpy", "pandas", "statistics"],
  },
  {
    id: "machine-learning-and-ai",
    title: "Machine Learning & Generative AI Path",
    goal: "Progress from regression & decision trees to Scikit-learn pipelines, deep learning, and LLMs.",
    techSlugs: ["machine-learning", "scikit-learn", "deep-learning", "generative-ai"],
  },
];

export default function RoadmapsPage() {
  const snapshot = getContentSnapshot();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-bold tracking-wider text-brand-orange uppercase">
          Guided Sequences
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-ink">Learning Roadmaps</h1>
        <p className="mt-2 text-base text-ink-muted">
          Follow structured technology sequences with prerequisite awareness instead of guessing what
          to study next.
        </p>
      </div>

      <div className="mt-8 space-y-6">
        {ROADMAPS.map((roadmap, roadmapIdx) => (
          <section
            key={roadmap.id}
            aria-labelledby={`roadmap-${roadmap.id}`}
            className="rounded-2xl border border-border-warm bg-surface p-5 shadow-2xs sm:p-7"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-brand-orange uppercase">
              <MapIcon className="h-4 w-4" aria-hidden="true" />
              <span>Track 0{roadmapIdx + 1}</span>
            </div>
            <h2 id={`roadmap-${roadmap.id}`} className="mt-1 text-xl font-extrabold text-ink">
              {roadmap.title}
            </h2>
            <p className="mt-1.5 text-sm text-ink-muted">{roadmap.goal}</p>

            <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {roadmap.techSlugs.map((slug, stepIdx) => {
                const tech = snapshot.technologyMap.get(slug);
                if (!tech) return null;
                return (
                  <li key={slug}>
                    <Link
                      href={`/technologies/${tech.slug}`}
                      className="group flex h-full flex-col justify-between rounded-xl border border-border-warm bg-canvas p-4 transition-colors hover:border-brand-orange/50 hover:bg-surface"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-brand-orange">
                            Step {stepIdx + 1}
                          </span>
                          <span className="font-mono text-[11px] text-ink-muted">
                            {tech.lessonCount} {tech.lessonCount === 1 ? "lesson" : "lessons"}
                          </span>
                        </div>
                        <h3 className="mt-1.5 text-base font-extrabold text-ink group-hover:text-brand-orange">
                          {tech.name}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                          {tech.roadmapNote ?? tech.description}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-border-warm/70 pt-2.5 text-xs font-semibold text-ink">
                        <span className="inline-flex items-center gap-1 text-accent-green">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{tech.lessonCount > 0 ? "Lessons live" : "Track ready"}</span>
                        </span>
                        <ArrowRight
                          className="h-3.5 w-3.5 text-ink-muted group-hover:text-brand-orange"
                          aria-hidden="true"
                        />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
