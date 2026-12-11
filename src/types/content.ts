export type Difficulty = "beginner" | "intermediate" | "advanced";

export type LessonStatus = "draft" | "published";

export type AccentTone = "orange" | "blue" | "green" | "purple" | "amber";

export interface TechnologyDefinition {
  slug: string;
  name: string;
  shortLabel: string;
  description: string;
  category: string;
  accent: AccentTone;
  order: number;
  recommendedStartSlug?: string;
  roadmapNote?: string;
}

export interface LessonFrontmatter {
  title: string;
  description: string;
  slug: string;
  technology: string;
  category: string;
  difficulty: Difficulty;
  duration: number;
  publishedAt: string;
  order: number;
  status: LessonStatus;
  tags: string[];
  prerequisites?: string[];
  videoUrl?: string;
  relatedLessons?: string[];
  updatedAt?: string;
  featured?: boolean;
  thumbnail?: string;
  examTakeaways?: string[];
}

export interface LessonRecord {
  id: string; // "<technology>/<slug>"
  filePath: string;
  frontmatter: LessonFrontmatter;
  content: string;
  headings: Array<{ depth: 2 | 3; text: string; id: string }>;
}

export interface TechnologyWithStats extends TechnologyDefinition {
  lessonCount: number;
  totalDurationMinutes: number;
  categories: string[];
  lessons: LessonRecord[];
}

export interface SearchIndexEntry {
  id: string;
  type: "technology" | "lesson";
  title: string;
  description: string;
  href: string;
  technology: string;
  technologyName: string;
  category: string;
  difficulty?: Difficulty;
  duration?: number;
  tags: string[];
}
