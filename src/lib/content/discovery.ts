import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { TECHNOLOGY_REGISTRY } from "@/config/technologies";
import { extractHeadings } from "@/lib/content/headings";
import {
  createLessonFrontmatterSchema,
  createTopicMetadataSchema,
  technologyMetadataSchema,
  topicSectionFrontmatterSchema,
} from "@/lib/content/schema";
import type {
  LessonRecord,
  LessonSectionMeta,
  SearchIndexEntry,
  TechnologyDefinition,
  TechnologyWithStats,
  TopicRecord,
  TopicSectionRecord,
} from "@/types/content";

export class ContentValidationError extends Error {
  readonly filePath: string;
  readonly field?: string;

  constructor(message: string, filePath: string, field?: string) {
    super(`[Content Validation Error] ${filePath}${field ? ` (${field})` : ""}: ${message}`);
    this.name = "ContentValidationError";
    this.filePath = filePath;
    this.field = field;
  }
}

export interface ContentSnapshot {
  technologies: TechnologyWithStats[];
  technologyMap: ReadonlyMap<string, TechnologyWithStats>;
  publishedLessons: LessonRecord[];
  lessonMap: ReadonlyMap<string, LessonRecord>;
  publishedTopics: TopicRecord[];
  topicMap: ReadonlyMap<string, TopicRecord>;
  publishedSections: TopicSectionRecord[];
  sectionMap: ReadonlyMap<string, TopicSectionRecord>;
  sectionByIdMap: ReadonlyMap<string, TopicSectionRecord>;
  draftCount: number;
  recentLessons: LessonRecord[];
  searchIndex: SearchIndexEntry[];
}

function resolveLessonRef(rawRef: string, currentTechnology: string): string {
  const trimmed = rawRef.trim();
  return trimmed.includes("/") ? trimmed : `${currentTechnology}/${trimmed}`;
}

function compareLessonsDeterministic(a: LessonRecord, b: LessonRecord): number {
  if (a.frontmatter.order !== b.frontmatter.order) {
    return a.frontmatter.order - b.frontmatter.order;
  }
  const dateDiff =
    Date.parse(a.frontmatter.publishedAt) - Date.parse(b.frontmatter.publishedAt);
  if (!Number.isNaN(dateDiff) && dateDiff !== 0) {
    return dateDiff;
  }
  return a.frontmatter.slug.localeCompare(b.frontmatter.slug);
}

/**
 * Single authoritative discovery & validation pipeline for repository-managed MDX lessons.
 * Draft lessons are validated for schema & slug collisions but strictly excluded from
 * public listings, counts, search indexes, and generated routes.
 */
