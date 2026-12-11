"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownUp,
  Columns3,
  Database,
  Filter,
  KeyRound,
  Link2,
  RotateCcw,
  Rows3,
  StepBack,
  StepForward,
  Table2,
} from "lucide-react";
import { cn } from "@/lib/utils";

type ExplorerTab = "structure" | "execution";
type StructureFocus = "table" | "row" | "column" | "pk" | "fk";
type QueryPresetId = "high_cgpa" | "is_null" | "equals_null" | "alias_order";

interface StudentRow {
  student_id: number;
  full_name: string;
  city: string;
  cgpa: number;
  mentor_id: number | null;
}

interface MentorRow {
  mentor_id: number;
  mentor_name: string;
  track: string;
}

const STUDENTS: StudentRow[] = [
  { student_id: 101, full_name: "Ananya Sharma", city: "Pune", cgpa: 8.9, mentor_id: 1 },
  { student_id: 102, full_name: "Rohan Verma", city: "Bengaluru", cgpa: 7.8, mentor_id: 2 },
  { student_id: 103, full_name: "Priya Nair", city: "Kochi", cgpa: 9.2, mentor_id: 1 },
  { student_id: 104, full_name: "Karthik Reddy", city: "Hyderabad", cgpa: 8.5, mentor_id: null },
  { student_id: 105, full_name: "Sneha Kulkarni", city: "Nagpur", cgpa: 8.1, mentor_id: 2 },
];

const MENTORS: MentorRow[] = [
  { mentor_id: 1, mentor_name: "Vikram Joshi", track: "SQL & Data" },
  { mentor_id: 2, mentor_name: "Meera Iyer", track: "Analytics" },
];

const STRUCTURE_INFO: Record<
  StructureFocus,
  { label: string; title: string; summary: string; detail: string }
> = {
  table: {
    label: "Table",
    title: "Table (Relation): students & mentors",
    summary: "A structured collection of related records organized into rows and columns.",
    detail:
      "Each table tracks one kind of entity — here `students` stores learner records and `mentors` stores mentor records, avoiding repeated mentor names inside every student row.",
  },
  row: {
    label: "Row (Record)",
    title: "Row / Record: student_id = 103 (Priya Nair)",
    summary: "One complete horizontal entry representing a single entity instance.",
    detail:
      "Row 103 stores every fact about one specific student (`Priya Nair`, `Kochi`, `9.2`, `mentor_id = 1`). Every row in `students` follows the exact same column structure.",
  },
  column: {
    label: "Column (Attribute)",
    title: "Column / Attribute: cgpa",
    summary: "One vertical field enforcing a consistent type of fact across all rows.",
    detail:
      "The `cgpa` column holds numeric grade averages for every student in the table. Unlike a loose spreadsheet, relational columns keep data types consistent.",
  },
  pk: {
    label: "Primary Key",
    title: "Primary Key: students.student_id & mentors.mentor_id",
    summary: "A column (or set of columns) that uniquely identifies every row and cannot be NULL.",
    detail:
      "Notice `student_id` (101–105) never repeats and is never NULL. Even if two students share the same name or city, their Primary Key guarantees each record stays unambiguous.",
  },
  fk: {
    label: "Foreign Key",
    title: "Foreign Key: students.mentor_id -> mentors.mentor_id",
    summary: "A column referencing a Primary Key in another table to connect related data.",
    detail:
      "Students 101 and 103 point to `mentor_id = 1` (Vikram Joshi). Student 104 (Karthik Reddy) has `mentor_id = NULL` because no mentor is assigned yet — Foreign Keys can be NULL when optional.",
  },
};

interface QueryPreset {
  id: QueryPresetId;
  label: string;
  sql: string;
  dialectNote: string;
  whereDescription: string;
  selectColumns: Array<keyof StudentRow | "learner_name">;
  orderByDescription: string;
  predicate: (row: StudentRow) => boolean;
  sortComparator: ((a: StudentRow, b: StudentRow) => number) | null;
}

