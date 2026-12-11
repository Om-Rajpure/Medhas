"use client";

import { useState } from "react";
import {
  ArrowDown,
  Database,
  FileSpreadsheet,
  FolderOpen,
  Play,
  RotateCcw,
  Server,
  Terminal,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";

type QueryKey = "all" | "it" | "cs" | "mumbai";

interface StudentSampleRow {
  student_id: number;
  name: string;
  branch: "IT" | "CS" | "EXTC";
  city: string;
}

const SAMPLE_STUDENTS: StudentSampleRow[] = [
  { student_id: 101, name: "Rahul", branch: "IT", city: "Mumbai" },
  { student_id: 102, name: "Priya", branch: "CS", city: "Pune" },
  { student_id: 103, name: "Aman", branch: "IT", city: "Nashik" },
  { student_id: 104, name: "Sneha", branch: "EXTC", city: "Mumbai" },
];

const FLOW_STAGES = [
  {
    id: "user",
    title: "User / Application",
    icon: User,
    summary: "A college portal, mobile app, or student initiates a request (e.g., 'Show IT branch students').",
  },
  {
    id: "sql",
    title: "SQL Query",
    icon: Terminal,
    summary: "The request is translated into a standardized SQL statement such as SELECT * FROM students WHERE branch = 'IT';.",
  },
  {
    id: "dbms",
    title: "Relational DBMS",
    icon: Server,
    summary: "DBMS software parses the SQL query, checks permissions, and locates the matching records.",
  },
  {
    id: "database",
    title: "Database",
    icon: Database,
    summary: "The organized collection of student tables stored on disk supplies the underlying rows.",
  },
  {
    id: "result",
    title: "Query Result",
    icon: FileSpreadsheet,
    summary: "Only the matching rows and requested columns are returned cleanly as a structured result table.",
  },
] as const;

interface PredefinedQuery {
  label: string;
  selectClause: string;
  fromClause: string;
  whereClause?: string;
  plainExplanation: string;
  matchReason: string;
  predicate: (row: StudentSampleRow) => boolean;
}

const PREDEFINED_QUERIES: Record<QueryKey, PredefinedQuery> = {
  all: {
    label: "Show all students",
    selectClause: "SELECT *",
    fromClause: "FROM students",
    plainExplanation: "Fetch every column (*) for every student row stored in the students table.",
    matchReason: "No WHERE filter is applied, so all 4 student rows match and appear in the output.",
    predicate: () => true,
  },
  it: {
    label: "Show IT students",
    selectClause: "SELECT *",
    fromClause: "FROM students",
    whereClause: "WHERE branch = 'IT'",
    plainExplanation: "Read the students table and return all columns only where branch equals 'IT'.",
    matchReason: "Rahul (101) and Aman (103) have branch = 'IT'; Priya (CS) and Sneha (EXTC) are filtered out.",
    predicate: (r) => r.branch === "IT",
  },
  cs: {
    label: "Show CS students",
    selectClause: "SELECT *",
    fromClause: "FROM students",
    whereClause: "WHERE branch = 'CS'",
    plainExplanation: "Read the students table and keep only records belonging to the 'CS' branch.",
    matchReason: "Only Priya (102) has branch = 'CS'.",
    predicate: (r) => r.branch === "CS",
  },
  mumbai: {
    label: "Show students from Mumbai",
    selectClause: "SELECT *",
    fromClause: "FROM students",
    whereClause: "WHERE city = 'Mumbai'",
    plainExplanation: "Filter the students table to keep only learners whose city is 'Mumbai'.",
    matchReason: "Rahul (101) and Sneha (104) have city = 'Mumbai'; Priya (Pune) and Aman (Nashik) do not match.",
    predicate: (r) => r.city === "Mumbai",
  },
};

export function CollegeChaosComparison() {
  const [view, setView] = useState<"messy" | "organized">("messy");

  return (
    <section
      aria-label="College Record Room vs Organized Database"
      className="my-6 rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-extrabold text-ink">
            Mumbai College Scenario: 5,000 Students
          </h3>
          <p className="text-xs text-ink-muted">
            Switch between scattered Excel files and an organized relational database.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-border-warm bg-canvas p-1" role="tablist" aria-label="Storage comparison view">
          <button
            type="button"
            role="tab"
            aria-selected={view === "messy"}
            onClick={() => setView("messy")}
            className={cn(
              "min-h-10 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors",
              view === "messy"
                ? "bg-accent-red text-white"
                : "text-ink-muted hover:text-ink",
            )}
          >
            Scattered Excel Files
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === "organized"}
            onClick={() => setView("organized")}
            className={cn(
              "min-h-10 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors",
              view === "organized"
                ? "bg-accent-green text-white"
                : "text-ink-muted hover:text-ink",
            )}
          >
            Organized SQL Database
          </button>
        </div>
      </div>

      {view === "messy" ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-accent-red/25 bg-accent-red-soft/50 p-3.5">
            <div className="flex items-center gap-2 text-xs font-bold text-accent-red">
              <FolderOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Attendance_IT_2026_Final_v3.xlsx</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ink">
              Rahul&apos;s phone number updated here, but <strong>outdated</strong> in the Exam
              Fee sheet.
            </p>
          </div>
          <div className="rounded-xl border border-accent-red/25 bg-accent-red-soft/50 p-3.5">
            <div className="flex items-center gap-2 text-xs font-bold text-accent-red">
              <FolderOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Marks_Sem4_Copy(2).xlsx</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ink">
              Finding one student&apos;s marks across 5,000 rows and 40 department sheets takes
              manual searching.
            </p>
          </div>
          <div className="rounded-xl border border-accent-red/25 bg-accent-red-soft/50 p-3.5">
            <div className="flex items-center gap-2 text-xs font-bold text-accent-red">
              <FolderOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Fee_Records_Backup.xlsx</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ink">
              Generating an IT-department summary requires copying and merging files manually.
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-4 rounded-xl border border-accent-green/30 bg-accent-green-soft/50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-accent-green">
              <Database className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Centralized College Database + SQL</span>
            </div>
            <span className="font-mono text-[11px] font-semibold text-ink">
              1 query &rarr; instant answer
            </span>
          </div>
          <ul className="mt-2.5 grid gap-2 text-xs text-ink sm:grid-cols-3">
            <li className="rounded-lg border border-border-warm bg-surface p-2.5">
              <strong>One Source of Truth:</strong> Update Rahul&apos;s contact once instead of in
              multiple files.
            </li>
            <li className="rounded-lg border border-border-warm bg-surface p-2.5">
              <strong>Instant Lookup:</strong> Filter 5,000 records by roll number or branch in a
              single query.
            </li>
            <li className="rounded-lg border border-border-warm bg-surface p-2.5">
              <strong>Department Reports:</strong> Retrieve IT-branch attendance, marks, or fees on
              demand.
            </li>
          </ul>
        </div>
      )}
    </section>
  );
}

