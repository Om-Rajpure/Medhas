import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Clock } from "lucide-react";
import { TechnologyDetailClient } from "@/components/learning/TechnologyDetailClient";
import { getContentSnapshot, getTechnologyBySlug } from "@/lib/content/discovery";

export function generateStaticParams() {
  return getContentSnapshot().technologies.map((tech) => ({ slug: tech.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tech = getTechnologyBySlug(slug);
  if (!tech) {
    return { title: "Technology Not Found" };
  }

  return {
    title: `${tech.name} Track`,
    description: tech.description,
    alternates: {
      canonical: `/technologies/${tech.slug}`,
    },
  };
}

export default async function TechnologyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tech = getTechnologyBySlug(slug);

  if (!tech) {
    notFound();
  }

  const starterTopic = tech.topics[0] ?? null;
  const starterLesson =
    (tech.recommendedStartSlug
      ? tech.lessons.find((l) => l.frontmatter.slug === tech.recommendedStartSlug)
      : null) ?? tech.lessons[0] ?? null;

  const starterHref = starterTopic
    ? `/technologies/${tech.slug}/${starterTopic.slug}`
    : starterLesson
      ? `/technologies/${tech.slug}/${starterLesson.frontmatter.slug}`
      : null;
  const starterTitle = starterTopic
    ? `Topic ${starterTopic.topicNumber}: ${starterTopic.title}`
    : starterLesson?.frontmatter.title ?? null;

  return (
    <div className="mx-auto max-w-5xl px-3.5 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Link
        href="/technologies"
        className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-ink-muted hover:text-brand-orange"
      >
        <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>All Technologies</span>
      </Link>

      <header className="mt-4 rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg border border-border-warm bg-canvas px-2.5 py-1 font-mono text-xs font-semibold text-ink-muted">
            {tech.category}
          </span>
          {tech.topicCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-brand-orange/30 bg-brand-orange-tint px-2.5 py-1 font-mono text-xs font-semibold text-brand-orange">
              <span>
                {tech.topicCount} {tech.topicCount === 1 ? "topic" : "topics"} · {tech.sectionCount}{" "}
                {tech.sectionCount === 1 ? "section" : "sections"}
              </span>
            </span>
          )}
          {tech.lessonCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-border-warm bg-canvas px-2.5 py-1 font-mono text-xs font-semibold text-ink">
              <BookOpen className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
              <span>
                {tech.lessonCount} {tech.lessonCount === 1 ? "lesson" : "lessons"}
              </span>
            </span>
          )}
          <span className="inline-flex items-center gap-1 rounded-lg border border-border-warm bg-canvas px-2.5 py-1 font-mono text-xs text-ink-muted">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{tech.totalDurationMinutes} min</span>
          </span>
        </div>

        <h1 className="mt-3 text-3xl font-extrabold text-ink sm:text-4xl">{tech.name}</h1>
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-ink-muted">
          {tech.description}
        </p>

        {starterHref && starterTitle && (
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              href={starterHref}
              className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-xl bg-brand-orange px-4 py-2.5 text-left text-sm font-bold text-white transition-colors hover:bg-brand-orange-hover sm:px-5"
            >
              <span className="min-w-0 break-words">Start with: {starterTitle}</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        )}
      </header>

      <TechnologyDetailClient
        techSlug={tech.slug}
        topics={tech.topics.map((topic) => ({
          id: topic.id,
          slug: topic.slug,
          topicNumber: topic.topicNumber,
          title: topic.title,
          description: topic.description,
          category: topic.category,
          difficulty: topic.difficulty,
          duration: topic.duration,
          sectionIds: topic.sections.map((s) => s.id),
        }))}
        lessons={tech.lessons.map((lesson) => ({
          id: lesson.id,
          slug: lesson.frontmatter.slug,
          title: lesson.frontmatter.title,
          description: lesson.frontmatter.description,
          category: lesson.frontmatter.category,
          difficulty: lesson.frontmatter.difficulty,
          duration: lesson.frontmatter.duration,
          order: lesson.frontmatter.order,
          tags: lesson.frontmatter.tags,
        }))}
      />
    </div>
  );
}
