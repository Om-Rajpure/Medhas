import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonExperienceClient, type LessonNavLink } from "@/components/learning/LessonExperienceClient";
import { TopicOverviewClient } from "@/components/learning/TopicOverviewClient";
import { MdxContent } from "@/components/mdx/MdxContent";
import { VideoEmbed } from "@/components/mdx/EducationalBlocks";
import {
  getAdjacentLessons,
  getAdjacentTopics,
  getContentSnapshot,
  getPublishedLesson,
  getTechnologyBySlug,
  getTopicBySlug,
} from "@/lib/content/discovery";

export function generateStaticParams() {
  const snapshot = getContentSnapshot();
  const lessonParams = snapshot.publishedLessons.map((lesson) => ({
    slug: lesson.frontmatter.technology,
    lesson: lesson.frontmatter.slug,
  }));
  const topicParams = snapshot.publishedTopics.map((topic) => ({
    slug: topic.technology,
    lesson: topic.slug,
  }));
  return [...topicParams, ...lessonParams];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; lesson: string }>;
}): Promise<Metadata> {
  const { slug, lesson: lessonSlug } = await params;
  const tech = getTechnologyBySlug(slug);
  const topic = getTopicBySlug(slug, lessonSlug);

  if (topic && tech) {
    return {
      title: `Topic ${topic.topicNumber}: ${topic.title} · ${tech.name}`,
      description: topic.description,
      alternates: {
        canonical: `/technologies/${tech.slug}/${topic.slug}`,
      },
      openGraph: {
        type: "article",
        title: `Topic ${topic.topicNumber}: ${topic.title} | MEDHAS`,
        description: topic.description,
      },
    };
  }

  const lesson = getPublishedLesson(slug, lessonSlug);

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
  if (target) {
    const tech = snapshot.technologyMap.get(target.frontmatter.technology);
    return {
      id: target.id,
      title: target.frontmatter.title,
      href: `/technologies/${target.frontmatter.technology}/${target.frontmatter.slug}`,
      technologyName: tech?.name ?? target.frontmatter.technology,
      duration: target.frontmatter.duration,
    };
  }

  const targetTopic = snapshot.topicMap.get(lessonId);
  if (targetTopic) {
    const tech = snapshot.technologyMap.get(targetTopic.technology);
    return {
      id: targetTopic.id,
      title: `Topic ${targetTopic.topicNumber}: ${targetTopic.title}`,
      href: `/technologies/${targetTopic.technology}/${targetTopic.slug}`,
      technologyName: tech?.name ?? targetTopic.technology,
      duration: targetTopic.duration,
    };
  }

  const targetSection = snapshot.sectionMap.get(lessonId);
  if (targetSection) {
    const tech = snapshot.technologyMap.get(targetSection.technology);
    return {
      id: targetSection.id,
      title: `Section ${targetSection.sectionNumber}: ${targetSection.title}`,
      href: `/technologies/${targetSection.technology}/${targetSection.parentTopicSlug}/${targetSection.slug}`,
      technologyName: tech?.name ?? targetSection.technology,
      duration: targetSection.duration,
    };
  }

  return null;
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ slug: string; lesson: string }>;
}) {
  const { slug, lesson: lessonSlug } = await params;
  const tech = getTechnologyBySlug(slug);
  const topic = getTopicBySlug(slug, lessonSlug);

  if (topic && tech) {
    const { previous: previousTopic, next: nextTopic } = getAdjacentTopics(slug, lessonSlug);

    return (
      <TopicOverviewClient
        topic={{
          topicId: topic.id,
          topicNumber: topic.topicNumber,
          title: topic.title,
          description: topic.description,
          technologySlug: tech.slug,
          technologyName: tech.name,
          category: topic.category,
          difficulty: topic.difficulty,
          duration: topic.duration,
          learningObjectives: topic.learningObjectives,
          sections: topic.sections.map((sec) => ({
            id: sec.id,
            slug: sec.slug,
            sectionNumber: sec.sectionNumber,
            order: sec.order,
            title: sec.title,
            description: sec.description,
            duration: sec.duration,
            href: `/technologies/${tech.slug}/${topic.slug}/${sec.slug}`,
          })),
          previousTopic: previousTopic
            ? {
                id: previousTopic.id,
                topicNumber: previousTopic.topicNumber,
                title: previousTopic.title,
                href: `/technologies/${tech.slug}/${previousTopic.slug}`,
                duration: previousTopic.duration,
              }
            : null,
          nextTopic: nextTopic
            ? {
                id: nextTopic.id,
                topicNumber: nextTopic.topicNumber,
                title: nextTopic.title,
                href: `/technologies/${tech.slug}/${nextTopic.slug}`,
                duration: nextTopic.duration,
              }
            : null,
        }}
      />
    );
  }

  const lesson = getPublishedLesson(slug, lessonSlug);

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

  const topicNumber =
    lesson.frontmatter.topicNumber ?? String(lesson.frontmatter.order).padStart(2, "0");

  const availableTopics = tech.lessons.map((item) => ({
    id: item.id,
    topicNumber:
      item.frontmatter.topicNumber ?? String(item.frontmatter.order).padStart(2, "0"),
    title: item.frontmatter.title,
    href: `/technologies/${tech.slug}/${item.frontmatter.slug}`,
  }));

  return (
    <LessonExperienceClient
      meta={{
        lessonId: lesson.id,
        href: `/technologies/${tech.slug}/${lesson.frontmatter.slug}`,
        topicNumber,
        title: lesson.frontmatter.title,
        description: lesson.frontmatter.description,
        technologySlug: tech.slug,
        technologyName: tech.name,
        category: lesson.frontmatter.category,
        difficulty: lesson.frontmatter.difficulty,
        duration: lesson.frontmatter.duration,
        tags: lesson.frontmatter.tags,
        headings: lesson.headings,
        sections: lesson.sections,
        availableTopics,
        examTakeaways: lesson.frontmatter.examTakeaways,
        trackLessonIds: tech.lessons.map((l) => l.id),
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
