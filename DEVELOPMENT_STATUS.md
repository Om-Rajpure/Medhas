# MEDHAS — Development Status

**Last Updated:** 2026-12-12  
**Current Phase:** SQL Topic 03 Complete Educational Content & Interactive Learning Experiences Implemented

---

## 1. Completed Scope: SQL Topic 03 (`Relational Database Concepts`)

All five sections of SQL Topic 03 (`content/technologies/sql/topics/topic-03-relational-database-concepts/sections/*.mdx`, route `/technologies/sql/topic-03-relational-database-concepts`, total duration 28 minutes) are populated with original, beginner-friendly, technically accurate educational content across **Understand Completely**, **Revise for Exams**, and **Interview Preparation**.

### Sections Completed (Exact Top-Level Structure Preserved)
1. **Section 01 — Relational Model and E. F. Codd** (`01-relational-model-and-e-f-codd.mdx`, 6 min)
   - Pune college student records scenario, mathematical Relational Model (`Relation`, `Tuple`, `Attribute`, `Domain`, `Relation Schema`, `Relation Instance`), Dr. Edgar F. Codd's 1970 paper and Rule 0 + 12 rules clarification, and the four classroom design principles (`Atomic Cell Values`, `Multiple Related Tables`, `Metadata`, `Data Validation`) explicitly distinguished from Codd's complete 12+0 rules
   - `RelationalModelVisualizer`: Interactive Relational Model Hierarchy (`Database` / `STUDENT` & `BRANCH` tables / attributes / `STUDENT.BRANCH_ID -> BRANCH.BRANCH_ID` relationship) + Codd Theory vs. 12+0 Rules vs. 4 Principles scope switcher
   - 5 Knowledge Checkpoints, Exam Concept Card, comparison table, Flashcards, 3 Exam MCQs, and 3 Interview Q&As
2. **Section 02 — Tables, Rows, Columns and Cells** (`02-tables-rows-columns-and-cells.mdx`, 5 min)
   - Visual `STUDENT` (`1/A/CS`, `2/B/IT`, `3/C/ME`) explanation of Table vs. Relation, Row vs. Record vs. Tuple, Column vs. Attribute vs. Domain, and Cell (`row ∩ column` visual concept vs. formal attribute value)
   - `TableAnatomyVisualizer`: Interactive Table Anatomy Explorer allowing selection of Entire Table, Individual Row (rows 1–3), Individual Column (`SID`, `SNAME`, `BRANCH`), or Individual Cell with dynamic highlight and reset
   - Terminology revision table (`Table`, `Relation`, `Row`, `Column`, `Cell`, `Schema`, `Domain`), 5 Knowledge Checkpoints (including visual row/column/cell identification), Exam revision + Flashcards + 3 MCQs, and 3 Interview Q&As
3. **Section 03 — Atomic Values and Multiple Tables** (`03-atomic-values-and-multiple-tables.mdx`, 6 min)
   - Phone number trap (`101`, `201, 202`, `301, 302`) impact on searching, updating, deleting, consistency, and validation; improved atomic rows + First Normal Form (`1NF`) intro + row-repetition redundancy trade-off
   - Why multiple tables (`STUDENT` + `BRANCH`) avoid redundancy and anomalies (`Update Anomaly`, `Insertion Anomaly`, `Deletion Anomaly`), plus Primary Key (selected candidate key) & Foreign Key referential integrity (`STUDENT.BRANCH_ID -> BRANCH.BRANCH_ID`)
   - `AtomicAndMultiTableVisualizer`: Atomic Value Transformation Simulator (`Transform` + `Reset`), Multiple-Table `STUDENT <-> BRANCH` Relationship Explorer, and Anomaly Explorer (`Update`, `Insertion`, `Deletion`)
   - 6 Knowledge Checkpoints, 2 Exam Concept Cards, Flashcards, 3 Exam MCQs, and 4 Interview Q&As