const QUERY_PRESETS: Record<QueryPresetId, QueryPreset> = {
  high_cgpa: {
    id: "high_cgpa",
    label: "Filter & Sort (WHERE + ORDER BY)",
    sql: `SELECT full_name, city, cgpa\nFROM students\nWHERE cgpa >= 8.5\nORDER BY cgpa DESC;`,
    dialectNote: "Standard ANSI SQL",
    whereDescription: "Keeps only rows where cgpa >= 8.5 (rows 101, 103, and 104 pass).",
    selectColumns: ["full_name", "city", "cgpa"],
    orderByDescription: "Sorts surviving rows by cgpa descending (9.2 -> 8.9 -> 8.5).",
    predicate: (row) => row.cgpa >= 8.5,
    sortComparator: (a, b) => b.cgpa - a.cgpa,
  },
  is_null: {
    id: "is_null",
    label: "Missing Values (IS NULL)",
    sql: `SELECT student_id, full_name, mentor_id\nFROM students\nWHERE mentor_id IS NULL;`,
    dialectNote: "Standard ANSI SQL",
    whereDescription:
      "Tests for missing mentor_id using IS NULL. Only student 104 (Karthik Reddy) has NULL.",
    selectColumns: ["student_id", "full_name", "mentor_id"],
    orderByDescription: "No ORDER BY clause — rows remain in table scan order.",
    predicate: (row) => row.mentor_id === null,
    sortComparator: null,
  },
  equals_null: {
    id: "equals_null",
    label: "Common Trap (= NULL)",
    sql: `SELECT student_id, full_name, mentor_id\nFROM students\nWHERE mentor_id = NULL;`,
    dialectNote: "Standard ANSI SQL",
    whereDescription:
      "TRAP: Comparing with = NULL evaluates to UNKNOWN for every row (even when mentor_id is NULL!), so 0 rows pass.",
    selectColumns: ["student_id", "full_name", "mentor_id"],
    orderByDescription: "0 rows remain to sort.",
    predicate: () => false,
    sortComparator: null,
  },
  alias_order: {
    id: "alias_order",
    label: "Alias & Execution Order",
    sql: `SELECT full_name AS learner_name, cgpa\nFROM students\nWHERE cgpa >= 8.0\nORDER BY cgpa DESC;`,
    dialectNote: "Standard ANSI SQL",
    whereDescription:
      "WHERE runs BEFORE SELECT, so it filters using the real column `cgpa >= 8.0` (4 rows pass). An alias like `learner_name` does not exist yet during WHERE.",
    selectColumns: ["learner_name", "cgpa"],
    orderByDescription:
      "ORDER BY runs AFTER SELECT, sorting the 4 projected rows by cgpa descending.",
    predicate: (row) => row.cgpa >= 8.0,
    sortComparator: (a, b) => b.cgpa - a.cgpa,
  },
};

const EXECUTION_STEPS = [
  { key: "from", label: "1. FROM", icon: Database },
  { key: "where", label: "2. WHERE", icon: Filter },
  { key: "select", label: "3. SELECT", icon: Columns3 },
  { key: "orderby", label: "4. ORDER BY", icon: ArrowDownUp },
] as const;

