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

export interface LessonSectionMeta {
  id: string;
  title: string;
  shortDescription?: string;
  order: number;
  completable?: boolean;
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
  topicNumber?: string;
  status: LessonStatus;
  tags: string[];
  prerequisites?: string[];
  videoUrl?: string;
  relatedLessons?: string[];
  updatedAt?: string;
  featured?: boolean;
  thumbnail?: string;
  examTakeaways?: string[];
  sections?: LessonSectionMeta[];
}

export interface LessonRecord {
  id: string; // "<technology>/<slug>"
  filePath: string;
  frontmatter: LessonFrontmatter;
  content: string;
  headings: Array<{ depth: 2 | 3; text: string; id: string }>;
  sections: LessonSectionMeta[];
}

export type LearningModeName = "understand" | "revise" | "interview";

export interface TopicSectionRecord {
  id: string;
  slug: string;
  title: string;
  sectionNumber: string;
  order: number;
  description: string;
  duration: number;
  parentTopicId: string;
  parentTopicSlug: string;
  technology: string;
  difficulty: Difficulty;
  status: LessonStatus;
  modes: LearningModeName[];
  completable: boolean;
  filePath: string;
  content: string;
  headings: Array<{ depth: 2 | 3; text: string; id: string }>;
}

export interface TopicRecord {
  id: string; // "<technology>/<topicSlug>"
  topicId: string; // stable identifier e.g. "sql-topic-01"
  slug: string;
  topicNumber: string;
  title: string;
  description: string;
  technology: string;
  category: string;
  difficulty: Difficulty;
  duration: number;
  order: number;
  status: LessonStatus;
  learningObjectives: string[];
  tags: string[];
  sections: TopicSectionRecord[];
  filePath: string;
}

export interface TechnologyWithStats extends TechnologyDefinition {
  lessonCount: number;
  topicCount: number;
  sectionCount: number;
  totalDurationMinutes: number;
  categories: string[];
  lessons: LessonRecord[];
  topics: TopicRecord[];
}

export interface SearchIndexEntry {
  id: string;
  type: "technology" | "topic" | "section" | "lesson";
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