export function discoverContent(options?: { rootDir?: string }): ContentSnapshot {
  const rootDir = options?.rootDir ?? process.cwd();
  const contentRoot = path.join(rootDir, "content", "technologies");

  // 1. Build validated technology registry
  const techMap = new Map<string, TechnologyDefinition>();
  for (const tech of TECHNOLOGY_REGISTRY) {
    const parsed = technologyMetadataSchema.safeParse(tech);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      throw new ContentValidationError(
        issue?.message ?? "Invalid technology registry definition",
        "src/config/technologies.ts",
        issue?.path.join("."),
      );
    }
    techMap.set(parsed.data.slug, parsed.data);
  }

  // Merge optional content/technologies/<tech>/metadata.json overrides
  if (fs.existsSync(contentRoot)) {
    const dirEntries = fs.readdirSync(contentRoot, { withFileTypes: true });
    for (const entry of dirEntries) {
      if (!entry.isDirectory()) continue;
      const techDirName = entry.name;
      const metaJsonPath = path.join(contentRoot, techDirName, "metadata.json");
      if (fs.existsSync(metaJsonPath)) {
        let rawMeta: unknown;
        try {
          rawMeta = JSON.parse(fs.readFileSync(metaJsonPath, "utf8"));
        } catch {
          throw new ContentValidationError("Malformed JSON in metadata.json", metaJsonPath);
        }
        const parsedMeta = technologyMetadataSchema.safeParse(rawMeta);
        if (!parsedMeta.success) {
          const issue = parsedMeta.error.issues[0];
          throw new ContentValidationError(
            issue?.message ?? "Invalid technology metadata",
            metaJsonPath,
            issue?.path.join("."),
          );
        }
        if (parsedMeta.data.slug !== techDirName) {
          throw new ContentValidationError(
            `metadata.json slug "${parsedMeta.data.slug}" must match directory "${techDirName}"`,
            metaJsonPath,
            "slug",
          );
        }
        techMap.set(parsedMeta.data.slug, parsedMeta.data);
      } else if (!techMap.has(techDirName)) {
        throw new ContentValidationError(
          `Directory "${techDirName}" is neither in TECHNOLOGY_REGISTRY nor has a metadata.json`,
          path.join(contentRoot, techDirName),
        );
      }
    }
  }

  const registeredTechSlugs = new Set(techMap.keys());
  const frontmatterSchema = createLessonFrontmatterSchema(registeredTechSlugs);
  const topicSchema = createTopicMetadataSchema(registeredTechSlugs);

  // 2. Discover and validate all MDX lesson files & Topic/Section directories
  const allLessons: LessonRecord[] = [];
  const allTopics: TopicRecord[] = [];
  let draftTopicOrSectionCount = 0;
  const seenLessonIds = new Map<string, string>();
  const seenTopicIds = new Map<string, string>();
  const seenSectionIds = new Map<string, string>();

  if (fs.existsSync(contentRoot)) {
    const techDirs = fs
      .readdirSync(contentRoot, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();

    for (const techSlug of techDirs) {
      const lessonsDir = path.join(contentRoot, techSlug, "lessons");
      if (fs.existsSync(lessonsDir)) {
        const mdxFiles = fs
          .readdirSync(lessonsDir, { withFileTypes: true })
          .filter((f) => f.isFile() && f.name.endsWith(".mdx"))
          .map((f) => f.name)
          .sort();

        for (const fileName of mdxFiles) {
          const fullPath = path.join(lessonsDir, fileName);
          const relPath = path.relative(rootDir, fullPath).replace(/\\/g, "/");
          const rawSource = fs.readFileSync(fullPath, "utf8");

          let parsedMatter: matter.GrayMatterFile<string>;
          try {
            parsedMatter = matter(rawSource);
          } catch (err) {
            throw new ContentValidationError(
              err instanceof Error ? err.message : "Failed to parse MDX frontmatter",
              relPath,
            );
          }

          // Normalize YAML Date objects back to YYYY-MM-DD strings if gray-matter parsed them as Date
          const rawData = { ...parsedMatter.data } as Record<string, unknown>;
          if (rawData.publishedAt instanceof Date) {
            rawData.publishedAt = rawData.publishedAt.toISOString().slice(0, 10);
          }
          if (rawData.updatedAt instanceof Date) {
            rawData.updatedAt = rawData.updatedAt.toISOString().slice(0, 10);
          }

          const validated = frontmatterSchema.safeParse(rawData);
          if (!validated.success) {
            const issue = validated.error.issues[0];
            throw new ContentValidationError(
              issue?.message ?? "Invalid lesson frontmatter",
              relPath,
              issue?.path.join("."),
            );
          }

          const fm = validated.data;
          if (fm.technology !== techSlug) {
            throw new ContentValidationError(
              `Frontmatter technology "${fm.technology}" does not match folder "${techSlug}"`,
              relPath,
              "technology",
            );
          }

          const id = `${fm.technology}/${fm.slug}`;
          const existingPath = seenLessonIds.get(id);
          if (existingPath) {
            throw new ContentValidationError(
              `Duplicate lesson slug "${id}" already defined in ${existingPath}`,
              relPath,
              "slug",
            );
          }
          seenLessonIds.set(id, relPath);

          if (!parsedMatter.content.trim()) {
            throw new ContentValidationError("Lesson MDX body cannot be empty", relPath, "content");
          }

          const extractedHeadings = extractHeadings(parsedMatter.content);
          let resolvedSections: LessonSectionMeta[];

          if (fm.sections && fm.sections.length > 0) {
            const seenLocalSectionIds = new Set<string>();
            for (const section of fm.sections) {
              if (seenLocalSectionIds.has(section.id)) {
                throw new ContentValidationError(
                  `Duplicate section id "${section.id}"`,
                  relPath,
                  "sections",
                );
              }
              seenLocalSectionIds.add(section.id);
            }
            resolvedSections = [...fm.sections].sort((a, b) => a.order - b.order);
          } else {
            resolvedSections = extractedHeadings
              .filter((h) => h.depth === 2)
              .map((h, idx) => ({
                id: h.id,
                title: h.text,
                order: idx + 1,
                completable: true,
              }));
          }

          allLessons.push({
            id,
            filePath: relPath,
            frontmatter: fm,
            content: parsedMatter.content,
            headings: extractedHeadings,
            sections: resolvedSections,
          });
        }
      }

      // Discover structured Topics + Individual Section MDX files
      const topicsDir = path.join(contentRoot, techSlug, "topics");
      if (fs.existsSync(topicsDir)) {
        const topicDirs = fs
          .readdirSync(topicsDir, { withFileTypes: true })
          .filter((d) => d.isDirectory())
          .map((d) => d.name)
          .sort();

        for (const topicFolder of topicDirs) {
          const topicMetaPath = path.join(topicsDir, topicFolder, "topic.json");
          if (!fs.existsSync(topicMetaPath)) {
            throw new ContentValidationError(
              `Topic directory "${topicFolder}" is missing topic.json`,
              path.relative(rootDir, path.join(topicsDir, topicFolder)).replace(/\\/g, "/"),
            );
          }

          const relTopicPath = path.relative(rootDir, topicMetaPath).replace(/\\/g, "/");
          let rawTopicJson: unknown;
          try {
            rawTopicJson = JSON.parse(fs.readFileSync(topicMetaPath, "utf8"));
          } catch {
            throw new ContentValidationError("Malformed JSON in topic.json", relTopicPath);
          }

          const validatedTopic = topicSchema.safeParse(rawTopicJson);
          if (!validatedTopic.success) {
            const issue = validatedTopic.error.issues[0];
            throw new ContentValidationError(
              issue?.message ?? "Invalid topic.json",
              relTopicPath,
              issue?.path.join("."),
            );
          }

          const tm = validatedTopic.data;
          if (tm.technology !== techSlug) {
            throw new ContentValidationError(
              `topic.json technology "${tm.technology}" does not match folder "${techSlug}"`,
              relTopicPath,
              "technology",
            );
          }
          if (tm.slug !== topicFolder) {
            throw new ContentValidationError(
              `topic.json slug "${tm.slug}" must match directory "${topicFolder}"`,
              relTopicPath,
              "slug",
            );
          }

          const topicKey = `${tm.technology}/${tm.slug}`;
          if (seenLessonIds.has(topicKey)) {
            throw new ContentValidationError(
              `Topic slug "${topicKey}" collides with existing lesson slug`,
              relTopicPath,
              "slug",
            );
          }
          const existingTopicPath = seenTopicIds.get(tm.id);
          if (existingTopicPath) {
            throw new ContentValidationError(
              `Duplicate topic id "${tm.id}" already defined in ${existingTopicPath}`,
              relTopicPath,
              "id",
            );
          }
          seenTopicIds.set(tm.id, relTopicPath);

          const sectionsDir = path.join(topicsDir, topicFolder, "sections");
          const topicSections: TopicSectionRecord[] = [];
          const seenSlugInTopic = new Set<string>();

          if (fs.existsSync(sectionsDir)) {
            const sectionFiles = fs
              .readdirSync(sectionsDir, { withFileTypes: true })
              .filter((f) => f.isFile() && f.name.endsWith(".mdx"))
              .map((f) => f.name)
              .sort();

            for (const secFile of sectionFiles) {
              const secFullPath = path.join(sectionsDir, secFile);
              const relSecPath = path.relative(rootDir, secFullPath).replace(/\\/g, "/");
              const rawSecSource = fs.readFileSync(secFullPath, "utf8");

              let parsedSec: matter.GrayMatterFile<string>;
              try {
                parsedSec = matter(rawSecSource);
              } catch (err) {
                throw new ContentValidationError(
                  err instanceof Error ? err.message : "Failed to parse section MDX",
                  relSecPath,
                );
              }

              const validatedSec = topicSectionFrontmatterSchema.safeParse(parsedSec.data);
              if (!validatedSec.success) {
                const issue = validatedSec.error.issues[0];
                throw new ContentValidationError(
                  issue?.message ?? "Invalid section frontmatter",
                  relSecPath,
                  issue?.path.join("."),
                );
              }

              const sf = validatedSec.data;
              const existingSecIdPath = seenSectionIds.get(sf.id);
              if (existingSecIdPath) {
                throw new ContentValidationError(
                  `Duplicate section id "${sf.id}" already defined in ${existingSecIdPath}`,
                  relSecPath,
                  "id",
                );
              }
              seenSectionIds.set(sf.id, relSecPath);

              if (seenSlugInTopic.has(sf.slug)) {
                throw new ContentValidationError(
                  `Duplicate section slug "${sf.slug}" in topic "${tm.slug}"`,
                  relSecPath,
                  "slug",
                );
              }
              seenSlugInTopic.add(sf.slug);

              if (!parsedSec.content.trim()) {
                throw new ContentValidationError(
                  "Section MDX body cannot be empty",
                  relSecPath,
                  "content",
                );
              }

              if (sf.status === "draft" || tm.status === "draft") {
                draftTopicOrSectionCount += 1;
                continue;
              }

              topicSections.push({
                id: sf.id,
                slug: sf.slug,
                title: sf.title,
                sectionNumber: sf.sectionNumber,
                order: sf.order,
                description: sf.description,
                duration: sf.duration,
                parentTopicId: topicKey,
                parentTopicSlug: tm.slug,
                technology: tm.technology,
                difficulty: tm.difficulty,
                status: sf.status,
                modes: sf.modes,
                completable: sf.completable,
                filePath: relSecPath,
                content: parsedSec.content,
                headings: extractHeadings(parsedSec.content),
              });
            }
          }

          topicSections.sort((a, b) => a.order - b.order);
          const totalTopicDuration = topicSections.reduce((sum, s) => sum + s.duration, 0);

          if (tm.status === "draft") {
            draftTopicOrSectionCount += 1;
          } else {
            allTopics.push({
              id: topicKey,
              topicId: tm.id,
              slug: tm.slug,
              topicNumber: tm.topicNumber,
              title: tm.title,
              description: tm.description,
              technology: tm.technology,
              category: tm.category,
              difficulty: tm.difficulty,
              duration: totalTopicDuration > 0 ? totalTopicDuration : 1,
              order: tm.order,
              status: tm.status,
              learningObjectives: tm.learningObjectives,
              tags: tm.tags,
              sections: topicSections,
              filePath: relTopicPath,
            });
          }
        }
      }
    }
  }

  // 3. Build published topics & sections maps
  const publishedTopics = allTopics
    .filter((topic) => topic.status === "published")
    .sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));

  const topicMap = new Map<string, TopicRecord>(
    publishedTopics.map((topic) => [topic.id, topic]),
  );

  const publishedSections = publishedTopics.flatMap((topic) => topic.sections);
  const sectionMap = new Map<string, TopicSectionRecord>(
    publishedSections.map((sec) => [`${sec.technology}/${sec.parentTopicSlug}/${sec.slug}`, sec]),
  );
  const sectionByIdMap = new Map<string, TopicSectionRecord>(
    publishedSections.map((sec) => [sec.id, sec]),
  );

  // 4. Filter published lessons & validate cross-lesson/topic references
  const publishedLessons = allLessons
    .filter((lesson) => lesson.frontmatter.status === "published")
    .sort(compareLessonsDeterministic);

  const publishedMap = new Map<string, LessonRecord>(
    publishedLessons.map((lesson) => [lesson.id, lesson]),
  );

  for (const lesson of publishedLessons) {
    const { prerequisites = [], relatedLessons = [], technology } = lesson.frontmatter;

    const normalizedPrereqs = prerequisites.map((ref) => resolveLessonRef(ref, technology));
    for (const refId of normalizedPrereqs) {
      if (refId === lesson.id) {
        throw new ContentValidationError(
          `Lesson cannot reference itself in prerequisites`,
          lesson.filePath,
          "prerequisites",
        );
      }
      if (!publishedMap.has(refId) && !topicMap.has(refId) && !sectionMap.has(refId)) {
        throw new ContentValidationError(
          `Prerequisite "${refId}" does not point to a published lesson`,
          lesson.filePath,
          "prerequisites",
        );
      }
    }
    lesson.frontmatter.prerequisites = normalizedPrereqs;

    const normalizedRelated = relatedLessons.map((ref) => resolveLessonRef(ref, technology));
    for (const refId of normalizedRelated) {
      if (refId === lesson.id) {
        throw new ContentValidationError(
          `Lesson cannot reference itself in relatedLessons`,
          lesson.filePath,
          "relatedLessons",
        );
      }
      if (!publishedMap.has(refId) && !topicMap.has(refId) && !sectionMap.has(refId)) {
        throw new ContentValidationError(
          `Related lesson "${refId}" does not point to a published lesson`,
          lesson.filePath,
          "relatedLessons",
        );
      }
    }
    lesson.frontmatter.relatedLessons = normalizedRelated;
  }

  // 5. Build technology stats and ordered lists
  const technologies: TechnologyWithStats[] = Array.from(techMap.values())
    .sort((a, b) => a.order - b.order)
    .map((tech) => {
      const techLessons = publishedLessons
        .filter((l) => l.frontmatter.technology === tech.slug)
        .sort(compareLessonsDeterministic);
      const techTopics = publishedTopics
        .filter((t) => t.technology === tech.slug)
        .sort((a, b) => a.order - b.order);
      const categories = Array.from(
        new Set([
          ...techTopics.map((t) => t.category),
          ...techLessons.map((l) => l.frontmatter.category),
        ]),
      );
      const totalDurationMinutes =
        techLessons.reduce((sum, l) => sum + l.frontmatter.duration, 0) +
        techTopics.reduce((sum, t) => sum + t.duration, 0);
      const sectionCount = techTopics.reduce((sum, t) => sum + t.sections.length, 0);

      return {
        ...tech,
        lessonCount: techLessons.length,
        topicCount: techTopics.length,
        sectionCount,
        totalDurationMinutes,
        categories,
        lessons: techLessons,
        topics: techTopics,
      };
    });

  const technologyMap = new Map<string, TechnologyWithStats>(
    technologies.map((t) => [t.slug, t]),
  );

  const recentLessons = [...publishedLessons].sort((a, b) => {
    const dateDiff =
      Date.parse(b.frontmatter.publishedAt) - Date.parse(a.frontmatter.publishedAt);
    if (!Number.isNaN(dateDiff) && dateDiff !== 0) {
      return dateDiff;
    }
    return compareLessonsDeterministic(a, b);
  });

  const searchIndex: SearchIndexEntry[] = [
    ...technologies.map((tech) => ({
      id: `tech:${tech.slug}`,
      type: "technology" as const,
      title: tech.name,
      description: tech.description,
      href: `/technologies/${tech.slug}`,
      technology: tech.slug,
      technologyName: tech.name,
      category: tech.category,
      tags: [tech.slug, tech.name.toLowerCase(), tech.category.toLowerCase()],
    })),
    ...publishedTopics.map((topic) => {
      const tech = technologyMap.get(topic.technology);
      return {
        id: `topic:${topic.id}`,
        type: "topic" as const,
        title: `Topic ${topic.topicNumber}: ${topic.title}`,
        description: topic.description,
        href: `/technologies/${topic.technology}/${topic.slug}`,
        technology: topic.technology,
        technologyName: tech?.name ?? topic.technology,
        category: topic.category,
        difficulty: topic.difficulty,
        duration: topic.duration,
        tags: topic.tags,
      };
    }),
    ...publishedSections.map((section) => {
      const tech = technologyMap.get(section.technology);
      const topic = topicMap.get(section.parentTopicId);
      return {
        id: `section:${section.id}`,
        type: "section" as const,
        title: section.title,
        description: section.description,
        href: `/technologies/${section.technology}/${section.parentTopicSlug}/${section.slug}`,
        technology: section.technology,
        technologyName: tech?.name ?? section.technology,
        category: topic ? `Topic ${topic.topicNumber}: ${topic.title}` : "Section",
        difficulty: section.difficulty,
        duration: section.duration,
        tags: topic?.tags ?? [section.technology],
      };
    }),
    ...publishedLessons.map((lesson) => {
      const tech = technologyMap.get(lesson.frontmatter.technology);
      return {
        id: `lesson:${lesson.id}`,
        type: "lesson" as const,
        title: lesson.frontmatter.title,
        description: lesson.frontmatter.description,
        href: `/technologies/${lesson.frontmatter.technology}/${lesson.frontmatter.slug}`,
        technology: lesson.frontmatter.technology,
        technologyName: tech?.name ?? lesson.frontmatter.technology,
        category: lesson.frontmatter.category,
        difficulty: lesson.frontmatter.difficulty,
        duration: lesson.frontmatter.duration,
        tags: lesson.frontmatter.tags,
      };
    }),
  ];

  return {
    technologies,
    technologyMap,
    publishedLessons,
    lessonMap: publishedMap,
    publishedTopics,
    topicMap,
    publishedSections,
    sectionMap,
    sectionByIdMap,
    draftCount: allLessons.length - publishedLessons.length + draftTopicOrSectionCount,
    recentLessons,
    searchIndex,
  };
}

