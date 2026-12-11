import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ContentValidationError, discoverContent } from "@/lib/content/discovery";

const tempDirs: string[] = [];

function createTempRepo(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "medhas-content-test-"));
  tempDirs.push(dir);
  return dir;
}

function writeLessonFile(rootDir: string, tech: string, fileName: string, content: string) {
  const lessonsDir = path.join(rootDir, "content", "technologies", tech, "lessons");
  fs.mkdirSync(lessonsDir, { recursive: true });
  fs.writeFileSync(path.join(lessonsDir, fileName), content, "utf8");
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe("Content discovery & Zod validation pipeline", () => {
  it("discovers published lessons in deterministic order and excludes drafts", () => {
    const repo = createTempRepo();

    writeLessonFile(
      repo,
      "sql",
      "02-joins.mdx",
      `---
title: "SQL Joins"
description: "Combine tables using INNER and LEFT joins."
slug: "sql-joins"
technology: "sql"
category: "Querying"
difficulty: "beginner"
duration: 15
publishedAt: "2026-12-02"
order: 2
status: "published"
tags: ["SQL", "Joins"]
prerequisites: ["introduction-to-sql"]
---

## Why Joins Matter

Tables stay normalized.
`,
    );

    writeLessonFile(
      repo,
      "sql",
      "01-intro.mdx",
      `---
title: "Introduction to SQL"
description: "Learn relational tables and SELECT fundamentals."
slug: "introduction-to-sql"
technology: "sql"
category: "Foundations"
difficulty: "beginner"
duration: 10
publishedAt: "2026-12-01"
order: 1
status: "published"
tags: ["SQL", "Basics"]
---

## What is SQL

SQL queries relational data.
`,
    );

    writeLessonFile(
      repo,
      "sql",
      "03-draft-window-functions.mdx",
      `---
title: "Window Functions Draft"
description: "Unpublished lesson should stay hidden."
slug: "window-functions-draft"
technology: "sql"
category: "Advanced"
difficulty: "advanced"
duration: 20
publishedAt: "2026-12-05"
order: 3
status: "draft"
tags: ["SQL", "Window"]
---

## Draft Content

Not ready yet.
`,
    );

    const snapshot = discoverContent({ rootDir: repo });
    const sqlTech = snapshot.technologyMap.get("sql");

    expect(snapshot.publishedLessons).toHaveLength(2);
    expect(snapshot.draftCount).toBe(1);
    expect(sqlTech?.lessonCount).toBe(2);
    expect(sqlTech?.lessons.map((l) => l.frontmatter.slug)).toEqual([
      "introduction-to-sql",
      "sql-joins",
    ]);
    expect(snapshot.searchIndex.some((e) => e.id.includes("window-functions-draft"))).toBe(false);
  });

  it("throws ContentValidationError for missing required fields", () => {
    const repo = createTempRepo();

    writeLessonFile(
      repo,
      "python",
      "missing-desc.mdx",
      `---
title: "Missing Description"
slug: "missing-desc"
technology: "python"
category: "Basics"
difficulty: "beginner"
duration: 10
publishedAt: "2026-12-01"
order: 1
status: "published"
tags: ["python"]
---

## Body
Content here.
`,
    );

    expect(() => discoverContent({ rootDir: repo })).toThrow(ContentValidationError);
  });

  it("throws ContentValidationError on duplicate lesson slugs", () => {
    const repo = createTempRepo();

    const baseFrontmatter = `---
title: "Intro SQL"
description: "Duplicate slug check."
slug: "intro-sql"
technology: "sql"
category: "Basics"
difficulty: "beginner"
duration: 10
publishedAt: "2026-12-01"
order: 1
status: "published"
tags: ["sql"]
---

## Heading
Body text.
`;

    writeLessonFile(repo, "sql", "a.mdx", baseFrontmatter);
    writeLessonFile(repo, "sql", "b.mdx", baseFrontmatter);

    expect(() => discoverContent({ rootDir: repo })).toThrow(/Duplicate lesson slug/);
  });

  it("rejects invalid prerequisite references, invalid dates, and unsafe videoUrl", () => {
    const repoMissingPrereq = createTempRepo();
    writeLessonFile(
      repoMissingPrereq,
      "sql",
      "bad-ref.mdx",
      `---
title: "Bad Reference"
description: "References missing lesson."
slug: "bad-ref"
technology: "sql"
category: "Basics"
difficulty: "beginner"
duration: 10
publishedAt: "2026-12-01"
order: 1
status: "published"
tags: ["sql"]
prerequisites: ["does-not-exist"]
---

## Heading
Body.
`,
    );
    expect(() => discoverContent({ rootDir: repoMissingPrereq })).toThrow(/Prerequisite/);

    const repoBadVideo = createTempRepo();
    writeLessonFile(
      repoBadVideo,
      "python",
      "bad-video.mdx",
      `---
title: "Bad Video"
description: "Unsafe javascript url."
slug: "bad-video"
technology: "python"
category: "Basics"
difficulty: "beginner"
duration: 10
publishedAt: "2026-12-01"
order: 1
status: "published"
tags: ["python"]
videoUrl: "javascript:alert(1)"
---

## Heading
Body.
`,
    );
    expect(() => discoverContent({ rootDir: repoBadVideo })).toThrow(ContentValidationError);
  });

  it("validates explicit ordered sections, rejects duplicate section IDs, and falls back to h2 headings", () => {
    const repo = createTempRepo();
    writeLessonFile(
      repo,
      "sql",
      "topic-with-sections.mdx",
      `---
title: "Topic With Sections"
description: "Verifies ordered section metadata."
slug: "topic-with-sections"
technology: "sql"
category: "Foundations"
difficulty: "beginner"
duration: 10
publishedAt: "2026-12-01"
order: 1
status: "published"
tags: ["sql"]
sections:
  - id: "second-sec"
    title: "Second Section"
    order: 2
  - id: "first-sec"
    title: "First Section"
    order: 1
---

Placeholder body.
`,
    );
    writeLessonFile(
      repo,
      "python",
      "fallback-headings.mdx",
      `---
title: "Fallback Headings"
description: "Verifies h2 fallback when sections omitted."
slug: "fallback-headings"
technology: "python"
category: "Basics"
difficulty: "beginner"
duration: 10
publishedAt: "2026-12-01"
order: 1
status: "published"
tags: ["python"]
---

## Alpha Heading

Body A.

## Beta Heading

Body B.
`,
    );

    const snapshot = discoverContent({ rootDir: repo });
    const sqlLesson = snapshot.lessonMap.get("sql/topic-with-sections");
    const pyLesson = snapshot.lessonMap.get("python/fallback-headings");

    expect(sqlLesson?.sections.map((s) => s.id)).toEqual(["first-sec", "second-sec"]);
    expect(pyLesson?.sections.map((s) => s.id)).toEqual(["alpha-heading", "beta-heading"]);

    const dupRepo = createTempRepo();
    writeLessonFile(
      dupRepo,
      "sql",
      "dup-sections.mdx",
      `---
title: "Dup Sections"
description: "Duplicate section id check."
slug: "dup-sections"
technology: "sql"
category: "Foundations"
difficulty: "beginner"
duration: 10
publishedAt: "2026-12-01"
order: 1
status: "published"
tags: ["sql"]
sections:
  - id: "same-id"
    title: "One"
    order: 1
  - id: "same-id"
    title: "Two"
    order: 2
---

Body.
`,
    );
    expect(() => discoverContent({ rootDir: dupRepo })).toThrow(/Duplicate section id/);
  });

  it("discovers structured topics and sections from content/ and excludes drafts", () => {
    const repo = createTempRepo();
    const topicDir = path.join(
      repo,
      "content",
      "technologies",
      "sql",
      "topics",
      "topic-01-sample",
      "sections",
    );
    fs.mkdirSync(topicDir, { recursive: true });
    fs.writeFileSync(
      path.join(repo, "content", "technologies", "sql", "topics", "topic-01-sample", "topic.json"),
      JSON.stringify({
        id: "sql-topic-sample",
        slug: "topic-01-sample",
        topicNumber: "01",
        title: "Sample Topic",
        description: "Sample topic overview description.",
        technology: "sql",
        category: "Foundations",
        difficulty: "beginner",
        order: 1,
        status: "published",
        learningObjectives: ["Learn sample objective"],
        tags: ["sql"],
      }),
      "utf8",
    );
    fs.writeFileSync(
      path.join(topicDir, "01-alpha.mdx"),
      `---
id: "sample-s01"
slug: "alpha"
title: "Alpha Section"
sectionNumber: "01"
order: 1
description: "First section."
duration: 5
status: "published"
---

Body 1.
`,
      "utf8",
    );
    fs.writeFileSync(
      path.join(topicDir, "02-draft.mdx"),
      `---
id: "sample-s02"
slug: "draft-sec"
title: "Draft Section"
sectionNumber: "02"
order: 2
description: "Draft section."
duration: 4
status: "draft"
---

Draft body.
`,
      "utf8",
    );

    const tempSnapshot = discoverContent({ rootDir: repo });
    expect(tempSnapshot.publishedTopics).toHaveLength(1);
    expect(tempSnapshot.publishedSections).toHaveLength(1);
    expect(tempSnapshot.publishedTopics[0]?.duration).toBe(5);
    expect(tempSnapshot.searchIndex.some((e) => e.id === "section:sample-s02")).toBe(false);

    // Verify actual repository SQL Topic & Section architecture (5 topics, 24 sections)
    const prodSnapshot = discoverContent();
    const sqlTech = prodSnapshot.technologyMap.get("sql");
    expect(sqlTech?.topics).toHaveLength(5);
    expect(sqlTech?.sectionCount).toBe(24);
    expect(sqlTech?.topics.map((t) => t.topicNumber)).toEqual(["01", "02", "03", "04", "05"]);
  });
});
