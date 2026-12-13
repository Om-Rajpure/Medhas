import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  Clock,
  Code2,
  Compass,
  Layers,
  Search,
  Sparkles,
  Zap,
} from "lucide-react";
import { OfficialBrandBanner } from "@/components/layout/BrandLogo";
import { DifficultyBadge } from "@/components/learning/DifficultyBadge";
import {
  HomeDashboardClient,
  type LessonSummaryCard,
} from "@/components/learning/HomeDashboardClient";
import { SITE_CONFIG } from "@/config/site";
import { getContentSnapshot } from "@/lib/content/discovery";
import { cn } from "@/lib/utils";
import type { AccentTone } from "@/types/content";

const accentStyles: Record<AccentTone, { badge: string; dot: string }> = {
  orange: {
    badge: "bg-brand-orange-tint text-brand-orange border-brand-orange/25",
    dot: "bg-brand-orange",
  },
  blue: {
    badge: "bg-accent-blue-soft text-accent-blue border-accent-blue/25",
    dot: "bg-accent-blue",
  },
  green: {
    badge: "bg-accent-green-soft text-accent-green border-accent-green/25",
    dot: "bg-accent-green",
  },
  purple: {
    badge: "bg-accent-purple-soft text-accent-purple border-accent-purple/25",
    dot: "bg-accent-purple",
  },
  amber: {
    badge: "bg-accent-amber-soft text-accent-amber border-accent-amber/30",
    dot: "bg-accent-amber",
  },
};

