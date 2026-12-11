export interface LessonHeading {
  depth: 2 | 3;
  text: string;
  id: string;
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*_~()[\]{}<>!?:.,'"/\\]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/**
 * Extracts h2 and h3 headings from MDX source while ignoring fenced code blocks
 * and JSX component blocks.
 */
export function extractHeadings(mdxSource: string): LessonHeading[] {
  const lines = mdxSource.split(/\r?\n/);
  const headings: LessonHeading[] = [];
  const seenIds = new Map<string, number>();
  let inCodeFence = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("```") || trimmed.startsWith("~~~")) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence) {
      continue;
    }

    const match = /^(#{2,3})\s+(.+?)\s*#*$/.exec(trimmed);
    if (!match) {
      continue;
    }

    const hashes = match[1];
    const rawText = match[2];
    if (!hashes || !rawText) {
      continue;
    }

    const cleanText = rawText.replace(/`([^`]+)`/g, "$1").trim();
    const baseId = slugifyHeading(cleanText) || "section";
    const count = seenIds.get(baseId) ?? 0;
    seenIds.set(baseId, count + 1);
    const id = count === 0 ? baseId : `${baseId}-${count + 1}`;

    headings.push({
      depth: hashes.length === 2 ? 2 : 3,
      text: cleanText,
      id,
    });
  }

  return headings;
}