let cachedSnapshot: ContentSnapshot | null = null;

/**
 * Authoritative cached accessor for Next.js Server Components & route generation.
 * In development, re-reads content on each request so newly added MDX files appear immediately.
 */
export function getContentSnapshot(): ContentSnapshot {
  if (process.env.NODE_ENV === "development") {
    return discoverContent();
  }
  if (!cachedSnapshot) {
    cachedSnapshot = discoverContent();
  }
  return cachedSnapshot;
}

export function getTechnologyBySlug(slug: string): TechnologyWithStats | null {
  return getContentSnapshot().technologyMap.get(slug) ?? null;
}

export function getPublishedLesson(technology: string, slug: string): LessonRecord | null {
  return getContentSnapshot().lessonMap.get(`${technology}/${slug}`) ?? null;
}

export function getAdjacentLessons(
  technology: string,
  slug: string,
): { previous: LessonRecord | null; next: LessonRecord | null } {
  const tech = getTechnologyBySlug(technology);
  if (!tech) {
    return { previous: null, next: null };
  }
  const index = tech.lessons.findIndex((l) => l.frontmatter.slug === slug);
  if (index === -1) {
    return { previous: null, next: null };
  }
  return {
    previous: index > 0 ? (tech.lessons[index - 1] ?? null) : null,
    next: index < tech.lessons.length - 1 ? (tech.lessons[index + 1] ?? null) : null,
  };
}

