# Performance & Accessibility Report — MEDHAS

## 1. Rendering & Bundle Architecture
- **Server Components by Default:** App shell routes (`/`, `/technologies`, `/technologies/[slug]`, `/technologies/[slug]/[lesson]`, `/roadmaps`) prepare content and highlight code blocks via Shiki on the server, avoiding shipping Shiki (~1MB grammar/theme data) to the browser.
- **Static Site Generation (SSG):** Public technology pages and published lessons are pre-rendered via `generateStaticParams()`.
- **Lazy-Loaded Visualizers (`src/components/visualizers/LazyVisualizers.tsx`):**
  - Heavy interactive modules (`MermaidDiagram`, `LinearRegressionVisualizer` using Recharts, `SQLJoinVisualizer`, `PythonLoopVisualizer`, `NumPyArrayVisualizer`, `PandasDataFrameExplorer`, `DecisionTreeVisualizer`) are loaded dynamically via `next/dynamic(..., { ssr: false })` only on lessons that embed them.
- **Click-to-Load Video Embeds (`VideoEmbed`):** External YouTube iframes (`youtube-nocookie.com`) load only after explicit user interaction, preventing third-party network payloads on initial lesson load.

## 2. Fonts, Images & Layout Stability
- **Fonts:** `Manrope` and `JetBrains Mono` are loaded with `next/font/google` and `display: "swap"`, eliminating external font stylesheet blocking.
- **Images:** Official MEDHAS brand assets use explicit intrinsic `width`/`height` attributes (`medhas-logo.webp` `2172×724`, `medhas-icon.svg`) to prevent Cumulative Layout Shift (CLS).
- **Motion:** Transitions remain within 150–300ms on transform/opacity and honor `@media (prefers-reduced-motion: reduce)` in `src/app/globals.css`.

## 3. Accessibility (WCAG 2.2 AA Baseline)
- Semantic landmarks (`<header>`, `<nav>`, `<main id="main-content">`, `<footer>`, `<article>`, `<aside>`), skip-to-content link, and ordered headings (`h1` -> `h2` -> `h3`).
- Explicit `2px solid #C65D25` `:focus-visible` indicator across interactive controls.
- `>= 44px` touch targets across mobile navigation, drawer controls, mode tabs, quiz options, and action buttons.
- Status feedback (`KnowledgeCheck`, `PracticeArenaClient`, `DifficultyBadge`) pairs color with explicit icons and descriptive text labels.
- Contained `overflow-x-auto` wrappers around code blocks, comparison tables, KaTeX formulas, Mermaid diagrams, and array/table visualizers prevent page-level horizontal overflow on `320px`–`430px` screens.
