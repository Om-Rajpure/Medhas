import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { getContentSnapshot } from "@/lib/content/discovery";

export const metadata = {
  title: "Technologies",
  description:
    "Browse SQL, PL/SQL, Python, NumPy, Pandas, Statistics, Power BI, Machine Learning, and AI tracks on MEDHAS.",
};

export default function TechnologiesPage() {
  const snapshot = getContentSnapshot();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-bold tracking-wider text-brand-orange uppercase">
          Technology Directory
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-ink">Explore Learning Tracks</h1>
        <p className="mt-2 text-base text-ink-muted">
          {snapshot.technologies.length} structured technology tracks,{" "}
          {snapshot.publishedTopics.length} topics ({snapshot.publishedSections.length} sections),
          and {snapshot.publishedLessons.length} standalone interactive lessons.
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {snapshot.technologies.map((tech) => (
          <Link
            key={tech.slug}
            href={`/technologies/${tech.slug}`}
            className="group flex flex-col justify-between rounded-2xl border border-border-warm bg-surface p-5 transition-all hover:-translate-y-0.5 hover:border-brand-orange/50 hover:shadow-sm"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-block rounded-lg border border-border-warm bg-canvas px-2.5 py-1 font-mono text-xs font-semibold text-ink-muted">
                  {tech.category}
                </span>
                <span className="font-mono text-xs font-bold text-ink">
                  {tech.topicCount > 0
                    ? `${tech.topicCount} topics · ${tech.sectionCount} sections`
                    : `${tech.lessonCount} ${tech.lessonCount === 1 ? "lesson" : "lessons"}`}
                </span>
              </div>
              <h2 className="mt-3 text-xl font-bold text-ink group-hover:text-brand-orange">
                {tech.name}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{tech.description}</p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-border-warm/70 pt-3 text-xs">
              <span className="inline-flex items-center gap-1 text-ink-muted">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{tech.totalDurationMinutes} min total</span>
              </span>
              <span className="inline-flex items-center gap-1 font-bold text-brand-orange">
                <span>Explore</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