export function getTopicBySlug(technology: string, topicSlug: string): TopicRecord | null {
  return getContentSnapshot().topicMap.get(`${technology}/${topicSlug}`) ?? null;
}

export function getTopicSection(
  technology: string,
  topicSlug: string,
  sectionSlug: string,
): TopicSectionRecord | null {
  return getContentSnapshot().sectionMap.get(`${technology}/${topicSlug}/${sectionSlug}`) ?? null;
}

export function getAdjacentTopics(
  technology: string,
  topicSlug: string,
): { previous: TopicRecord | null; next: TopicRecord | null } {
  const tech = getTechnologyBySlug(technology);
  if (!tech) {
    return { previous: null, next: null };
  }
  const index = tech.topics.findIndex((t) => t.slug === topicSlug);
  if (index === -1) {
    return { previous: null, next: null };
  }
  return {
    previous: index > 0 ? (tech.topics[index - 1] ?? null) : null,
    next: index < tech.topics.length - 1 ? (tech.topics[index + 1] ?? null) : null,
  };
}

export function getAdjacentTopicSections(
  technology: string,
  topicSlug: string,
  sectionSlug: string,
): { previous: TopicSectionRecord | null; next: TopicSectionRecord | null } {
  const topic = getTopicBySlug(technology, topicSlug);
  if (!topic) {
    return { previous: null, next: null };
  }
  const index = topic.sections.findIndex((s) => s.slug === sectionSlug);
  if (index === -1) {
    return { previous: null, next: null };
  }
  return {
    previous: index > 0 ? (topic.sections[index - 1] ?? null) : null,
    next: index < topic.sections.length - 1 ? (topic.sections[index + 1] ?? null) : null,
  };
}
