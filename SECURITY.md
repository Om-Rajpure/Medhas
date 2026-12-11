# Security Policy & Threat Model — MEDHAS

**Product:** MEDHAS (`Learn. Experiment. Master.`) — A product by [OS7](https://os7.in)  
**Architecture Baseline:** Static / Server-Rendered Next.js App Router, Repository-Managed MDX, Zero Runtime Database or Backend

---

## 1. Threat Model & Scope

MEDHAS v1 intentionally operates without a backend API, database, user accounts, or admin CMS. While this eliminates server-side authentication and SQL injection surfaces in the initial release, client-side, supply-chain, MDX rendering, and browser-storage risks remain active and are addressed explicitly below.

---

## 2. Implemented Security Controls

### 2.1 XSS, HTML Injection & MDX Security
- **Repository-Only Trusted Content:** MDX lessons are authored exclusively via reviewed files in `content/technologies/<tech>/lessons/*.mdx`. There is no API endpoint or UI accepting user-submitted MDX or React.
- **Restricted MDX Compilation (`src/components/mdx/MdxContent.tsx`):**
  - Uses `next-mdx-remote/rsc` with `blockJS: true` and `blockDangerousJS: true`, removing arbitrary JavaScript expressions and blocking `import`/`export` statements.
  - Restricts MDX rendering to an explicit `APPROVED_MDX_COMPONENTS` allowlist.
- **Zero `dangerouslySetInnerHTML`:**
  - Syntax highlighting (`src/components/mdx/CodeBlock.tsx`) uses Shiki `codeToTokens()` to render React `<span>` tokens directly.
  - Math formulas (`src/components/mdx/MathBlock.tsx`) invoke `katex.render()` with `trust: false` and `maxExpand: 200`.
  - Mermaid diagrams (`src/components/mdx/MermaidDiagram.tsx`) initialize with `securityLevel: "strict"` and import parsed SVG elements via `DOMParser` rather than `innerHTML`.

### 2.2 URL Validation & Open Redirect Prevention
- **`src/lib/security/url.ts`:**
  - `sanitizeExternalUrl()` accepts only `https:` URLs and rejects `javascript:`, `data:`, `vbscript:`, and `http:` links.
  - `sanitizeInternalPath()` rejects protocol-relative (`//evil.example`) and backslash (`/\evil.example`) open-redirect vectors.
  - `toSafeYouTubeEmbedUrl()` validates YouTube hostnames and video IDs and rewrites embeds to `https://www.youtube-nocookie.com/embed/<id>`.
  - External links open with `target="_blank" rel="noopener noreferrer"`.

### 2.3 Browser Storage (`localStorage`) Hardening
- **`src/lib/storage/localStorageRepository.ts`:**
  - Treats `localStorage` (`medhas.learner.v1`) as untrusted user-controlled input.
  - Validates every loaded JSON payload through `learnerStoreV1Schema` (Zod), including validating `lastVisitedLesson.href` with `sanitizeInternalPath()`.
  - Corrupted JSON, invalid schema versions, or blocked `localStorage` fall back gracefully to an empty v1 state in memory without crashing SSR or hydration.
  - Stores zero passwords, tokens, secrets, or sensitive personal information.

### 2.4 Code Execution Boundaries
- No learner-supplied code is executed on the Next.js server or in any privileged Node process.
- Interactive visualizers (`SQLJoinVisualizer`, `PythonLoopVisualizer`, `NumPyArrayVisualizer`, `PandasDataFrameExplorer`, `LinearRegressionVisualizer`, `DecisionTreeVisualizer`) run deterministic, constrained simulations in browser state and label themselves explicitly as simulations.

### 2.5 HTTP Security Headers (`next.config.ts`)
- `Content-Security-Policy` (no `'unsafe-eval'` in production; restricts `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, and `frame-src` to `youtube-nocookie.com` / `youtube.com`).
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `X-Frame-Options: DENY`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `poweredByHeader: false`

### 2.6 Content Pipeline & Draft Protection
- `discoverContent()` (`src/lib/content/discovery.ts`) validates all frontmatter with Zod, enforces lowercase kebab-case slugs, rejects duplicate slugs and broken references, and excludes `status: "draft"` lessons from static params, technology listings, search indexes, and `sitemap.xml`.

---

## 3. Known Limitations & Future Backend Requirements

- **No Database / SQL Injection Surface Today:** Traditional SQL injection is not currently applicable because no database is connected. **This does not mean SQL injection is solved permanently:** if a database is introduced in a future phase, all queries must use parameterized bindings or a typed ORM, never concatenate user input into SQL, validate payloads at server boundaries with Zod, and use least-privilege database roles.
- **If Accounts / Sync / Code Sandboxes Are Added Later:**
  - Introduce authenticated session management, CSRF protection, rate limiting, authorization checks on every API boundary, and explicit sync conflict/deletion policies behind `ProgressRepository`.
  - Run any future real Python or JS execution strictly inside isolated browser Web Workers (e.g., constrained Pyodide) or sandboxed iframes with memory/time limits and zero access to application secrets.
  - Review `npm audit` and dependency updates continuously before adding new packages.
