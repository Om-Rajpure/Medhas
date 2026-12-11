# MEDHAS Project Instructions

**Product:** MEDHAS (`Learn. Experiment. Master.`)  
**Parent Company:** OS7 ([https://os7.in](https://os7.in))  
**Reference Specs:** `docs/PRD.docx`, `docs/TRD.docx`, `docs/DESIGN_SYSTEM_UX.docx`, `Reference docs/MEDHAS_Master_Development_Prompt.docx`

## Core Engineering Rules
1. **Architecture:** Next.js App Router, React, TypeScript (`strict: true`), Tailwind CSS v4. Server Components by default; Client Components only where state or browser APIs require them.
2. **Design Tokens:** Primary Orange `#C65D25`, Orange Hover `#A94B1C`, Canvas `#FAF8F5`, Surface `#FFFFFF`, Ink `#202020`, Muted `#716A63`, Border `#E8E3DD`. Typography: `Manrope` (UI/prose) and `JetBrains Mono` (code/technical).
3. **Brand & Attribution:** Keep `Reference docs/Medhas Tech Logo with Orange Accents.png` untouched. Use `public/brand/` assets responsively without distortion. Footer must state `"MEDHAS is a product by OS7"` linking to `https://os7.in`.
4. **Content Publishing Workflow:** Add new lessons as MDX files under `content/technologies/<tech>/lessons/<slug>.mdx`. Every published lesson is automatically discovered, validated, indexed for search, and added to `sitemap.xml`. Keep `status: "draft"` for unpublished work.
5. **Security:** Never execute user code on the server, never pass untrusted HTML to `dangerouslySetInnerHTML`, keep `blockJS: true` on MDX, validate external URLs via `src/lib/security/url.ts`, and access `localStorage` exclusively through `src/lib/storage/localStorageRepository.ts`.
6. **Mobile-First:** Verify all new components and lessons at `320px`–`1440px` with zero horizontal page overflow.
