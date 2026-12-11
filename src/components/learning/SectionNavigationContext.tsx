"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useLearningMode } from "@/components/mdx/LearningModeContext";
import { useLearnerProgress } from "@/hooks/useLearnerProgress";
import type { LearningMode } from "@/lib/storage/types";
import type { LessonSectionMeta } from "@/types/content";

export interface TopicNavSummary {
  id: string;
  topicNumber: string;
  title: string;
  href: string;
}

interface SectionNavigationContextValue {
  lessonId: string;
  topicNumber: string;
  topicTitle: string;
  technologySlug: string;
  technologyName: string;
  sections: LessonSectionMeta[];
  availableTopics: TopicNavSummary[];
  activeSectionId: string;
  viewedSectionIds: string[];
  completedSectionIds: string[];
  navigateToSection: (sectionId: string, options?: { updateHistory?: boolean }) => void;
  toggleSectionCompleted: (sectionId: string) => void;
}

const SectionNavigationContext = createContext<SectionNavigationContextValue | null>(null);

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function SectionNavigationProvider({
  lessonId,
  topicNumber,
  topicTitle,
  technologySlug,
  technologyName,
  sections,
  availableTopics,
  children,
}: {
  lessonId: string;
  topicNumber: string;
  topicTitle: string;
  technologySlug: string;
  technologyName: string;
  sections: LessonSectionMeta[];
  availableTopics: TopicNavSummary[];
  children: ReactNode;
}) {
  const { mode, setMode } = useLearningMode();
  const { store, recordSectionViewed, toggleSectionCompleted: persistSectionCompleted } =
    useLearnerProgress();

  const firstSectionId = sections[0]?.id ?? "";
  const [activeSectionId, setActiveSectionId] = useState<string>(firstSectionId);
  const programmaticScrollUntilRef = useRef<number>(0);
  const lastRecordedViewedRef = useRef<string | null>(null);

  const sectionIdsSet = useMemo(() => new Set(sections.map((s) => s.id)), [sections]);

  const progressForLesson = store.sectionProgress[lessonId];
  const viewedSectionIds = useMemo(
    () => progressForLesson?.viewedSectionIds ?? [],
    [progressForLesson],
  );
  const completedSectionIds = useMemo(
    () => progressForLesson?.completedSectionIds ?? [],
    [progressForLesson],
  );

  const scrollElementIntoView = useCallback(
    (sectionId: string) => {
      const targetEl = document.getElementById(sectionId);
      if (!targetEl) return;

      const modeHost = targetEl.closest<HTMLElement>("[data-mode-section]");
      const targetMode = modeHost?.dataset.modeSection as LearningMode | undefined;
      const behavior: ScrollBehavior = prefersReducedMotion() ? "auto" : "smooth";

      programmaticScrollUntilRef.current = Date.now() + (behavior === "smooth" ? 650 : 120);

      if (targetMode && targetMode !== mode) {
        setMode(targetMode);
        requestAnimationFrame(() => {
          document.getElementById(sectionId)?.scrollIntoView({ behavior, block: "start" });
        });
      } else {
        targetEl.scrollIntoView({ behavior, block: "start" });
      }
    },
    [mode, setMode],
  );

  const navigateToSection = useCallback(
    (sectionId: string, options?: { updateHistory?: boolean }) => {
      if (!sectionIdsSet.has(sectionId)) return;
      setActiveSectionId(sectionId);

      if (options?.updateHistory !== false && typeof window !== "undefined") {
        const nextHash = `#${sectionId}`;
        if (window.location.hash !== nextHash) {
          window.history.pushState(null, "", nextHash);
        }
      }

      scrollElementIntoView(sectionId);
    },
    [sectionIdsSet, scrollElementIntoView],
  );

  const toggleSectionCompleted = useCallback(
    (sectionId: string) => {
      if (!sectionIdsSet.has(sectionId)) return;
      const isCurrentlyCompleted = completedSectionIds.includes(sectionId);
      persistSectionCompleted(lessonId, sectionId, !isCurrentlyCompleted);
    },
    [completedSectionIds, lessonId, persistSectionCompleted, sectionIdsSet],
  );

  // Sync initial URL hash on mount & handle browser Back/Forward (popstate / hashchange)
  useEffect(() => {
    if (typeof window === "undefined" || sections.length === 0) return;

    const syncFromHash = () => {
      const rawHash = window.location.hash.replace(/^#/, "");
      if (rawHash && sectionIdsSet.has(rawHash)) {
        setActiveSectionId(rawHash);
        scrollElementIntoView(rawHash);
      } else if (!rawHash && firstSectionId) {
        setActiveSectionId(firstSectionId);
      }
    };

    const initialHash = window.location.hash.replace(/^#/, "");
    if (initialHash && sectionIdsSet.has(initialHash)) {
      requestAnimationFrame(() => {
        setActiveSectionId(initialHash);
        scrollElementIntoView(initialHash);
      });
    }

    window.addEventListener("popstate", syncFromHash);
    window.addEventListener("hashchange", syncFromHash);
    return () => {
      window.removeEventListener("popstate", syncFromHash);
      window.removeEventListener("hashchange", syncFromHash);
    };
  }, [firstSectionId, scrollElementIntoView, sectionIdsSet, sections.length]);

  // Record viewed state (strictly separate from completed state) when activeSectionId settles
  useEffect(() => {
    if (!activeSectionId || !sectionIdsSet.has(activeSectionId)) return;
    if (lastRecordedViewedRef.current === activeSectionId) return;
    lastRecordedViewedRef.current = activeSectionId;
    recordSectionViewed(lessonId, activeSectionId);
  }, [activeSectionId, lessonId, recordSectionViewed, sectionIdsSet]);

  // Active section tracking via IntersectionObserver + bottom-of-page fallback
  useEffect(() => {
    if (typeof window === "undefined" || sections.length === 0) return;
    if (typeof IntersectionObserver === "undefined") return;

    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const visibleMap = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < programmaticScrollUntilRef.current) {
          return;
        }

        for (const entry of entries) {
          const id = entry.target.id;
          if (!id) continue;
          if (entry.isIntersecting) {
            visibleMap.set(id, entry.boundingClientRect.top);
          } else {
            visibleMap.delete(id);
          }
        }

        if (visibleMap.size > 0) {
          // Pick the visible section closest to the top reading threshold
          let bestId: string | null = null;
          let bestDistance = Number.POSITIVE_INFINITY;
          for (const [id, top] of visibleMap.entries()) {
            const dist = Math.abs(top - 110);
            if (dist < bestDistance) {
              bestDistance = dist;
              bestId = id;
            }
          }
          if (bestId) {
            setActiveSectionId(bestId);
          }
        }
      },
      {
        rootMargin: "-112px 0px -55% 0px",
        threshold: [0, 0.2],
      },
    );

    for (const el of elements) {
      if (!el.closest("[data-mode-section][aria-hidden='true']")) {
        observer.observe(el);
      }
    }

    const handleScrollBottom = () => {
      if (Date.now() < programmaticScrollUntilRef.current) return;
      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        const lastSection = sections[sections.length - 1];
        if (lastSection) {
          const el = document.getElementById(lastSection.id);
          if (el && !el.closest("[data-mode-section][aria-hidden='true']")) {
            setActiveSectionId(lastSection.id);
          }
        }
      }
    };

    window.addEventListener("scroll", handleScrollBottom, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleScrollBottom);
    };
  }, [sections, mode]);

  const value = useMemo<SectionNavigationContextValue>(
    () => ({
      lessonId,
      topicNumber,
      topicTitle,
      technologySlug,
      technologyName,
      sections,
      availableTopics,
      activeSectionId,
      viewedSectionIds,
      completedSectionIds,
      navigateToSection,
      toggleSectionCompleted,
    }),
    [
      activeSectionId,
      availableTopics,
      completedSectionIds,
      lessonId,
      navigateToSection,
      sections,
      technologyName,
      technologySlug,
      toggleSectionCompleted,
      topicNumber,
      topicTitle,
      viewedSectionIds,
    ],
  );

  return (
    <SectionNavigationContext.Provider value={value}>{children}</SectionNavigationContext.Provider>
  );
}

export function useSectionNavigation(): SectionNavigationContextValue | null {
  return useContext(SectionNavigationContext);
}
