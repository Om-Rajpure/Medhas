import { beforeEach, describe, expect, it } from "vitest";
import {
  createEmptyLearnerStore,
  LocalStorageProgressRepository,
  parseLearnerStore,
  STORAGE_KEY,
} from "@/lib/storage/localStorageRepository";
import { calculateStreakState } from "@/lib/storage/streak";

describe("Streak calculation rules", () => {
  it("computes active consecutive streak when last activity is today or yesterday", () => {
    const activeToday = calculateStreakState(["2026-12-09", "2026-12-10", "2026-12-11"], "2026-12-11");
    expect(activeToday.currentStreak).toBe(3);
    expect(activeToday.longestStreak).toBe(3);

    const activeYesterday = calculateStreakState(["2026-12-09", "2026-12-10"], "2026-12-11");
    expect(activeYesterday.currentStreak).toBe(2);
    expect(activeYesterday.longestStreak).toBe(2);
  });

  it("resets currentStreak after 2+ inactive days while preserving longestStreak", () => {
    const broken = calculateStreakState(
      ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-09"],
      "2026-12-11",
    );
    expect(broken.currentStreak).toBe(0);
    expect(broken.longestStreak).toBe(4);
  });
});

describe("LocalStorageProgressRepository & resilient parsing", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("gracefully recovers from malformed JSON or tampered schemas", () => {
    expect(parseLearnerStore("{not-valid-json")).toEqual(createEmptyLearnerStore());
    expect(parseLearnerStore(JSON.stringify({ version: 999, hacked: true }))).toEqual(
      createEmptyLearnerStore(),
    );
    expect(
      parseLearnerStore(
        JSON.stringify({
          ...createEmptyLearnerStore(),
          lastVisitedLesson: {
            lessonId: "sql/intro",
            href: "//evil.example",
            title: "Evil",
            technologyName: "SQL",
            visitedAt: "2026-12-11T00:00:00.000Z",
          },
        }),
      ),
    ).toEqual(createEmptyLearnerStore());
  });

  it("persists completions, bookmarks, quiz attempts, and clears cleanly", () => {
    const repo = new LocalStorageProgressRepository();

    repo.markLessonCompleted("sql/introduction-to-sql", true, "2026-12-11");
    repo.toggleBookmark("sql/introduction-to-sql");
    repo.recordLessonVisit(
      {
        lessonId: "sql/introduction-to-sql",
        href: "/technologies/sql/introduction-to-sql",
        title: "Introduction to SQL",
        technologyName: "SQL",
      },
      "2026-12-11",
    );
    repo.saveQuizResult(
      {
        quizId: "sql-foundations",
        technology: "sql",
        score: 4,
        total: 5,
        incorrectQuestionIds: ["q3"],
      },
      "2026-12-11",
    );

    const loaded = repo.load();
    expect(loaded.completedLessons["sql/introduction-to-sql"]).toBeDefined();
    expect(loaded.bookmarks["sql/introduction-to-sql"]).toBeDefined();
    expect(loaded.lastVisitedLesson?.title).toBe("Introduction to SQL");
    expect(loaded.quizResults).toHaveLength(1);
    expect(loaded.streak.currentStreak).toBe(1);

    const raw = window.localStorage.getItem(STORAGE_KEY);
    expect(raw).not.toBeNull();

    const cleared = repo.clearAll();
    expect(cleared).toEqual(createEmptyLearnerStore());
  });

  it("tracks viewed and completed sections separately without auto-completing on view", () => {
    const repo = new LocalStorageProgressRepository();

    repo.recordSectionViewed("sql/introduction-to-sql", "understanding-data");
    let loaded = repo.load();
    expect(loaded.sectionProgress["sql/introduction-to-sql"]?.viewedSectionIds).toEqual([
      "understanding-data",
    ]);
    expect(loaded.sectionProgress["sql/introduction-to-sql"]?.completedSectionIds).toEqual([]);

    repo.toggleSectionCompleted("sql/introduction-to-sql", "understanding-data", true, "2026-12-12");
    loaded = repo.load();
    expect(loaded.sectionProgress["sql/introduction-to-sql"]?.completedSectionIds).toEqual([
      "understanding-data",
    ]);

    repo.toggleSectionCompleted("sql/introduction-to-sql", "understanding-data", false, "2026-12-12");
    loaded = repo.load();
    expect(loaded.sectionProgress["sql/introduction-to-sql"]?.completedSectionIds).toEqual([]);
    expect(loaded.sectionProgress["sql/introduction-to-sql"]?.viewedSectionIds).toEqual([
      "understanding-data",
    ]);
  });
});
