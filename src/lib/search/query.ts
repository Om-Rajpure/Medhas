import type { Difficulty, SearchIndexEntry } from "@/types/content";

export interface SearchFilterOptions {
  query?: string;
  technology?: string;
  difficulty?: Difficulty | "all";
  type?: "all" | "lesson" | "technology";
}

export function normalizeSearchText(value: string): string {
  return value.toLowerCase().trim().replace(/\s+/g, " ");
}

export function searchEntries(
  entries: SearchIndexEntry[],
  options: SearchFilterOptions,
): SearchIndexEntry[] {
  const normalizedQuery = normalizeSearchText(options.query ?? "");
  const queryTerms = normalizedQuery ? normalizedQuery.split(" ") : [];

  const filtered = entries.filter((entry) => {
    if (options.type && options.type !== "all" && entry.type !== options.type) {
      return false;
    }
    if (options.technology && options.technology !== "all" && entry.technology !== options.technology) {
      return false;
    }
    if (
      options.difficulty &&
      options.difficulty !== "all" &&
      entry.difficulty !== options.difficulty
    ) {
      return false;
    }

    if (queryTerms.length === 0) {
      return true;
    }

    const haystack = normalizeSearchText(
      [
        entry.title,
        entry.description,
        entry.technologyName,
        entry.category,
        entry.tags.join(" "),
      ].join(" "),
    );

    return queryTerms.every((term) => haystack.includes(term));
  });

  if (queryTerms.length === 0) {
    return filtered;
  }

  return filtered.sort((a, b) => {
    const score = (entry: SearchIndexEntry): number => {
      const title = normalizeSearchText(entry.title);
      let pts = entry.type === "lesson" ? 1 : 0;
      if (title === normalizedQuery) pts += 100;
      else if (title.startsWith(normalizedQuery)) pts += 40;
      else if (title.includes(normalizedQuery)) pts += 20;
      if (entry.tags.some((t) => normalizeSearchText(t) === normalizedQuery)) pts += 15;
      return pts;
    };
    return score(b) - score(a);
  });
}