export function SqlIntroVisualizer() {
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [selectedQuery, setSelectedQuery] = useState<QueryKey>("it");
  const [activeClause, setActiveClause] = useState<"select" | "from" | "where">("where");

  const stage = FLOW_STAGES[activeStageIdx] ?? FLOW_STAGES[0];
  const query = PREDEFINED_QUERIES[selectedQuery];
  const resultRows = SAMPLE_STUDENTS.filter(query.predicate);

  return (
    <div className="my-6 space-y-6">
      {/* 1. Interactive SQL Communication Flow */}
      <section
        aria-label="How SQL Communication Works"
        className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-ink">
              Interactive Flow: How SQL Talks to a Database
            </h3>
            <p className="text-xs text-ink-muted">
              Click any step below to see what happens between your request and the final result.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveStageIdx((i) => (i + 1) % FLOW_STAGES.length)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-brand-orange px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-orange-hover"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Step Next</span>
          </button>
        </div>

        <div className="mt-4 flex flex-col items-stretch gap-2">
          {FLOW_STAGES.map((item, idx) => {
            const Icon = item.icon;
            const active = idx === activeStageIdx;
            return (
              <div key={item.id} className="flex flex-col items-center">
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveStageIdx(idx)}
                  className={cn(
                    "flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-left transition-colors",
                    active
                      ? "border-brand-orange bg-brand-orange-tint/70 text-ink"
                      : "border-border-warm bg-canvas text-ink-muted hover:border-brand-orange/45 hover:text-ink",
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg",
                        active ? "bg-brand-orange text-white" : "bg-surface text-ink",
                      )}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-extrabold sm:text-sm">
                      {idx + 1}. {item.title}
                    </span>
                  </span>
                  {active && (
                    <span className="rounded-md bg-brand-orange px-2 py-0.5 font-mono text-[10px] font-bold text-white uppercase">
                      Active
                    </span>
                  )}
                </button>
                {idx < FLOW_STAGES.length - 1 && (
                  <ArrowDown className="my-0.5 h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-4 rounded-xl border border-accent-blue/25 bg-accent-blue-soft/50 p-3.5 text-sm text-ink">
          <p className="font-bold text-accent-blue">
            Step {activeStageIdx + 1}: {stage.title}
          </p>
          <p className="mt-1 leading-relaxed">{stage.summary}</p>
        </div>
      </section>

      {/* 2. Predefined Safe SQL Query Explorer */}
      <section
        aria-label="SQL Query Explorer"
        className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-ink">SQL Query Explorer</h3>
            <p className="text-xs text-ink-muted">
              Controlled SQL simulation · Predefined safe queries on sample `students` data (no live
              database)
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedQuery("it");
              setActiveClause("where");
            }}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        {/* Query Buttons */}
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Select predefined query">
          {(Object.keys(PREDEFINED_QUERIES) as QueryKey[]).map((key) => {
            const active = selectedQuery === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setSelectedQuery(key);
                  setActiveClause(PREDEFINED_QUERIES[key].whereClause ? "where" : "select");
                }}
                className={cn(
                  "min-h-11 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors",
                  active
                    ? "border-brand-orange bg-brand-orange text-white"
                    : "border-border-warm bg-canvas text-ink hover:border-brand-orange/45",
                )}
              >
                {PREDEFINED_QUERIES[key].label}
              </button>
            );
          })}
        </div>

        {/* Interactive Clause-Highlighted SQL Box */}
        <div className="mt-4 rounded-xl border border-[#2D2A27] bg-[#1E1D1B] p-4 font-mono text-xs text-[#F5F2ED] sm:text-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/65">
            <span>Oracle-compatible SQL · Tap a clause to inspect</span>
            <span>{resultRows.length} rows matched</span>
          </div>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => setActiveClause("select")}
              className={cn(
                "block w-full rounded px-2 py-1 text-left transition-colors",
                activeClause === "select" ? "bg-brand-orange/30 text-white" : "hover:bg-white/10",
              )}
            >
              {query.selectClause}
            </button>
            <button
              type="button"
              onClick={() => setActiveClause("from")}
              className={cn(
                "block w-full rounded px-2 py-1 text-left transition-colors",
                activeClause === "from" ? "bg-brand-orange/30 text-white" : "hover:bg-white/10",
              )}
            >
              {query.fromClause}
              {!query.whereClause ? ";" : ""}
            </button>
            {query.whereClause && (
              <button
                type="button"
                onClick={() => setActiveClause("where")}
                className={cn(
                  "block w-full rounded px-2 py-1 text-left transition-colors",
                  activeClause === "where" ? "bg-brand-orange/30 text-white" : "hover:bg-white/10",
                )}
              >
                {query.whereClause};
              </button>
            )}
          </div>
        </div>

        {/* Clause & Plain-Language Explanation */}
        <div className="mt-3 rounded-xl border border-border-warm bg-canvas p-3.5 text-xs leading-relaxed text-ink sm:text-sm">
          <p>
            <span className="font-bold text-brand-orange">Clause Focus ({activeClause.toUpperCase()}): </span>
            {activeClause === "select" &&
              "SELECT chooses which columns appear in the output. `*` requests all columns."}
            {activeClause === "from" &&
              "FROM specifies the source table (`students`) where the records are stored."}
            {activeClause === "where" &&
              (query.whereClause
                ? `WHERE filters rows using the condition (${query.whereClause.replace("WHERE ", "")}).`
                : "No WHERE clause was used, so every row in the table is returned.")}
          </p>
          <p className="mt-1.5 text-ink-muted">
            <strong className="text-ink">What happens: </strong>
            {query.plainExplanation} {query.matchReason}
          </p>
        </div>

        {/* Result Table */}
        <div className="mt-4 overflow-x-auto rounded-xl border border-border-warm bg-canvas p-3">
          <p className="mb-2 font-mono text-xs font-bold text-ink">
            Simulated Result Table ({resultRows.length} of {SAMPLE_STUDENTS.length} rows)
          </p>
          <table className="w-full min-w-[340px] text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-border-warm text-ink-muted">
                <th className="px-2.5 py-2">student_id</th>
                <th className="px-2.5 py-2">name</th>
                <th className="px-2.5 py-2">branch</th>
                <th className="px-2.5 py-2">city</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-warm/60">
              {resultRows.map((row) => (
                <tr key={row.student_id} className="bg-surface">
                  <td className="px-2.5 py-2 font-bold text-brand-orange">{row.student_id}</td>
                  <td className="px-2.5 py-2 text-ink">{row.name}</td>
                  <td className="px-2.5 py-2 text-ink">{row.branch}</td>
                  <td className="px-2.5 py-2 text-ink-muted">{row.city}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
