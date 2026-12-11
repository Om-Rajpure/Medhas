import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { TECHNOLOGY_REGISTRY } from "@/config/technologies";
import { extractHeadings } from "@/lib/content/headings";
import { createLessonFrontmatterSchema, technologyMetadataSchema } from "@/lib/content/schema";
import type {
  LessonRecord,
  SearchIndexEntry,
  TechnologyDefinition,
  TechnologyWithStats,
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

  // 2. Discover and validate all MDX lesson files
  const allLessons: LessonRecord[] = [];
  const seenLessonIds = new Map<string, string>();

  if (fs.existsSync(contentRoot)) {
    const techDirs = fs
      .readdirSync(contentRoot, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();

    for (const techSlug of techDirs) {
      const lessonsDir = path.join(contentRoot, techSlug, "lessons");
      if (!fs.existsSync(lessonsDir)) continue;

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

        allLessons.push({
          id,
          filePath: relPath,
          frontmatter: fm,
          content: parsedMatter.content,
          headings: extractHeadings(parsedMatter.content),
        });
      }
    }
  }

  // 3. Filter published lessons & validate cross-lesson references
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
      if (!publishedMap.has(refId)) {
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
      if (!publishedMap.has(refId)) {
        throw new ContentValidationError(
          `Related lesson "${refId}" does not point to a published lesson`,
          lesson.filePath,
          "relatedLessons",
        );
      }
    }
    lesson.frontmatter.relatedLessons = normalizedRelated;
  }

  // 4. Build technology stats and ordered lists
  const technologies: TechnologyWithStats[] = Array.from(techMap.values())
    .sort((a, b) => a.order - b.order)
    .map((tech) => {
      const techLessons = publishedLessons
        .filter((l) => l.frontmatter.technology === tech.slug)
        .sort(compareLessonsDeterministic);
      const categories = Array.from(new Set(techLessons.map((l) => l.frontmatter.category)));
      const totalDurationMinutes = techLessons.reduce(
        (sum, l) => sum + l.frontmatter.duration,
        0,
      );

      return {
        ...tech,
        lessonCount: techLessons.length,
        totalDurationMinutes,
        categories,
        lessons: techLessons,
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
    draftCount: allLessons.length - publishedLessons.length,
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
