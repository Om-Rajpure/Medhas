import { SearchExplorerClient } from "@/components/learning/SearchExplorerClient";
import { getContentSnapshot } from "@/lib/content/discovery";

export const metadata = {
  title: "Search",
  description: "Search MEDHAS technologies, concepts, and published lessons.",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const initialQuery = typeof q === "string" ? q.slice(0, 120) : "";
  const snapshot = getContentSnapshot();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 max-w-2xl">
        <p className="text-xs font-bold tracking-wider text-brand-orange uppercase">
          Concept Finder
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-ink">Search MEDHAS</h1>
        <p className="mt-2 text-base text-ink-muted">
          Filter technologies and published lessons by title, concept, difficulty, or tag.
        </p>
      </div>

      <SearchExplorerClient
        entries={snapshot.searchIndex}
        initialQuery={initialQuery}
        technologies={snapshot.technologies.map((t) => ({ slug: t.slug, name: t.name }))}
      />
    </div>
  );
}
