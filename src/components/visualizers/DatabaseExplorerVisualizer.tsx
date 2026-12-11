"use client";

import { useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  CalendarCheck2,
  CheckCircle2,
  Database,
  FileWarning,
  RotateCcw,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

type CollegeCategory = "students" | "courses" | "faculty" | "attendance";

interface CategoryDataset {
  label: string;
  icon: typeof Users;
  columns: string[];
  rows: string[][];
  usefulness: string;
  scatteredRisk: string;
}

const COLLEGE_CATEGORIES: Record<CollegeCategory, CategoryDataset> = {
  students: {
    label: "Students",
    icon: Users,
    columns: ["student_id", "name", "branch", "city", "semester"],
    rows: [
      ["101", "Rahul Kulkarni", "IT", "Mumbai", "Sem 4"],
      ["102", "Priya Nair", "CS", "Pune", "Sem 4"],
      ["103", "Aman Deshmukh", "IT", "Nashik", "Sem 4"],
      ["104", "Sneha Joshi", "EXTC", "Thane", "Sem 2"],
    ],
    usefulness:
      "Lets the college office look up any student by ID, filter by branch, and verify active semester enrollment in seconds.",
    scatteredRisk:
      "If stored in separate Excel sheets per department, a student's phone number or branch transfer may be updated in one sheet and left stale in three others.",
  },
  courses: {
    label: "Courses",
    icon: BookOpen,
    columns: ["course_code", "course_name", "credits", "department"],
    rows: [
      ["IT401", "Database Management Systems", "4", "IT"],
      ["CS402", "Data Structures & Algorithms", "4", "CS"],
      ["EC205", "Digital Communication", "3", "EXTC"],
    ],
    usefulness:
      "Keeps official course codes, credit weights, and owning departments standardized across exam halls and marksheets.",
    scatteredRisk:
      "Random text files often invent inconsistent abbreviations like 'DBMS', 'D.B.M.S.', and 'Database Sys', breaking semester credit totals.",
  },
  faculty: {
    label: "Faculty",
    icon: Users,
    columns: ["faculty_id", "name", "department", "role"],
    rows: [
      ["F201", "Prof. Vikram Rao", "IT", "Course Coordinator"],
      ["F202", "Dr. Meera Iyer", "CS", "Head of Department"],
      ["F203", "Prof. Kavita Shah", "EXTC", "Lab Mentor"],
    ],
    usefulness:
      "Connects subjects and mentor assignments cleanly without repeating full faculty contact records inside every student row.",
    scatteredRisk:
      "Duplicate faculty entries across timetable docs make it unclear who currently coordinates a course when schedules change.",
  },
  attendance: {
    label: "Attendance",
    icon: CalendarCheck2,
    columns: ["att_id", "student_id", "course_code", "attended_pct"],
    rows: [
      ["A901", "101", "IT401", "92%"],
      ["A902", "102", "CS402", "88%"],
      ["A903", "103", "IT401", "76%"],
    ],
    usefulness:
      "Tracks attendance percentages linked by `student_id` and `course_code`, making exam eligibility checks fast and auditable.",
    scatteredRisk:
      "Paper registers or unlinked CSVs make calculating combined eligibility across 5 subjects slow and prone to transcription errors.",
  },
};

export function DatabaseExplorerVisualizer() {
  const [storageMode, setStorageMode] = useState<"scattered" | "organized">("scattered");
  const [category, setCategory] = useState<CollegeCategory>("students");

  const activeCat = COLLEGE_CATEGORIES[category];

  return (
    <div className="my-6 space-y-6">
      {/* 1. Scattered vs Organized Data Toggle */}
      <section
        aria-label="Organized versus Scattered Data"
        className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-ink">
              Visual Comparison: Scattered Files vs. Organized Database
            </h3>
            <p className="text-xs text-ink-muted">
              Toggle between both approaches to see why databases help organize large collections.
            </p>
          </div>
          <div
            role="tablist"
            aria-label="Compare scattered records and organized database"
            className="inline-flex rounded-xl border border-border-warm bg-canvas p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={storageMode === "scattered"}
              onClick={() => setStorageMode("scattered")}
              className={cn(
                "min-h-10 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors",
                storageMode === "scattered"
                  ? "bg-accent-red text-white"
                  : "text-ink-muted hover:text-ink",
              )}
            >
              Scattered Records
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={storageMode === "organized"}
              onClick={() => setStorageMode("organized")}
              className={cn(
                "min-h-10 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors",
                storageMode === "organized"
                  ? "bg-accent-green text-white"
                  : "text-ink-muted hover:text-ink",
              )}
            >
              Organized Database
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div
            className={cn(
              "rounded-xl border p-4 transition-colors",
              storageMode === "scattered"
                ? "border-accent-red bg-accent-red-soft/55"
                : "border-border-warm bg-canvas/60 opacity-75",
            )}
          >
            <div className="flex items-center gap-2 text-xs font-bold text-accent-red uppercase">
              <FileWarning className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Scattered Student Records</span>
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-ink">
              <li>&bull; Random text files (`rahul_notes.txt`, `fees_backup_old.txt`)</li>
              <li>&bull; Duplicate phone &amp; address details stored in multiple places</li>
              <li>&bull; Inconsistent naming (`IT`, `I.T.`, `Info Tech`)</li>
              <li>&bull; Slow, error-prone manual retrieval across folders</li>
            </ul>
          </div>

          <div
            className={cn(
              "rounded-xl border p-4 transition-colors",
              storageMode === "organized"
                ? "border-accent-green bg-accent-green-soft/55"
                : "border-border-warm bg-canvas/60 opacity-75",
            )}
          >
            <div className="flex items-center gap-2 text-xs font-bold text-accent-green uppercase">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Organized Database</span>
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-ink">
              <li>&bull; Consistent tabular structure across related collections</li>
              <li>&bull; Organized records identified cleanly by IDs</li>
              <li>&bull; Fast, filtered retrieval for applications and reports</li>
              <li>&bull; Controlled updates with supporting DBMS software</li>
            </ul>
          </div>
        </div>

        <p className="mt-3 flex items-start gap-2 rounded-xl border border-accent-amber/35 bg-accent-amber-soft/60 p-3 text-xs leading-relaxed text-ink">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-accent-amber" aria-hidden="true" />
          <span>
            <strong>Important nuance:</strong> Databases organize information cleanly, but storing
            data in a database does not automatically guarantee 100% accuracy or zero duplication—good
            schema design and validation rules still matter!
          </span>
        </p>
      </section>

      {/* 2. Digital College Database Organizer */}
      <section
        aria-label="Digital College Database Organizer"
        className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent-blue-soft text-accent-blue">
              <Database className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-ink">
                Interactive Simulation: Digital College Database Organizer
              </h3>
              <p className="text-xs text-ink-muted">
                Visual simulation only · Explore how related collections fit inside one college
                database
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCategory("students")}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="College database categories">
          {(Object.keys(COLLEGE_CATEGORIES) as CollegeCategory[]).map((catKey) => {
            const item = COLLEGE_CATEGORIES[catKey];
            const Icon = item.icon;
            const active = category === catKey;
            return (
              <button
                key={catKey}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(catKey)}
                className={cn(
                  "inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors",
                  active
                    ? "border-brand-orange bg-brand-orange text-white"
                    : "border-border-warm bg-canvas text-ink hover:border-brand-orange/45",
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 overflow-x-auto rounded-xl border border-border-warm bg-canvas p-3">
          <p className="mb-2 font-mono text-xs font-bold text-ink">
            Collection: {activeCat.label} ({activeCat.rows.length} sample records)
          </p>
          <table className="w-full min-w-[380px] text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-border-warm text-ink-muted">
                {activeCat.columns.map((col) => (
                  <th key={col} className="px-2.5 py-2 font-bold text-ink">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border-warm/60">
              {activeCat.rows.map((row, rIdx) => (
                <tr key={rIdx} className="bg-surface">
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={cn(
                        "px-2.5 py-2",
                        cIdx === 0 ? "font-bold text-brand-orange" : "text-ink",
                      )}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-accent-green/30 bg-accent-green-soft/50 p-3.5 text-xs leading-relaxed text-ink">
            <p className="font-bold text-accent-green uppercase">Why This Is Useful</p>
            <p className="mt-1">{activeCat.usefulness}</p>
          </div>
          <div className="rounded-xl border border-accent-red/30 bg-accent-red-soft/50 p-3.5 text-xs leading-relaxed text-ink">
            <p className="font-bold text-accent-red uppercase">If Records Were Scattered</p>
            <p className="mt-1">{activeCat.scatteredRisk}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
