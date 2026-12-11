# MEDHAS — Project Audit (Phase 0)

**Date:** 2026-12-11  
**Project:** MEDHAS (`Learn. Experiment. Master.`) — A product by [OS7](https://os7.in)  
**Workspace:** `d:\Projects\QSpiders\Medhas.ConceptsIn5`

---

## 1. Inspected Documents & Assets

| Source File | Status | Key Findings |
|---|---|---|
| `Reference docs/MEDHAS_Master_Development_Prompt.docx` | Inspected | Primary specification defining MEDHAS branding, OS7 attribution, 8-phase execution plan, technology stack, security rules, mobile-first breakpoints, and repository structure. |
| `Reference docs/ConceptsIn5_PRD.docx` | Inspected | PRD-01 v1.0 defining product vision, target personas (beginners, exam students, placement candidates, self-directed developers, returning learners), FR-01 through FR-14, two learning modes (`Understand Completely`, `Revise for Exams`), and acceptance criteria. |
| `Reference docs/ConceptsIn5_TRD.docx` | Inspected | TRD-02 v1.0 defining Next.js App Router + React + strict TypeScript + MDX pipeline, `lib/content/`, `lib/storage/` (`ProgressRepository` + `LocalStorageProgressRepository`), `lib/search/`, Zod schema validation, CSP/security headers, and performance budgets. |
| `Reference docs/ConceptsIn5_Design_System_and_UX.docx` | Inspected | DESIGN-03 v1.0 defining color palette (`#C65D25`, `#FAF8F5`, `#202020`, etc.), typography (`Manrope` + `JetBrains Mono`), layout rules, motion timing (150–300ms + `prefers-reduced-motion`), educational component styling, and WCAG 2.2 AA accessibility baseline. |
| `Reference docs/Medhas Tech Logo with Orange Accents.png` | Inspected | Supplied 1383 KB high-resolution horizontal banner logo featuring the charcoal `M` mark with inner screen cutout, orange `<>` code brackets, curved orange lower-left fold, and bold `Medhas` wordmark (`Medha` in charcoal, `s` in orange). |
| `PROJECT_INSTRUCTIONS.md` | Missing | Not present in workspace. Will create a concise `PROJECT_INSTRUCTIONS.md` aligned with the master prompt and reference documents. |

---

## 2. Current Repository & Environment Audit

- **Application Code:** None yet. Workspace currently contains only `Reference docs/`.
- **Git Repository:** Not initialized (`git status` returned `not a git repository`). Needs `git init`, `.gitignore`, and structured commits.
- **Runtime & Tooling Verified:**
  - Node.js `v24.20.0`
  - npm `11.19.0`
  - pnpm `12.10.1`
  - Git `2.55.0.windows.5`
  - Python `3.12.10` with Pillow `12.3.0` (can convert the supplied PNG logo to lossless/high-quality WebP and derive `favicon.ico` without distorting the original file)
- **Existing Dependencies / Deployment Config:** None (`package.json`, `next.config.*`, `tsconfig.json`, `vercel.json` do not exist yet).

---

## 3. Architectural Decisions & Alignment

1. **Naming Reconciliation (`ConceptsIn5` → `MEDHAS`):**
   - The PRD/TRD/Design System carry the earlier working title `ConceptsIn5`. Per `MEDHAS_Master_Development_Prompt.docx`, all user-facing branding, metadata, logos, and copy will use **MEDHAS** (`Learn. Experiment. Master.`), with footer attribution: `"MEDHAS is a product by OS7"` linking to `https://os7.in`.
   - The reference `.docx` files will also be placed into `docs/` (`docs/PRD.docx`, `docs/TRD.docx`, `docs/DESIGN_SYSTEM_UX.docx`) while keeping `Reference docs/` completely intact.
2. **Logo Integration Strategy:**
   - Preserve `Reference docs/Medhas Tech Logo with Orange Accents.png` untouched.
   - Generate `public/brand/medhas-logo.webp` from the supplied PNG for hero/brand showcase usage.
   - Create crisp, faithful vector treatments `public/brand/medhas-logo.svg` (clean mark + wordmark without the wide decorative corner swooshes) and `public/brand/medhas-icon.svg` (the `M` + `<>` emblem) plus `public/brand/favicon.ico` and `src/app/icon.svg` so navbar, mobile header, and favicons stay razor-sharp without squeezing the wide decorative banner into a tiny slot.
3. **Package Manager & Framework Stack:**
   - Use **pnpm** (installed v12.10.1) or **npm** cleanly; **pnpm** or **npm** — let's use **npm** with `package-lock.json` for universal Vercel zero-config compatibility (or pnpm — `npm` is universally supported out of the box with zero corepack/version mismatch issues on Vercel).
   - **Next.js 15/16 App Router** + **React 19** + **TypeScript (`strict: true`)** + **Tailwind CSS v4** (`@tailwindcss/postcss`) + **lucide-react** + **framer-motion** + **zod** + **gray-matter** + **next-mdx-remote** (or `next-mdx-remote/rsc` with strict component whitelist and no `raw` HTML) + **shiki** + **katex** + **mermaid** + **recharts**.
   - **Testing Stack:** `vitest` + `@testing-library/react` + `jsdom` for unit/component/integration tests; `playwright` for multi-viewport E2E, console error, link integrity, and accessibility verification across `320px`, `360px`, `375px`, `390px`, `430px`, `768px`, `1024px`, `1280px`, `1440px`.
4. **Content Pipeline & Security Boundaries:**
   - Single authoritative discovery/validation pipeline in `src/lib/content/` reading `content/technologies/<tech>/metadata.ts` and `content/technologies/<tech>/lessons/*.mdx`.
   - Strict Zod validation for frontmatter, slug uniqueness, valid technology references, prerequisite/related-lesson references, ISO dates, and HTTPS YouTube URLs.
   - Draft lessons (`status: "draft"`) strictly excluded from `generateStaticParams`, public listings, search index, recent lessons, and `sitemap.xml`.
   - Zero `dangerouslySetInnerHTML` for untrusted input; controlled MDX component allowlist; URL sanitizer rejecting `javascript:`, `data:`, `vbscript:`; `rel="noopener noreferrer"` on external links; strict CSP and security headers in `next.config.ts`.
   - Versioned `ProgressRepository` interface + `LocalStorageProgressRepository` (`src/lib/storage/`) with Zod schema validation, graceful fallback on corrupt JSON or blocked `localStorage`, and zero sensitive/auth data.

---

## 4. Identified Risks & Mitigations

| Risk | Severity | Mitigation |
|---|---|---|
| Large visualizers/libraries (`mermaid`, `recharts`, `shiki`, `katex`) bloating initial mobile JS bundle | High | Render Shiki server-side in Server Components (`code` highlighting produces clean React/pre-highlighted output without shipping Shiki to the browser); lazy-load heavy client visualizers (`mermaid`, `recharts`) via `next/dynamic` only on pages that use them. |
| Raw HTML / XSS vectors in MDX or external URLs | High | Disallow raw HTML pass-through in MDX; whitelist approved educational components only; validate every `videoUrl` and link through a shared `sanitizeExternalUrl()` helper. |
| Horizontal overflow on `320px`–`430px` mobile viewports from code blocks, tables, KaTeX, or diagrams | High | Build mobile-first containers with `min-w-0`, `overflow-x-auto` inside isolated scroll wrappers, responsive typography, and test every target width in Playwright. |
| Corrupted or tampered `localStorage` crashing hydration | Medium | Access `localStorage` exclusively inside `useEffect`/client-only storage adapter after mount; validate parsed payloads with Zod and fall back safely to defaults. |
| Fake or misleading interactivity | Medium | Every visible control must work cleanly; simulated outputs (e.g., SQL/Python visualizers) are explicitly labeled as interactive educational simulations and never execute arbitrary code on the server. |

---

## 5. Blockers

No critical blockers exist. Ready to initialize the repository and begin **Phase 1**.
