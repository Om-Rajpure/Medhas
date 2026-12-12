"use client";

import { useState } from "react";
import { ArrowDown, Database, Laptop, Play, RotateCcw, Server } from "lucide-react";
import { cn } from "@/lib/utils";

interface ArchLayer {
  id: "user" | "dbms" | "database";
  title: string;
  subtitle: string;
  icon: typeof Laptop;
  does: string;
  receives: string;
  sends: string;
  whyNecessary: string;
  collegeExample: string;
}

const LAYERS: ArchLayer[] = [
  {
    id: "user",
    title: "1. User / Application",
    subtitle: "College Portal, Mobile App, or Admin Dashboard",
    icon: Laptop,
    does: "Collects user requests (searching marks, updating contact numbers, checking fee status) and displays returned answers cleanly.",
    receives: "Button clicks or form input from a student/teacher, and formatted results back from the DBMS.",
    sends: "A structured request (for example, an SQL query like SELECT * FROM students WHERE roll_no = 101;) to the DBMS software.",
    whyNecessary:
      "Students and staff should interact with clean forms and reports—not raw binary storage files on a server disk.",
    collegeExample:
      "A student in Mumbai logs into the college portal to check Semester 4 attendance and marks.",
  },
  {
    id: "dbms",
    title: "2. DBMS Software",
    subtitle: "Management Layer (e.g., Oracle, PostgreSQL, MySQL)",
    icon: Server,
    does: "Parses requests, checks authentication/authorization, enforces integrity rules, coordinates concurrent users, and locates records safely.",
    receives: "Database requests from the application and raw stored records from the database files.",
    sends: "Validated read/write operations to the database storage layer and clean query results back to the application.",
    whyNecessary:
      "Without DBMS software, multiple apps editing files directly would cause lost updates, unauthorized access, and corrupted records.",
    collegeExample:
      "The DBMS verifies the student's login permissions, reads only their row out of 5,000 students, and returns the marks safely.",
  },
  {
    id: "database",
    title: "3. Database / Stored Data",
    subtitle: "Organized Collection of Related Data",
    icon: Database,
    does: "Persists the college's organized tables (students, attendance, results, fees) reliably on storage media.",
    receives: "Controlled read and write instructions issued by the DBMS engine.",
    sends: "Requested data records and metadata structures back to the DBMS software.",
    whyNecessary:
      "Provides one centralized, durable, organized repository instead of hundreds of disconnected spreadsheets.",
    collegeExample:
      "Stores structured records for all 5,000 students—names, roll numbers, branches, contact info, attendance, marks, and fees.",
  },
];

export function DbmsIntroVisualizer() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const activeLayer = LAYERS[selectedIdx] ?? LAYERS[0]!;

  return (
    <section
      aria-label="DBMS Architecture Explorer"
      className="my-6 rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-extrabold text-ink">
            Interactive DBMS Architecture Explorer
          </h3>
          <p className="text-xs text-ink-muted">
            Simulated 3-layer workflow · Click any layer to trace how requests and data flow
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedIdx((i) => (i + 1) % LAYERS.length)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-brand-orange px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-orange-hover"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Step Next</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedIdx(0)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Stacked Interactive Architecture */}
      <div className="mt-4 flex flex-col items-stretch gap-1.5">
        {LAYERS.map((layer, idx) => {
          const Icon = layer.icon;
          const active = idx === selectedIdx;
          return (
            <div key={layer.id} className="flex flex-col items-center">
              <button
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedIdx(idx)}
                className={cn(
                  "flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors",
                  active
                    ? "border-brand-orange bg-brand-orange-tint/70 text-ink"
                    : "border-border-warm bg-canvas text-ink-muted hover:border-brand-orange/45 hover:text-ink",
                )}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span
                    className={cn(
                      "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                      active ? "bg-brand-orange text-white" : "bg-surface text-ink",
                    )}
                  >
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-extrabold text-ink">{layer.title}</span>
                    <span className="block truncate text-xs text-ink-muted">{layer.subtitle}</span>
                  </span>
                </span>
                {active && (
                  <span className="shrink-0 rounded-md bg-brand-orange px-2 py-0.5 font-mono text-[10px] font-bold text-white uppercase">
                    Selected
                  </span>
                )}
              </button>
              {idx < LAYERS.length - 1 && (
                <ArrowDown className="my-0.5 h-4 w-4 text-ink-muted" aria-hidden="true" />
              )}
            </div>
          );
        })}
      </div>

      {/* Layer Detail Card */}
      <div className="mt-4 space-y-2.5 rounded-xl border border-accent-blue/25 bg-accent-blue-soft/45 p-4 text-xs leading-relaxed sm:text-sm">
        <p className="font-extrabold text-accent-blue">{activeLayer.title}</p>
        <div className="grid gap-2.5 sm:grid-cols-2">
          <div className="rounded-lg border border-border-warm bg-surface p-3">
            <p className="text-[11px] font-bold text-ink-muted uppercase">What It Does</p>
            <p className="mt-1 text-ink">{activeLayer.does}</p>
          </div>
          <div className="rounded-lg border border-border-warm bg-surface p-3">
            <p className="text-[11px] font-bold text-ink-muted uppercase">Why It Is Necessary</p>
            <p className="mt-1 text-ink">{activeLayer.whyNecessary}</p>
          </div>
          <div className="rounded-lg border border-border-warm bg-surface p-3">
            <p className="text-[11px] font-bold text-ink-muted uppercase">Receives</p>
            <p className="mt-1 text-ink">{activeLayer.receives}</p>
          </div>
          <div className="rounded-lg border border-border-warm bg-surface p-3">
            <p className="text-[11px] font-bold text-ink-muted uppercase">Sends Next</p>
            <p className="mt-1 text-ink">{activeLayer.sends}</p>
          </div>
        </div>
        <p className="rounded-lg border border-brand-orange/25 bg-brand-orange-tint/45 p-3 text-xs text-ink">
          <strong>College Example: </strong>
          {activeLayer.collegeExample}
        </p>
      </div>
    </section>
  );
}
