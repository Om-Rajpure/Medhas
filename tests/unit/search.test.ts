import { describe, expect, it } from "vitest";
import { searchEntries } from "@/lib/search/query";
import type { SearchIndexEntry } from "@/types/content";

const SAMPLE_ENTRIES: SearchIndexEntry[] = [
  {
    id: "tech:sql",
    type: "technology",
    title: "SQL",
    description: "Relational databases and queries",
    href: "/technologies/sql",
    technology: "sql",
    technologyName: "SQL",
    category: "Databases & Querying",
    tags: ["sql", "databases"],
  },
  {
    id: "lesson:sql/sql-joins",
    type: "lesson",
    title: "SQL Joins Explained Visually",
    description: "INNER, LEFT, RIGHT, and FULL OUTER joins",
    href: "/technologies/sql/sql-joins",
    technology: "sql",
    technologyName: "SQL",
    category: "Querying",
    difficulty: "beginner",
    duration: 12,
    tags: ["joins", "sql", "relational"],
  },
  {
    id: "lesson:python/loops",
    type: "lesson",
    title: "Python Loops and Iteration",
    description: "for loops, while loops, range, and enumerate",
    href: "/technologies/python/loops",
    technology: "python",
    technologyName: "Python",
    category: "Control Flow",
    difficulty: "beginner",
    duration: 10,
    tags: ["python", "loops"],
  },
];

describe("Search normalization and filtering", () => {
  it("matches case-insensitively across title, description, and tags", () => {
    const results = searchEntries(SAMPLE_ENTRIES, { query: "  JOINS  " });
    expect(results).toHaveLength(1);
    expect(results[0]?.id).toBe("lesson:sql/sql-joins");
  });

  it("filters by technology and difficulty", () => {
    const results = searchEntries(SAMPLE_ENTRIES, {
      technology: "python",
      difficulty: "beginner",
    });
    expect(results.map((r) => r.id)).toEqual(["lesson:python/loops"]);
  });
});
