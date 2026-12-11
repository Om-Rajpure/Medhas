"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  createEmptyLearnerStore,
  progressRepository,
} from "@/lib/storage/localStorageRepository";
import type { LearningMode, LearnerStoreV1, QuizAttemptResult } from "@/lib/storage/types";

const SERVER_SNAPSHOT: LearnerStoreV1 = createEmptyLearnerStore();
const listeners = new Set<() => void>();
let cachedClientSnapshot: LearnerStoreV1 | null = null;

function refreshClientSnapshot(): LearnerStoreV1 {
  cachedClientSnapshot = progressRepository.load();
  return cachedClientSnapshot;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);

  const handleStorage = () => {
    refreshClientSnapshot();
    listener();
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }

  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function getClientSnapshot(): LearnerStoreV1 {
  if (cachedClientSnapshot === null) {
    return refreshClientSnapshot();
  }
  return cachedClientSnapshot;
}

function getServerSnapshot(): LearnerStoreV1 {
  return SERVER_SNAPSHOT;
}

function emitStoreChange(nextStore: LearnerStoreV1) {
  cachedClientSnapshot = nextStore;
  for (const listener of listeners) {
    listener();
  }
}

export function useLearnerProgress() {
  const store = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);

  const markCompleted = useCallback((lessonId: string, completed: boolean) => {
    const next = progressRepository.markLessonCompleted(lessonId, completed);
    emitStoreChange(next);
  }, []);

  const toggleBookmark = useCallback((lessonId: string) => {
    const next = progressRepository.toggleBookmark(lessonId);
    emitStoreChange(next);
  }, []);

  const recordVisit = useCallback(
    (visit: { lessonId: string; href: string; title: string; technologyName: string }) => {
      const next = progressRepository.recordLessonVisit(visit);
      emitStoreChange(next);
    },
    [],
  );

  const saveQuizResult = useCallback((result: Omit<QuizAttemptResult, "attemptedAt">) => {
    const next = progressRepository.saveQuizResult(result);
    emitStoreChange(next);
  }, []);

  const setDefaultMode = useCallback((mode: LearningMode) => {
    const next = progressRepository.setDefaultLearningMode(mode);
    emitStoreChange(next);
  }, []);

  const recordSectionViewed = useCallback((lessonId: string, sectionId: string) => {
    const next = progressRepository.recordSectionViewed(lessonId, sectionId);
    emitStoreChange(next);
  }, []);

  const toggleSectionCompleted = useCallback(
    (lessonId: string, sectionId: string, completed: boolean) => {
      const next = progressRepository.toggleSectionCompleted(lessonId, sectionId, completed);
      emitStoreChange(next);
    },
    [],
  );

  const clearProgress = useCallback(() => {
    const next = progressRepository.clearAll();
    emitStoreChange(next);
  }, []);

  return {
    store,
    markCompleted,
    toggleBookmark,
    recordVisit,
    recordSectionViewed,
    toggleSectionCompleted,
    saveQuizResult,
    setDefaultMode,
    clearProgress,
  };
}