export default function HomePage() {
  const snapshot = getContentSnapshot();
  const lessonLookup: Record<string, LessonSummaryCard> = {};

  for (const lesson of snapshot.publishedLessons) {
    const tech = snapshot.technologyMap.get(lesson.frontmatter.technology);
    lessonLookup[lesson.id] = {
      id: lesson.id,
      title: lesson.frontmatter.title,
      href: `/technologies/${lesson.frontmatter.technology}/${lesson.frontmatter.slug}`,
      technologyName: tech?.name ?? lesson.frontmatter.technology,
      duration: lesson.frontmatter.duration,
    };
  }

  for (const section of snapshot.publishedSections) {
    const tech = snapshot.technologyMap.get(section.technology);
    const topic = snapshot.topicMap.get(section.parentTopicId);
    lessonLookup[section.id] = {
      id: section.id,
      title: topic
        ? `Topic ${topic.topicNumber} · ${section.sectionNumber}. ${section.title}`
        : section.title,
      href: `/technologies/${section.technology}/${section.parentTopicSlug}/${section.slug}`,
      technologyName: tech?.name ?? section.technology,
      duration: section.duration,
    };
  }

  const totalPublishedUnits =
    snapshot.publishedLessons.length + snapshot.publishedSections.length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      {/* Editorial Hero */}
      <section
        aria-labelledby="hero-heading"
        className="grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-8"
      >
        <div className="min-w-0 lg:col-span-7">
          <div className="inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-0.5 rounded-2xl border border-border-warm bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink-muted shadow-2xs sm:rounded-full">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-brand-orange" aria-hidden="true" />
              <span>{SITE_CONFIG.tagline}</span>
            </span>
            <span aria-hidden="true" className="hidden text-border-warm sm:inline">
              ·
            </span>
            <span className="whitespace-nowrap">
              {snapshot.publishedTopics.length} Topics · {totalPublishedUnits} Interactive Units
            </span>
          </div>

          <h1
            id="hero-heading"
            className="mt-4 text-[clamp(1.75rem,5vw,2.625rem)] leading-[1.15] font-extrabold tracking-tight text-ink"
          >
            Master complex technical concepts through{" "}
            <span className="text-brand-orange">visual intuition</span> and hands-on practice.
          </h1>

          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-ink-muted sm:text-lg">
            Built for beginners, exam revision, and interview preparation across SQL, Python,
            Data Science, Machine Learning, and AI — without bloated LMS clutter.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Link
              href="/technologies"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-orange px-5 py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-brand-orange-hover"
            >
              <Compass className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              <span>Explore Technologies</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>

            <Link
              href="/roadmaps"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border-warm bg-surface px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-brand-orange/50 hover:text-brand-orange"
            >
              <Layers className="h-4.5 w-4.5 shrink-0 text-accent-blue" aria-hidden="true" />
              <span>View Learning Roadmaps</span>
            </Link>

            <Link
              href="/search"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border-warm bg-canvas px-4 py-3 text-sm font-semibold text-ink-muted transition-colors hover:bg-surface hover:text-ink lg:hidden"
            >
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Search Concepts</span>
            </Link>
          </div>
        </div>

        <div className="min-w-0 lg:col-span-5">
          <div className="rounded-2xl border border-border-warm bg-surface p-3.5 shadow-xs sm:p-5">
            <OfficialBrandBanner />
            <div className="mt-3.5 grid grid-cols-1 gap-3 text-left min-[480px]:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div className="flex h-full min-w-0 flex-col rounded-xl border border-border-warm bg-canvas p-3.5">
                <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-ink-muted uppercase">
                  <BookOpenCheck className="h-3.5 w-3.5 shrink-0 text-brand-orange" aria-hidden="true" />
                  <span>Learning Modes</span>
                </p>
                <p className="mt-1.5 text-sm font-bold text-ink">Understand &amp; Revise</p>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                  Switch between deep clarity and exam notes.
                </p>
              </div>
              <div className="flex h-full min-w-0 flex-col rounded-xl border border-border-warm bg-canvas p-3.5">
                <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-ink-muted uppercase">
                  <Compass className="h-3.5 w-3.5 shrink-0 text-accent-blue" aria-hidden="true" />
                  <span>Tracks Covered</span>
                </p>
                <p className="mt-1.5 text-sm font-bold text-ink">
                  {snapshot.technologies.length} Technologies
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                  SQL, Python, NumPy, Pandas, ML &amp; more.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Genuine Local Progress, Continue Learning & Bookmarks */}
      <HomeDashboardClient
        totalPublishedLessons={totalPublishedUnits}
        lessonLookup={lessonLookup}
      />

      {/* Two-Mode Learning Feature Strip */}
      <section aria-labelledby="how-medhas-teaches" className="mt-10">
        <div className="rounded-2xl border border-border-warm bg-surface p-5 sm:p-7">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold tracking-wider text-brand-orange uppercase">
                Built for Real Understanding
              </p>
              <h2 id="how-medhas-teaches" className="mt-1 text-xl font-bold text-ink sm:text-2xl">
                One concept engine, two focused ways to study
              </h2>
            </div>
            <Link
              href="/practice"
              className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-accent-blue hover:underline"
            >
              <span>Try Practice Arena</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-accent-blue/20 bg-accent-blue-soft/60 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-accent-blue">
                <BookOpenCheck className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                <span>Understand Completely</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-ink">
                Plain-language explanations, real-world analogies, step-by-step diagrams, and
                worked code samples built for zero-confusion clarity.
              </p>
            </div>

            <div className="rounded-xl border border-accent-amber/30 bg-accent-amber-soft/70 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-ink">
                <Zap className="h-4.5 w-4.5 shrink-0 text-accent-amber" aria-hidden="true" />
                <span>Revise for Exams</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-ink">
                Crisp definitions, syntax cheat sheets, common pitfalls, and placement-ready
                interview questions when time is short.
              </p>
            </div>

            <div className="rounded-xl border border-accent-green/25 bg-accent-green-soft/60 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-accent-green">
                <Code2 className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                <span>Experiment Interactively</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-ink">
                Purpose-built visualizers for SQL joins, Python loops, NumPy arrays, Pandas
                DataFrames, and Machine Learning intuition.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Recently Published Lessons */}
      <section aria-labelledby="recent-lessons-heading" className="mt-10 sm:mt-12">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="recent-lessons-heading" className="text-xl font-bold text-ink sm:text-2xl">
              Recently Added Lessons
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Jump directly into interactive concepts ready to study and experiment with.
            </p>
          </div>
          <Link
            href="/search"
            className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-brand-orange hover:text-brand-orange-hover"
          >
            <span>Filter all lessons</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {snapshot.recentLessons.slice(0, 6).map((lesson) => {
            const tech = snapshot.technologyMap.get(lesson.frontmatter.technology);
            return (
              <Link
                key={lesson.id}
                href={`/technologies/${lesson.frontmatter.technology}/${lesson.frontmatter.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-border-warm bg-surface p-4 transition-all hover:-translate-y-0.5 hover:border-brand-orange/45 hover:shadow-xs"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-brand-orange">
                      {tech?.name ?? lesson.frontmatter.technology}
                    </span>
                    <DifficultyBadge difficulty={lesson.frontmatter.difficulty} />
                  </div>
                  <h3 className="mt-2.5 text-base font-extrabold text-ink group-hover:text-brand-orange">
                    {lesson.frontmatter.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                    {lesson.frontmatter.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-border-warm/70 pt-3 text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{lesson.frontmatter.duration} min</span>
                  </span>
                  <span className="font-semibold text-ink group-hover:text-brand-orange">
                    Open &rarr;
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Technology Spectrum */}
      <section aria-labelledby="technology-tracks" className="mt-10 sm:mt-12">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="technology-tracks" className="text-xl font-bold text-ink sm:text-2xl">
              Technology Tracks
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Automatically synced from published repository content.
            </p>
          </div>
          <Link
            href="/technologies"
            className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-brand-orange hover:text-brand-orange-hover"
          >
            <span>Browse all {snapshot.technologies.length} tracks</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {snapshot.technologies.slice(0, 9).map((tech) => {
            const style = accentStyles[tech.accent];
            return (
              <Link
                key={tech.slug}
                href={`/technologies/${tech.slug}`}
                className="group flex min-w-0 flex-col justify-between rounded-2xl border border-border-warm bg-surface p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-orange/45 hover:shadow-sm"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold",
                        style.badge,
                      )}
                    >
                      <span className={cn("h-1.5 w-1.5 rounded-full", style.dot)} aria-hidden="true" />
                      {tech.shortLabel}
                    </span>
                    <span className="font-mono text-xs font-medium text-ink-muted">
                      {tech.topicCount > 0
                        ? `${tech.topicCount} topics · ${tech.sectionCount} sections`
                        : `${tech.lessonCount} ${tech.lessonCount === 1 ? "lesson" : "lessons"}`}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold text-ink transition-colors group-hover:text-brand-orange">
                    {tech.name}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">{tech.description}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-border-warm/70 pt-3 text-xs font-semibold text-ink-muted">
                  <span>{tech.category}</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-orange"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
