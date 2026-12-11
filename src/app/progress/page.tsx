import type { LessonSummaryCard } from "@/components/learning/HomeDashboardClient";
import { ProgressDashboardClient } from "@/components/learning/ProgressDashboardClient";
import { getContentSnapshot } from "@/lib/content/discovery";

export const metadata = {
  title: "Learning Progress",
  description: "Track completed lessons, bookmarks, quiz scores, and learning streaks locally.",
};

export default function ProgressPage() {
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

  const totalUnits = snapshot.publishedLessons.length + snapshot.publishedSections.length;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 max-w-2xl">
        <p className="text-xs font-bold tracking-wider text-brand-orange uppercase">
          Local Browser Storage
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-ink">Your Learning Progress</h1>
        <p className="mt-2 text-base text-ink-muted">
          Genuine completions, bookmarks, quiz scores, and study streaks stored locally in your
          browser.
        </p>
      </div>

      <ProgressDashboardClient
        totalPublishedLessons={totalUnits}
        lessonLookup={lessonLookup}
      />
    </div>
  );
}
