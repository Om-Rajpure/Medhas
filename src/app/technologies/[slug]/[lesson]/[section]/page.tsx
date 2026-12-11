import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SectionExperienceClient } from "@/components/learning/SectionExperienceClient";
import { MdxContent } from "@/components/mdx/MdxContent";
import {
  getAdjacentTopics,
  getAdjacentTopicSections,
  getContentSnapshot,
  getTechnologyBySlug,
  getTopicBySlug,
  getTopicSection,
} from "@/lib/content/discovery";

export function generateStaticParams() {
  return getContentSnapshot().publishedSections.map((section) => ({
    slug: section.technology,
    lesson: section.parentTopicSlug,
    section: section.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; lesson: string; section: string }>;
}): Promise<Metadata> {
  const { slug, lesson: topicSlug, section: sectionSlug } = await params;
  const tech = getTechnologyBySlug(slug);
  const topic = getTopicBySlug(slug, topicSlug);
  const section = getTopicSection(slug, topicSlug, sectionSlug);

  if (!tech || !topic || !section) {
    return { title: "Section Not Found" };
  }

  return {
    title: `${section.title} · Topic ${topic.topicNumber} · ${tech.name}`,
    description: section.description,
    alternates: {
      canonical: `/technologies/${tech.slug}/${topic.slug}/${section.slug}`,
    },
    openGraph: {
      type: "article",
      title: `Section ${section.sectionNumber}: ${section.title} | MEDHAS`,
      description: section.description,
    },
  };
}

export default async function TopicSectionPage({
  params,
}: {
  params: Promise<{ slug: string; lesson: string; section: string }>;
}) {
  const { slug, lesson: topicSlug, section: sectionSlug } = await params;
  const tech = getTechnologyBySlug(slug);
  const topic = getTopicBySlug(slug, topicSlug);
  const section = getTopicSection(slug, topicSlug, sectionSlug);

  if (!tech || !topic || !section) {
    notFound();
  }

  const { previous, next } = getAdjacentTopicSections(slug, topicSlug, sectionSlug);
  const { next: nextTopic } = getAdjacentTopics(slug, topicSlug);

  const orderedSections = topic.sections.map((sec) => ({
    id: sec.id,
    sectionNumber: sec.sectionNumber,
    order: sec.order,
    title: sec.title,
    href: `/technologies/${tech.slug}/${topic.slug}/${sec.slug}`,
    duration: sec.duration,
  }));

  return (
    <SectionExperienceClient
      meta={{
        sectionId: section.id,
        sectionNumber: section.sectionNumber,
        sectionTitle: section.title,
        sectionDescription: section.description,
        sectionHref: `/technologies/${tech.slug}/${topic.slug}/${section.slug}`,
        duration: section.duration,
        difficulty: section.difficulty,
        completable: section.completable,
        availableModes: section.modes,
        technologySlug: tech.slug,
        technologyName: tech.name,
        topicId: topic.id,
        topicNumber: topic.topicNumber,
        topicTitle: topic.title,
        topicHref: `/technologies/${tech.slug}/${topic.slug}`,
        orderedSections,
        previousSection: previous
          ? {
              id: previous.id,
              sectionNumber: previous.sectionNumber,
              order: previous.order,
              title: previous.title,
              href: `/technologies/${tech.slug}/${topic.slug}/${previous.slug}`,
              duration: previous.duration,
            }
          : null,
        nextSection: next
          ? {
              id: next.id,
              sectionNumber: next.sectionNumber,
              order: next.order,
              title: next.title,
              href: `/technologies/${tech.slug}/${topic.slug}/${next.slug}`,
              duration: next.duration,
            }
          : null,
        nextTopic: nextTopic
          ? {
              id: nextTopic.id,
              topicNumber: nextTopic.topicNumber,
              title: nextTopic.title,
              href: `/technologies/${tech.slug}/${nextTopic.slug}`,
            }
          : null,
      }}
    >
      <MdxContent source={section.content} />
    </SectionExperienceClient>
  );
}
