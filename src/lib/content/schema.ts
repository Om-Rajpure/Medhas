import { z } from "zod";
import { sanitizeExternalUrl, toSafeYouTubeEmbedUrl } from "@/lib/security/url";

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z)?$/;

export const difficultySchema = z.enum(["beginner", "intermediate", "advanced"]);
export const lessonStatusSchema = z.enum(["draft", "published"]);
export const accentToneSchema = z.enum(["orange", "blue", "green", "purple", "amber"]);
export const learningModeSchema = z.enum(["understand", "revise", "interview"]);

export const technologyMetadataSchema = z.object({
  slug: z
    .string()
    .trim()
    .regex(SLUG_REGEX, "Technology slug must be lowercase kebab-case"),
  name: z.string().trim().min(1, "Technology name is required"),
  shortLabel: z.string().trim().min(1, "Short label is required"),
  description: z.string().trim().min(10, "Technology description must be at least 10 characters"),
  category: z.string().trim().min(1, "Technology category is required"),
  accent: accentToneSchema,
  order: z.number().int().nonnegative(),
  recommendedStartSlug: z.string().trim().regex(SLUG_REGEX).optional(),
  roadmapNote: z.string().trim().optional(),
});

export const lessonSectionSchema = z
  .object({
    id: z
      .string()
      .trim()
      .regex(SLUG_REGEX, "Section id must be lowercase URL-safe kebab-case"),
    title: z.string().trim().min(1, "Section title is required"),
    shortDescription: z.string().trim().min(1).optional(),
    order: z.number().int().positive("Section order must be a positive integer"),
    completable: z.boolean().optional(),
  })
  .strict();

export function createTopicMetadataSchema(registeredTechSlugs: ReadonlySet<string>) {
  return z
    .object({
      id: z
        .string()
        .trim()
        .regex(SLUG_REGEX, "Topic id must be lowercase URL-safe kebab-case"),
      slug: z
        .string()
        .trim()
        .regex(SLUG_REGEX, "Topic slug must be lowercase URL-safe kebab-case"),
      topicNumber: z.string().trim().min(1, "Topic number is required"),
      title: z.string().trim().min(1, "Topic title is required"),
      description: z.string().trim().min(1, "Topic description is required"),
      technology: z
        .string()
        .trim()
        .refine(
          (val) => registeredTechSlugs.has(val),
          "Technology must match a registered technology slug",
        ),
      category: z.string().trim().min(1, "Topic category is required"),
      difficulty: difficultySchema,
      order: z.number().int().nonnegative("Topic order must be a non-negative integer"),
      status: lessonStatusSchema,
      learningObjectives: z
        .array(z.string().trim().min(1))
        .min(1, "At least one learning objective is required"),
      tags: z
        .array(z.string().trim().min(1))
        .min(1, "At least one tag is required")
        .transform((tags) => Array.from(new Set(tags.map((t) => t.toLowerCase())))),
    })
    .strict();
}

export const topicSectionFrontmatterSchema = z
  .object({
    id: z
      .string()
      .trim()
      .regex(SLUG_REGEX, "Section id must be lowercase URL-safe kebab-case"),
    slug: z
      .string()
      .trim()
      .regex(SLUG_REGEX, "Section slug must be lowercase URL-safe kebab-case"),
    title: z.string().trim().min(1, "Section title is required"),
    sectionNumber: z.string().trim().min(1, "Section number is required"),
    order: z.number().int().positive("Section order must be a positive integer"),
    description: z.string().trim().min(1, "Section description is required"),
    duration: z.number().int().positive("Duration must be a positive integer (minutes)"),
    status: lessonStatusSchema,
    modes: z
      .array(learningModeSchema)
      .min(1)
      .optional()
      .default(["understand", "revise", "interview"]),
    completable: z.boolean().optional().default(true),
  })
  .strict();

export function createLessonFrontmatterSchema(registeredTechSlugs: ReadonlySet<string>) {
  return z
    .object({
      title: z.string().trim().min(1, "Lesson title is required"),
      description: z.string().trim().min(1, "Lesson description is required"),
      slug: z
        .string()
        .trim()
        .regex(SLUG_REGEX, "Lesson slug must be lowercase URL-safe kebab-case"),
      technology: z
        .string()
        .trim()
        .refine(
          (val) => registeredTechSlugs.has(val),
          "Technology must match a registered technology slug",
        ),
      category: z.string().trim().min(1, "Lesson category is required"),
      difficulty: difficultySchema,
      duration: z.number().int().positive("Duration must be a positive integer (minutes)"),
      publishedAt: z
        .string()
        .trim()
        .regex(ISO_DATE_REGEX, "publishedAt must be a valid ISO date (YYYY-MM-DD)")
        .refine((val) => !Number.isNaN(Date.parse(val)), "publishedAt must parse as a real date"),
      order: z.number().int().nonnegative("Order must be a non-negative integer"),
      topicNumber: z.string().trim().min(1).optional(),
      status: lessonStatusSchema,
      tags: z
        .array(z.string().trim().min(1))
        .min(1, "At least one tag is required")
        .transform((tags) => Array.from(new Set(tags.map((t) => t.toLowerCase())))),
      prerequisites: z.array(z.string().trim().min(1)).optional(),
      videoUrl: z
        .string()
        .trim()
        .refine(
          (val) => toSafeYouTubeEmbedUrl(val) !== null,
          "videoUrl must be a valid HTTPS YouTube URL",
        )
        .optional(),
      relatedLessons: z.array(z.string().trim().min(1)).optional(),
      updatedAt: z
        .string()
        .trim()
        .regex(ISO_DATE_REGEX, "updatedAt must be a valid ISO date (YYYY-MM-DD)")
        .refine((val) => !Number.isNaN(Date.parse(val)), "updatedAt must parse as a real date")
        .optional(),
      featured: z.boolean().optional(),
      thumbnail: z
        .string()
        .trim()
        .refine(
          (val) => val.startsWith("/") || sanitizeExternalUrl(val) !== null,
          "thumbnail must be a relative asset path or valid HTTPS URL",
        )
        .optional(),
      examTakeaways: z.array(z.string().trim().min(1)).optional(),
      sections: z.array(lessonSectionSchema).optional(),
    })
    .strict();
}