4. **Section 04 — Metadata** (`04-metadata.mdx`, 5 min)
   - Photograph metadata example (`mypic.jpg`, `2 KB` illustrative sample, `JPG`, `400 x 600 pixels` illustrative sample) contrasting actual photo pixels with descriptive metadata
   - Relational metadata (`Data Dictionary`, `System Catalog`, and `Database Schema` vs. `Metadata` distinction), illustrative `STUDENT` Data (`1/Dinga/26`, `2/Dingi/26`) vs. illustrative `STUDENT` Metadata (`SID`, `SNAME`, `AGE`), and 6 reasons metadata matters
   - `MetadataInspectorVisualizer`: Data vs. Metadata Photograph Explorer + Simulated Database Metadata Inspector (`COLLEGE_DB` -> `STUDENT`/`BRANCH` -> columns & constraints)
   - 5 Knowledge Checkpoints, Exam Concept Card, Flashcards, 3 Exam MCQs, and 3 Interview Q&As
5. **Section 05 — Data Types and Constraints** (`05-data-types-and-constraints.mdx`, 6 min)
   - `STUDENT` columns (`SID`, `SNAME`, `AGE`, `EMAIL`, `JOIN_DATE`) with explicitly labeled **Oracle-oriented illustrative datatypes** (`NUMBER`, `VARCHAR2`, `DATE`) and overview of Oracle datatype families (`CHAR`, `VARCHAR2`, `NUMBER`, `DATE`, `CLOB`, `BLOB`) reserving full length/storage rules for Topics 04–05
   - Six constraints (`NOT NULL`, `UNIQUE`, `PRIMARY KEY`, `FOREIGN KEY`, `CHECK (AGE >= 18)`, `DEFAULT`), `Datatype` vs. `Constraint` comparison, and 6 beginner mistakes (`VARCHAR2` dialect portability, `UNIQUE` vs. `PRIMARY KEY`, `NULL` vs. `0` vs. empty string `''` including Oracle behavior, FK column naming)
   - `DataValidationLabVisualizer`: Simulated `STUDENT` validation editor with presets (`Valid Student`, `Empty SNAME`, `Text in AGE`, `AGE Below 18`, `Duplicate SID`, `Duplicate EMAIL`), rule/column feedback, and Reset
   - End-of-Topic Summary (`Quick Recap`, `Visual Concept Map` via `Topic03ConceptMap`, 16 Important Keywords, **10-Question Mixed Final Assessment**, and Topic 04 preview), 6 Knowledge Checkpoints, Exam revision, and 4 Interview Q&As (17 total Interview Q&As across Topic 03)

---

## 2. Prior Completed Topics (Intact & Verified)

- **Topic 01 — SQL & Database Fundamentals** (`/technologies/sql/topic-01-sql-database-fundamentals`): All 5 sections, visualizers, quizzes, bookmarks, and completion verified.
- **Topic 02 — Database Management Systems** (`/technologies/sql/topic-02-database-management-systems`): All 4 sections, visualizers, quizzes, and navigation verified.

---

## 3. Files Created or Modified in Topic 03

- **Metadata & Content:**
  - `content/technologies/sql/topics/topic-03-relational-database-concepts/topic.json`
  - `content/technologies/sql/topics/topic-03-relational-database-concepts/sections/01-relational-model-and-e-f-codd.mdx`
  - `content/technologies/sql/topics/topic-03-relational-database-concepts/sections/02-tables-rows-columns-and-cells.mdx`
  - `content/technologies/sql/topics/topic-03-relational-database-concepts/sections/03-atomic-values-and-multiple-tables.mdx`
  - `content/technologies/sql/topics/topic-03-relational-database-concepts/sections/04-metadata.mdx`
  - `content/technologies/sql/topics/topic-03-relational-database-concepts/sections/05-data-types-and-constraints.mdx`
