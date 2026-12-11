import { z } from "zod";
import { sanitizeInternalPath } from "@/lib/security/url";
import { calculateStreakState, toLocalDateKey } from "@/lib/storage/streak";
import type {
  LearningMode,
  LearnerStoreV1,
  ProgressRepository,
  QuizAttemptResult,
} from "@/lib/storage/types";

export const STORAGE_KEY = "medhas.learner.v1";

const completedLessonSchema = z.object({
  lessonId: z.string().min(1),
  completedAt: z.string().min(1),
});

const bookmarkSchema = z.object({
  lessonId: z.string().min(1),
  savedAt: z.string().min(1),
});

const quizAttemptSchema = z.object({
  quizId: z.string().min(1),
  technology: z.string().min(1),
  score: z.number().int().nonnegative(),
  total: z.number().int().positive(),
  attemptedAt: z.string().min(1),
  incorrectQuestionIds: z.array(z.string()),
});

const learnerStoreV1Schema = z.object({
  version: z.literal(1),
  completedLessons: z.record(z.string(), completedLessonSchema),
  bookmarks: z.record(z.string(), bookmarkSchema),
  quizResults: z.array(quizAttemptSchema).max(200),
  lastVisitedLesson: z
    .object({
      lessonId: z.string().min(1),
      href: z.string().refine((val) => sanitizeInternalPath(val) !== null),
      title: z.string().min(1),
      technologyName: z.string().min(1),
      visitedAt: z.string().min(1),
    })
    .nullable(),
  preferences: z.object({
    defaultLearningMode: z.enum(["understand", "revise"]),
  }),
  streak: z.object({
    currentStreak: z.number().int().nonnegative(),
    longestStreak: z.number().int().nonnegative(),
    activeDates: z.array(z.string()),
    lastActiveDate: z.string().nullable(),
  }),
});

export function createEmptyLearnerStore(): LearnerStoreV1 {
  return {
    version: 1,
    completedLessons: {},
    bookmarks: {},
    quizResults: [],
    lastVisitedLesson: null,
    preferences: {
      defaultLearningMode: "understand",
    },
    streak: {
      currentStreak: 0,
      longestStreak: 0,
      activeDates: [],
      lastActiveDate: null,
    },
  };
}

/**
 * Safely parses and migrates raw JSON from localStorage.
 * Corrupt, tampered, or unrecognized payloads safely reset to an empty v1 store.
 */
export function parseLearnerStore(raw: string | null, todayKey: string = toLocalDateKey()): LearnerStoreV1 {
  if (!raw) {
    return createEmptyLearnerStore();
  }

  try {
    const parsedJson: unknown = JSON.parse(raw);
    const validated = learnerStoreV1Schema.safeParse(parsedJson);
    if (!validated.success) {
      return createEmptyLearnerStore();
    }

    const data = validated.data;
    const recomputedStreak = calculateStreakState(data.streak.activeDates, todayKey);
    return {
      ...data,
      streak: {
        ...recomputedStreak,
        longestStreak: Math.max(data.streak.longestStreak, recomputedStreak.longestStreak),
      },
    };
  } catch {
    return createEmptyLearnerStore();
  }
}

export class LocalStorageProgressRepository implements ProgressRepository {
  private memoryFallback: LearnerStoreV1 = createEmptyLearnerStore();

  private readStorage(todayKey: string): LearnerStoreV1 {
    if (typeof window === "undefined") {
      return this.memoryFallback;
    }

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed = parseLearnerStore(raw, todayKey);
      this.memoryFallback = parsed;
      return parsed;
    } catch {
      return this.memoryFallback;
    }
  }

  private writeStorage(store: LearnerStoreV1): LearnerStoreV1 {
    this.memoryFallback = store;
    if (typeof window === "undefined") {
      return store;
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Storage may be disabled or full; memoryFallback preserves session state cleanly
    }

    return store;
  }

  load(): LearnerStoreV1 {
    return this.readStorage(toLocalDateKey());
  }

  markLessonCompleted(
    lessonId: string,
    completed: boolean,
    today: string = toLocalDateKey(),
  ): LearnerStoreV1 {
    const store = this.readStorage(today);
    const nextCompleted = { ...store.completedLessons };

    if (completed) {
      nextCompleted[lessonId] = {
        lessonId,
        completedAt: new Date().toISOString(),
      };
    } else {
      delete nextCompleted[lessonId];
    }

    const nextActiveDates = completed
      ? [...store.streak.activeDates, today]
      : store.streak.activeDates;

    return this.writeStorage({
      ...store,
      completedLessons: nextCompleted,
      streak: calculateStreakState(nextActiveDates, today),
    });
  }

  toggleBookmark(lessonId: string): LearnerStoreV1 {
    const store = this.readStorage(toLocalDateKey());
    const nextBookmarks = { ...store.bookmarks };

    if (nextBookmarks[lessonId]) {
      delete nextBookmarks[lessonId];
    } else {
      nextBookmarks[lessonId] = {
        lessonId,
        savedAt: new Date().toISOString(),
      };
    }

    return this.writeStorage({
      ...store,
      bookmarks: nextBookmarks,
    });
  }

  recordLessonVisit(
    visit: {
      lessonId: string;
      href: string;
      title: string;
      technologyName: string;
    },
    today: string = toLocalDateKey(),
  ): LearnerStoreV1 {
    const safeHref = sanitizeInternalPath(visit.href);
    if (!safeHref) {
      return this.readStorage(today);
    }

    const store = this.readStorage(today);
    const nextStreak = calculateStreakState([...store.streak.activeDates, today], today);

    return this.writeStorage({
      ...store,
      lastVisitedLesson: {
        lessonId: visit.lessonId,
        href: safeHref,
        title: visit.title,
        technologyName: visit.technologyName,
        visitedAt: new Date().toISOString(),
      },
      streak: nextStreak,
    });
  }

  saveQuizResult(
    result: Omit<QuizAttemptResult, "attemptedAt">,
    today: string = toLocalDateKey(),
  ): LearnerStoreV1 {
    const store = this.readStorage(today);
    const entry: QuizAttemptResult = {
      ...result,
      score: Math.max(0, Math.min(result.score, result.total)),
      attemptedAt: new Date().toISOString(),
    };

    const nextResults = [entry, ...store.quizResults].slice(0, 100);
    const nextStreak = calculateStreakState([...store.streak.activeDates, today], today);

    return this.writeStorage({
      ...store,
      quizResults: nextResults,
      streak: nextStreak,
    });
  }

  setDefaultLearningMode(mode: LearningMode): LearnerStoreV1 {
    const store = this.readStorage(toLocalDateKey());
    return this.writeStorage({
      ...store,
      preferences: {
        ...store.preferences,
        defaultLearningMode: mode,
      },
    });
  }

  clearAll(): LearnerStoreV1 {
    const empty = createEmptyLearnerStore();
    return this.writeStorage(empty);
  }
}

export const progressRepository: ProgressRepository = new LocalStorageProgressRepository();
