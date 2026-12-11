# MEDHAS — Learn. Experiment. Master.

**MEDHAS** is a mobile-first interactive technology and Data Science learning platform built by [OS7](https://os7.in). It combines clear beginner-friendly explanations, exam-focused revision sheets, interactive visualizers, syntax-highlighted code, and topic quizzes — powered entirely by repository-managed MDX content with zero backend or database required in v1.

---

## Tech Stack

- **Framework:** Next.js App Router (TypeScript strict mode)
- **Styling & UI:** Tailwind CSS v4, Manrope & JetBrains Mono fonts, Lucide React
- **Content & Rendering:** Repository-managed MDX (`next-mdx-remote/rsc` + `gray-matter` + Zod validation), Shiki syntax highlighting, KaTeX math, Mermaid diagrams
- **Interactive Visualizers:** Custom browser-side visualizers + Recharts (`SQLJoinVisualizer`, `PythonLoopVisualizer`, `NumPyArrayVisualizer`, `PandasDataFrameExplorer`, `LinearRegressionVisualizer`, `DecisionTreeVisualizer`)
- **Progress Persistence:** Versioned `ProgressRepository` backed by validated `localStorage` (`medhas.learner.v1`)
- **Testing:** Vitest + Testing Library (unit/component/content) and Playwright (multi-viewport E2E across `320px`–`1440px`)

---

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Quality & Verification Commands

```bash
npm run typecheck   # TypeScript strict check (tsc --noEmit)
npm run lint        # ESLint checks
npm test            # Vitest unit, storage, search, content, and component tests
npm run build       # Production build + static route & content validation
npm run test:e2e    # Playwright multi-viewport responsive & interactive E2E tests
```

---

## Publishing a New Lesson

1. Choose a registered technology slug in `src/config/technologies.ts` (e.g., `sql`, `python`, `numpy`, `pandas`, `machine-learning`).
2. Create a new `.mdx` file under `content/technologies/<tech>/lessons/<your-slug>.mdx`.
3. Include all required frontmatter fields (`title`, `description`, `slug`, `technology`, `category`, `difficulty`, `duration`, `publishedAt`, `order`, `status`, `tags`).
4. Set `status: "draft"` while authoring; change to `status: "published"` when ready to publish.
5. Note on MDX security: `blockJS: true` is enabled, so pass structured arrays/objects to components like `<ComparisonGrid />`, `<KnowledgeCheck />`, and `<FlashcardDeck />` as JSON strings in attributes (e.g., `options='["A", "B"]'`).
6. Run `npm run build` and `npm test` to validate schema, references, and route generation, then push to GitHub for automatic Vercel deployment.

---

## Deployment

- Designed for zero-config GitHub -> Vercel deployment.
- Optional environment variable: `NEXT_PUBLIC_SITE_URL` (defaults to `https://medhas.os7.in`) for canonical URLs, `sitemap.xml`, and `robots.txt`.

---

MEDHAS is a product by [OS7](https://os7.in).
