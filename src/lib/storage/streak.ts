import type { StreakState } from "@/lib/storage/types";

const DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Returns local calendar date as YYYY-MM-DD.
 */
export function toLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDateKeyUTC(key: string): number | null {
  if (!DATE_KEY_REGEX.test(key)) {
    return null;
  }
  const [y, m, d] = key.split("-").map(Number);
  if (!y || !m || !d) {
    return null;
  }
  return Date.UTC(y, m - 1, d);
}

function dayDiff(earlierKey: string, laterKey: string): number | null {
  const a = parseDateKeyUTC(earlierKey);
  const b = parseDateKeyUTC(laterKey);
  if (a === null || b === null) {
    return null;
  }
  return Math.round((b - a) / (24 * 60 * 60 * 1000));
}

/**
 * Explicit, deterministic MEDHAS streak rules:
 * - A calendar day counts once when a learner visits a lesson, completes a lesson, or finishes a quiz.
 * - Consecutive calendar days increment currentStreak.
 * - If the most recent active date is today or yesterday (relative to `todayKey`), the streak is active;
 *   if 2+ days have elapsed without activity, currentStreak resets to 0 while longestStreak is preserved.
 */
export function calculateStreakState(activeDates: string[], todayKey: string = toLocalDateKey()): StreakState {
  const uniqueSorted = Array.from(
    new Set(activeDates.filter((d) => DATE_KEY_REGEX.test(d) && parseDateKeyUTC(d) !== null)),
  ).sort();

  if (uniqueSorted.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      activeDates: [],
      lastActiveDate: null,
    };
  }

  let longest = 1;
  let running = 1;

  for (let i = 1; i < uniqueSorted.length; i += 1) {
    const prev = uniqueSorted[i - 1];
    const curr = uniqueSorted[i];
    if (!prev || !curr) continue;
    const diff = dayDiff(prev, curr);
    if (diff === 1) {
      running += 1;
      if (running > longest) {
        longest = running;
      }
    } else if (diff !== null && diff > 1) {
      running = 1;
    }
  }

  const lastActiveDate = uniqueSorted[uniqueSorted.length - 1] ?? null;
  let currentStreak = 0;

  if (lastActiveDate) {
    const gapFromToday = dayDiff(lastActiveDate, todayKey);
    if (gapFromToday !== null && gapFromToday >= 0 && gapFromToday <= 1) {
      currentStreak = 1;
      for (let i = uniqueSorted.length - 2; i >= 0; i -= 1) {
        const earlier = uniqueSorted[i];
        const later = uniqueSorted[i + 1];
        if (!earlier || !later) break;
        if (dayDiff(earlier, later) === 1) {
          currentStreak += 1;
        } else {
          break;
        }
      }
    }
  }

  // Keep only the last 365 days in storage to remain minimal
  const boundedDates = uniqueSorted.slice(-365);

  return {
    currentStreak,
    longestStreak: Math.max(longest, currentStreak),
    activeDates: boundedDates,
    lastActiveDate,
  };
}
