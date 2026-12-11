import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonExperienceClient, type LessonNavLink } from "@/components/learning/LessonExperienceClient";
import { MdxContent } from "@/components/mdx/MdxContent";
import { VideoEmbed } from "@/components/mdx/EducationalBlocks";
import {
  getAdjacentLessons,
  getContentSnapshot,
  getPublishedLesson,
  getTechnologyBySlug,
} from "@/lib/content/discovery";

export function generateStaticParams() {
  return getContentSnapshot().publishedLessons.map((lesson) => ({
    slug: lesson.frontmatter.technology,
    lesson: lesson.frontmatter.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; lesson: string }>;
}): Promise<Metadata> {
  const { slug, lesson: lessonSlug } = await params;
  const lesson = getPublishedLesson(slug, lessonSlug);
  const tech = getTechnologyBySlug(slug);

  if (!lesson || !tech) {
    return { title: "Lesson Not Found" };
  }

  return {
    title: `${lesson.frontmatter.title} · ${tech.name}`,
    description: lesson.frontmatter.description,
    alternates: {
      canonical: `/technologies/${tech.slug}/${lesson.frontmatter.slug}`,
    },
    openGraph: {
      type: "article",
      title: `${lesson.frontmatter.title} | MEDHAS`,
      description: lesson.frontmatter.description,
      publishedTime: lesson.frontmatter.publishedAt,
      modifiedTime: lesson.frontmatter.updatedAt ?? lesson.frontmatter.publishedAt,
    },
  };
}

function toNavLink(lessonId: string): LessonNavLink | null {
  const snapshot = getContentSnapshot();
  const target = snapshot.lessonMap.get(lessonId);
  if (!target) return null;
  const tech = snapshot.technologyMap.get(target.frontmatter.technology);
  return {
    id: target.id,
    title: target.frontmatter.title,
    href: `/technologies/${target.frontmatter.technology}/${target.frontmatter.slug}`,
    technologyName: tech?.name ?? target.frontmatter.technology,
    duration: target.frontmatter.duration,
  };
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ slug: string; lesson: string }>;
}) {
  const { slug, lesson: lessonSlug } = await params;
  const lesson = getPublishedLesson(slug, lessonSlug);
  const tech = getTechnologyBySlug(slug);

  if (!lesson || !tech) {
    notFound();
  }

  const { previous, next } = getAdjacentLessons(slug, lessonSlug);

  const prerequisites = (lesson.frontmatter.prerequisites ?? [])
    .map(toNavLink)
    .filter((item): item is LessonNavLink => item !== null);

  const relatedLessons = (lesson.frontmatter.relatedLessons ?? [])
    .map(toNavLink)
    .filter((item): item is LessonNavLink => item !== null);

  return (
    <LessonExperienceClient
      meta={{
        lessonId: lesson.id,
        href: `/technologies/${tech.slug}/${lesson.frontmatter.slug}`,
        title: lesson.frontmatter.title,
        description: lesson.frontmatter.description,
        technologySlug: tech.slug,
        technologyName: tech.name,
        category: lesson.frontmatter.category,
        difficulty: lesson.frontmatter.difficulty,
        duration: lesson.frontmatter.duration,
        tags: lesson.frontmatter.tags,
        headings: lesson.headings,
        examTakeaways: lesson.frontmatter.examTakeaways,
        prerequisites,
        relatedLessons,
        previousLesson: previous
          ? {
              id: previous.id,
              title: previous.frontmatter.title,
              href: `/technologies/${tech.slug}/${previous.frontmatter.slug}`,
              technologyName: tech.name,
              duration: previous.frontmatter.duration,
            }
          : null,
        nextLesson: next
          ? {
              id: next.id,
              title: next.frontmatter.title,
              href: `/technologies/${tech.slug}/${next.frontmatter.slug}`,
              technologyName: tech.name,
              duration: next.frontmatter.duration,
            }
          : null,
      }}
    >
      {lesson.frontmatter.videoUrl && (
        <VideoEmbed url={lesson.frontmatter.videoUrl} title={lesson.frontmatter.title} />
      )}
      <MdxContent source={lesson.content} />
    </LessonExperienceClient>
  );
}