- **Visualizers & Registry:**
  - `src/components/visualizers/RelationalModelVisualizer.tsx` (`RelationalModelVisualizer`, `Topic03ConceptMap`)
  - `src/components/visualizers/TableAnatomyVisualizer.tsx`
  - `src/components/visualizers/AtomicAndMultiTableVisualizer.tsx`
  - `src/components/visualizers/MetadataInspectorVisualizer.tsx`
  - `src/components/visualizers/DataValidationLabVisualizer.tsx`
  - `src/components/visualizers/LazyVisualizers.tsx`
  - `src/components/mdx/MdxContent.tsx`
- **Tests:**
  - `tests/unit/components.test.tsx` (added Topic 03 unit test suite covering Sections 01–05 visualizers)
  - `tests/e2e/medhas-full.spec.ts` (added Topic 03 overview + Sections 01–05 to all 9 viewport checks + dedicated Topic 03 E2E interactive/mode/assessment/navigation suite)

---

## 4. Content Accuracy Observations & Topic Boundaries

1. **Codd Rules vs. Classroom Principles:** Kept Codd's 1970 Relational Model and Rule 0 + 12 rules separate from the 4 classroom design principles in the notes rather than mislabeling those 4 points as Codd's entire rule set.
2. **Mathematical Relation vs. Visual Cell:** Clarified that `cell` describes the visual table box, whereas relational theory speaks of tuples and attribute values.
3. **1NF & Anomaly Trade-off:** Explained that making `PH_NO` atomic in one table introduces row repetition redundancy, motivating separated `STUDENT` and `BRANCH` tables.
4. **Database Schema vs. Metadata:** Distinguished structural schema blueprints from catalog metadata stored across vendor-specific system catalogs / `information_schema` views.
5. **Oracle Dialect Labeling & Topic 04 Boundary:** Explicitly labeled `VARCHAR2`, `NUMBER`, `DATE`, `CLOB`, and `BLOB` as Oracle-oriented syntax, contrasted `NULL` / `0` / `''` (including Oracle treating `''` as `NULL`), and reserved detailed `CHAR`, `VARCHAR2`, `VARCHAR`, `CLOB`, and `BLOB` storage/sizing for Topic 04.

---

## 5. Verification Results (Executed After Final Code Edit)

- `npm run typecheck` (`tsc --noEmit`): **Passed** (0 errors)
- `npm run lint` (`eslint .`): **Passed** (0 errors, 0 warnings)
- `npm test` (`vitest run`): **Passed** — 6 test files, 28 tests passed (`url-security`, `search`, `storage`, `content-discovery`, `brand-footer`, `components`)
- `npm run build` (`next build`): **Passed** — 61/61 static/SSG routes + dynamic `/search`
- `$env:PLAYWRIGHT_PORT="3100"; npm run test:e2e`: **Passed** — 20/20 Playwright E2E tests passed across `320px`, `360px`, `375px`, `390px`, `430px`, `768px`, `1024px`, `1280px`, and `1440px` (zero horizontal overflow, zero console/page errors, all 5 Topic 03 sections, 3 modes, visualizers, 10-question assessment, and Topic 02/04 navigation verified).

---

## 6. Known Issues & Remaining Work

1. **Topics 04–05 Content Pending:** `Topic 04 — Oracle Character & Large Object Data Types` and `Topic 05 — Oracle Date & Numeric Data Types` retain structural placeholders pending the next content phases.
2. **Client-Side Simulations:** Topic 03 interactive labs (`MetadataInspectorVisualizer`, `DataValidationLabVisualizer`, `AtomicAndMultiTableVisualizer`) are deterministic client simulations without any backend or arbitrary SQL execution.
3. **Local Port 3000 Occupied:** An existing `next dev` process (`PID 9856`) held port `3000` locally, so Playwright E2E executed cleanly against a fresh build on port `3100` (`PLAYWRIGHT_PORT=3100`).