export function SQLFoundationsExplorer() {
  const [tab, setTab] = useState<ExplorerTab>("structure");
  const [focus, setFocus] = useState<StructureFocus>("table");
  const [presetId, setPresetId] = useState<QueryPresetId>("high_cgpa");
  const [stepIdx, setStepIdx] = useState<number>(0);

  const preset = QUERY_PRESETS[presetId];
  const currentStep = EXECUTION_STEPS[stepIdx] ?? EXECUTION_STEPS[0];

  const evaluatedRows = useMemo(() => {
    const filtered = STUDENTS.filter(preset.predicate);
    const sorted = preset.sortComparator ? [...filtered].sort(preset.sortComparator) : filtered;
    return { filtered, sorted };
  }, [preset]);

  const activeStructure = STRUCTURE_INFO[focus];

  return (
    <section
      aria-label="Interactive SQL Foundations Explorer"
      className="my-6 max-w-full min-w-0 overflow-hidden rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-blue-soft text-accent-blue">
            <Table2 className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-base font-extrabold text-ink">
              Interactive SQL Foundations Explorer
            </h3>
            <p className="text-xs text-ink-muted">
              Deterministic browser simulation · Sample dataset (no live database connection)
            </p>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="SQL Foundations Explorer Mode"
          className="inline-flex flex-wrap rounded-xl border border-border-warm bg-canvas p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "structure"}
            onClick={() => setTab("structure")}
            className={cn(
              "min-h-10 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors",
              tab === "structure"
                ? "bg-brand-orange text-white"
                : "text-ink-muted hover:text-ink",
            )}
          >
            Tables &amp; Keys
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "execution"}
            onClick={() => setTab("execution")}
            className={cn(
              "min-h-10 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors",
              tab === "execution"
                ? "bg-accent-blue text-white"
                : "text-ink-muted hover:text-ink",
            )}
          >
            Query Execution Stepper
          </button>
        </div>
      </div>

      {tab === "structure" ? (
        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Inspect relational concept">
              {(
                [
                  { id: "table", icon: Table2 },
                  { id: "row", icon: Rows3 },
                  { id: "column", icon: Columns3 },
                  { id: "pk", icon: KeyRound },
                  { id: "fk", icon: Link2 },
                ] as const
              ).map(({ id, icon: Icon }) => {
                const active = focus === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFocus(id)}
                    className={cn(
                      "inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors",
                      active
                        ? "border-brand-orange bg-brand-orange-tint text-brand-orange"
                        : "border-border-warm bg-canvas text-ink hover:border-brand-orange/45",
                    )}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{STRUCTURE_INFO[id].label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setFocus("table")}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>

          {/* Concept Callout */}
          <div className="rounded-xl border border-accent-blue/25 bg-accent-blue-soft/50 p-4">
            <p className="text-sm font-extrabold text-ink">{activeStructure.title}</p>
            <p className="mt-1 text-sm font-medium text-ink">{activeStructure.summary}</p>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">{activeStructure.detail}</p>
          </div>

          {/* Linked Tables */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div
              className={cn(
                "min-w-0 overflow-x-auto rounded-xl border p-3 lg:col-span-8",
                focus === "table"
                  ? "border-brand-orange bg-brand-orange-tint/20"
                  : "border-border-warm bg-canvas",
              )}
            >
              <p className="mb-2 font-mono text-xs font-bold text-ink">
                students{" "}
                <span className="font-normal text-ink-muted">(PK: student_id · FK: mentor_id)</span>
              </p>
              <table className="w-full min-w-[420px] text-left font-mono text-xs">
                <thead>
                  <tr className="border-b border-border-warm text-ink-muted">
                    <th
                      className={cn(
                        "px-2 py-2",
                        focus === "pk" && "rounded-t bg-brand-orange/15 text-brand-orange",
                      )}
                    >
                      student_id (PK)
                    </th>
                    <th className="px-2 py-2">full_name</th>
                    <th className="px-2 py-2">city</th>
                    <th
                      className={cn(
                        "px-2 py-2",
                        focus === "column" && "rounded-t bg-accent-blue/15 text-accent-blue",
                      )}
                    >
                      cgpa
                    </th>
                    <th
                      className={cn(
                        "px-2 py-2",
                        focus === "fk" && "rounded-t bg-accent-purple/15 text-accent-purple",
                      )}
                    >
                      mentor_id (FK)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-warm/60">
                  {STUDENTS.map((s) => {
                    const rowHighlighted = focus === "row" && s.student_id === 103;
                    return (
                      <tr
                        key={s.student_id}
                        className={cn(rowHighlighted && "bg-brand-orange-tint font-bold")}
                      >
                        <td
                          className={cn(
                            "px-2 py-2",
                            focus === "pk" && "bg-brand-orange/10 font-bold text-brand-orange",
                          )}
                        >
                          {s.student_id}
                        </td>
                        <td className="px-2 py-2 text-ink">{s.full_name}</td>
                        <td className="px-2 py-2 text-ink-muted">{s.city}</td>
                        <td
                          className={cn(
                            "px-2 py-2",
                            focus === "column" && "bg-accent-blue/10 font-bold text-accent-blue",
                          )}
                        >
                          {s.cgpa.toFixed(1)}
                        </td>
                        <td
                          className={cn(
                            "px-2 py-2",
                            focus === "fk" && "bg-accent-purple/10 font-bold text-accent-purple",
                          )}
                        >
                          {s.mentor_id === null ? "NULL" : s.mentor_id}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div
              className={cn(
                "min-w-0 overflow-x-auto rounded-xl border p-3 lg:col-span-4",
                focus === "table"
                  ? "border-brand-orange bg-brand-orange-tint/20"
                  : "border-border-warm bg-canvas",
              )}
            >
              <p className="mb-2 font-mono text-xs font-bold text-ink">
                mentors <span className="font-normal text-ink-muted">(PK: mentor_id)</span>
              </p>
              <table className="w-full min-w-[240px] text-left font-mono text-xs">
                <thead>
                  <tr className="border-b border-border-warm text-ink-muted">
                    <th
                      className={cn(
                        "px-2 py-2",
                        (focus === "pk" || focus === "fk") &&
                          "rounded-t bg-brand-orange/15 text-brand-orange",
                      )}
                    >
                      mentor_id
                    </th>
                    <th className="px-2 py-2">mentor_name</th>
                    <th className="px-2 py-2">track</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-warm/60">
                  {MENTORS.map((m) => (
                    <tr key={m.mentor_id}>
                      <td
                        className={cn(
                          "px-2 py-2",
                          (focus === "pk" || focus === "fk") &&
                            "bg-brand-orange/10 font-bold text-brand-orange",
                        )}
                      >
                        {m.mentor_id}
                      </td>
                      <td className="px-2 py-2 text-ink">{m.mentor_name}</td>
                      <td className="px-2 py-2 text-ink-muted">{m.track}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {/* Preset Selector */}
          <div className="flex flex-wrap gap-2" role="group" aria-label="Choose SQL query preset">
            {(Object.keys(QUERY_PRESETS) as QueryPresetId[]).map((id) => {
              const item = QUERY_PRESETS[id];
              const active = presetId === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setPresetId(id);
                    setStepIdx(0);
                  }}
                  className={cn(
                    "min-h-11 rounded-xl border px-3 py-2 text-xs font-bold transition-colors",
                    active
                      ? "border-accent-blue bg-accent-blue text-white"
                      : "border-border-warm bg-canvas text-ink hover:border-accent-blue/45",
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* SQL Preview */}
          <div className="overflow-x-auto rounded-xl border border-[#2D2A27] bg-[#1E1D1B] p-4">
            <div className="mb-2 flex items-center justify-between gap-2 text-[11px] font-mono text-white/65">
              <span>{preset.dialectNote}</span>
              <span>Simulated on `students`</span>
            </div>
            <pre className="m-0 font-mono text-xs leading-relaxed text-[#F5F2ED] sm:text-sm">
              <code>{preset.sql}</code>
            </pre>
          </div>

          {/* Stepper Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-warm bg-canvas p-3">
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Logical execution step">
              {EXECUTION_STEPS.map((step, idx) => {
                const Icon = step.icon;
                const active = stepIdx === idx;
                return (
                  <button
                    key={step.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setStepIdx(idx)}
                    className={cn(
                      "inline-flex min-h-10 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-xs font-bold transition-colors",
                      active
                        ? "border-brand-orange bg-brand-orange text-white"
                        : "border-border-warm bg-surface text-ink-muted hover:text-ink",
                    )}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{step.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={stepIdx === 0}
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                aria-label="Previous execution step"
                className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-border-warm bg-surface px-3 py-1.5 text-xs font-semibold text-ink disabled:opacity-45"
              >
                <StepBack className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Prev</span>
              </button>
              <button
                type="button"
                disabled={stepIdx === EXECUTION_STEPS.length - 1}
                onClick={() => setStepIdx((i) => Math.min(EXECUTION_STEPS.length - 1, i + 1))}
                aria-label="Next execution step"
                className="inline-flex min-h-10 items-center gap-1 rounded-lg bg-brand-orange px-3 py-1.5 text-xs font-bold text-white disabled:opacity-45"
              >
                <span>Next</span>
                <StepForward className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setStepIdx(0)}
                aria-label="Reset execution stepper"
                className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-border-warm bg-surface px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Step Explanation */}
          <div className="rounded-xl border border-accent-blue/25 bg-accent-blue-soft/45 p-3.5 text-sm text-ink">
            <span className="font-mono text-xs font-bold text-accent-blue uppercase">
              Active Stage: {currentStep.label}
            </span>
            <p className="mt-1 leading-relaxed">
              {currentStep.key === "from" &&
                `Loads all ${STUDENTS.length} rows from the \`students\` table as the working dataset.`}
              {currentStep.key === "where" && preset.whereDescription}
              {currentStep.key === "select" &&
                `Projects only the requested output columns (${preset.selectColumns.join(", ")}), applying any column alias (AS).`}
              {currentStep.key === "orderby" && preset.orderByDescription}
            </p>
          </div>

          {/* Stage Output Table */}
          <div className="overflow-x-auto rounded-xl border border-border-warm bg-canvas p-3">
            <table className="w-full min-w-[380px] text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-border-warm text-ink-muted">
                  {(stepIdx < 2
                    ? (["student_id", "full_name", "city", "cgpa", "mentor_id"] as const)
                    : preset.selectColumns
                  ).map((col) => (
                    <th key={col} className="px-2.5 py-2 font-bold text-ink">
                      {col}
                    </th>
                  ))}
                  {stepIdx === 1 && <th className="px-2.5 py-2 font-bold text-ink">WHERE match?</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-warm/60">
                {stepIdx === 0 &&
                  STUDENTS.map((row) => (
                    <tr key={row.student_id}>
                      <td className="px-2.5 py-2">{row.student_id}</td>
                      <td className="px-2.5 py-2">{row.full_name}</td>
                      <td className="px-2.5 py-2">{row.city}</td>
                      <td className="px-2.5 py-2">{row.cgpa.toFixed(1)}</td>
                      <td className="px-2.5 py-2">{row.mentor_id ?? "NULL"}</td>
                    </tr>
                  ))}

                {stepIdx === 1 &&
                  STUDENTS.map((row) => {
                    const passed = preset.predicate(row);
                    return (
                      <tr
                        key={row.student_id}
                        className={cn(
                          passed ? "bg-accent-green-soft/60 text-ink" : "bg-accent-red-soft/40 text-ink-muted line-through",
                        )}
                      >
                        <td className="px-2.5 py-2">{row.student_id}</td>
                        <td className="px-2.5 py-2">{row.full_name}</td>
                        <td className="px-2.5 py-2">{row.city}</td>
                        <td className="px-2.5 py-2">{row.cgpa.toFixed(1)}</td>
                        <td className="px-2.5 py-2">{row.mentor_id ?? "NULL"}</td>
                        <td className="px-2.5 py-2 font-bold no-underline">
                          {passed ? "PASS" : "FILTERED OUT"}
                        </td>
                      </tr>
                    );
                  })}

                {stepIdx >= 2 &&
                  (evaluatedRows.filtered.length === 0 ? (
                    <tr>
                      <td
                        colSpan={preset.selectColumns.length}
                        className="px-2.5 py-4 text-center text-ink-muted"
                      >
                        0 rows returned (empty result set)
                      </td>
                    </tr>
                  ) : (
                    (stepIdx === 2 ? evaluatedRows.filtered : evaluatedRows.sorted).map((row) => (
                      <tr key={row.student_id} className="bg-surface">
                        {preset.selectColumns.map((col) => (
                          <td key={col} className="px-2.5 py-2 text-ink">
                            {col === "learner_name"
                              ? row.full_name
                              : col === "cgpa"
                                ? row.cgpa.toFixed(1)
                                : row[col] ?? "NULL"}
                          </td>
                        ))}
                      </tr>
                    ))
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
