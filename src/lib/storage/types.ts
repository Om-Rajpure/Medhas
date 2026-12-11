export type LearningMode = "understand" | "revise" | "interview";

export interface CompletedLessonEntry {
  lessonId: string; // "<technology>/<slug>"
  completedAt: string; // ISO timestamp
}

export interface BookmarkEntry {
  lessonId: string;
  savedAt: string; // ISO timestamp
}

export interface QuizAttemptResult {
  quizId: string;
  technology: string;
  score: number;
  total: number;
  attemptedAt: string; // ISO timestamp
  incorrectQuestionIds: string[];
}

export interface LearnerPreferences {
  defaultLearningMode: LearningMode;
}

export interface StreakState {
  currentStreak: number;
  longestStreak: number;
  activeDates: string[]; // YYYY-MM-DD local dates sorted ascending
  lastActiveDate: string | null;
}

export interface LessonSectionProgress {
  viewedSectionIds: string[];
  completedSectionIds: string[];
  lastSectionId?: string;
  updatedAt: string;
}

export interface LearnerStoreV1 {
  version: 1;
  completedLessons: Record<string, CompletedLessonEntry>;
  bookmarks: Record<string, BookmarkEntry>;
  quizResults: QuizAttemptResult[];
  lastVisitedLesson: {
    lessonId: string;
    href: string;
    title: string;
    technologyName: string;
    visitedAt: string;
  } | null;
  preferences: LearnerPreferences;
  streak: StreakState;
  sectionProgress: Record<string, LessonSectionProgress>;
}

export interface ProgressRepository {
  load(): LearnerStoreV1;
  markLessonCompleted(lessonId: string, completed: boolean, today?: string): LearnerStoreV1;
  toggleBookmark(lessonId: string): LearnerStoreV1;
  recordLessonVisit(visit: {
    lessonId: string;
    href: string;
    title: string;
    technologyName: string;
  }, today?: string): LearnerStoreV1;
  recordSectionViewed(lessonId: string, sectionId: string): LearnerStoreV1;
  toggleSectionCompleted(
    lessonId: string,
    sectionId: string,
    completed: boolean,
    today?: string,
  ): LearnerStoreV1;
  saveQuizResult(result: Omit<QuizAttemptResult, "attemptedAt">, today?: string): LearnerStoreV1;
  setDefaultLearningMode(mode: LearningMode): LearnerStoreV1;
  clearAll(): LearnerStoreV1;
}
