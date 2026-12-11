import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";
import { getContentSnapshot } from "@/lib/content/discovery";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_CONFIG.url.replace(/\/+$/, "");
  const snapshot = getContentSnapshot();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: "weekly", priority: 1.0 },
    { url: `${baseUrl}/technologies`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/roadmaps`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/practice`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/search`, changeFrequency: "weekly", priority: 0.6 },
  ];

  const technologyRoutes: MetadataRoute.Sitemap = snapshot.technologies.map((tech) => ({
    url: `${baseUrl}/technologies/${tech.slug}`,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  // Only published lessons, topics, and sections are included; drafts are strictly excluded.
  const topicRoutes: MetadataRoute.Sitemap = snapshot.publishedTopics.map((topic) => ({
    url: `${baseUrl}/technologies/${topic.technology}/${topic.slug}`,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const sectionRoutes: MetadataRoute.Sitemap = snapshot.publishedSections.map((section) => ({
    url: `${baseUrl}/technologies/${section.technology}/${section.parentTopicSlug}/${section.slug}`,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const lessonRoutes: MetadataRoute.Sitemap = snapshot.publishedLessons.map((lesson) => ({
    url: `${baseUrl}/technologies/${lesson.frontmatter.technology}/${lesson.frontmatter.slug}`,
    lastModified: lesson.frontmatter.updatedAt ?? lesson.frontmatter.publishedAt,
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  return [...staticRoutes, ...technologyRoutes, ...topicRoutes, ...sectionRoutes, ...lessonRoutes];
}
