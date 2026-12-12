"use client";

import { useState } from "react";
import {
  Columns3,
  Database,
  FileImage,
  Grid2x2,
  Link2,
  RotateCcw,
  Rows3,
  SquareDot,
  Table2,
} from "lucide-react";
import { cn } from "@/lib/utils";

type TablePart = "table" | "row" | "column" | "cell";

const RDBMS_STUDENTS = [
  { sid: 1, sname: "A", branch: "CS" },
  { sid: 2, sname: "B", branch: "IT" },
  { sid: 3, sname: "C", branch: "ME" },
];

const PART_DETAILS: Record<
  TablePart,
  { label: string; formalTerm: string; explanation: string }
> = {
  table: {
    label: "Table",
    formalTerm: "Relation (in the Relational Model)",
    explanation:
      "The complete 2D grid (`STUDENT`) holding all related records with fixed columns (`SID`, `SNAME`, `BRANCH`).",
  },
  row: {
    label: "Row",
    formalTerm: "Record / Tuple",
    explanation:
      "One horizontal entry (`SID = 2, SNAME = B, BRANCH = IT`) representing a single student instance.",
  },
  column: {
    label: "Column",
    formalTerm: "Attribute",
    explanation:
      "One vertical property (`BRANCH`) storing the same kind of fact (`CS`, `IT`, `ME`) across all rows.",
  },
  cell: {
    label: "Cell",
    formalTerm: "Individual Field Value",
    explanation:
      "One intersection of a specific row and column (`IT` for Student B's BRANCH) holding a single value in the displayed table.",
  },
};

const NON_ATOMIC_ROWS = [
  { sid: 1, sname: "A", branch: "CS", ph_no: "101" },
  { sid: 2, sname: "B", branch: "IT", ph_no: "201, 202" },
  { sid: 3, sname: "C", branch: "ME", ph_no: "301, 302" },
];

const ATOMIC_ROWS = [
  { sid: 1, sname: "A", branch: "CS", ph_no: "101" },
  { sid: 2, sname: "B", branch: "IT", ph_no: "201" },
  { sid: 2, sname: "B", branch: "IT", ph_no: "202" },
  { sid: 3, sname: "C", branch: "ME", ph_no: "301" },
  { sid: 3, sname: "C", branch: "ME", ph_no: "302" },
];

const LINKED_STUDENTS = [
  { sid: 1, sname: "A", branch_id: 10 },
  { sid: 2, sname: "B", branch_id: 20 },
];

const LINKED_BRANCHES = [
  { branch_id: 10, branch_name: "CS" },
  { branch_id: 20, branch_name: "IT" },
];

export function RdbmsFoundationsVisualizer() {
  // 1. Table Explorer
  const [tablePart, setTablePart] = useState<TablePart>("table");

  // 2. Atomic Values (1NF)
  const [atomicMode, setAtomicMode] = useState<"before" | "after">("before");
  const [focusSid, setFocusSid] = useState<number>(2);

  // 3. Two-Table Relationship
  const [selectedBranchId, setSelectedBranchId] = useState<number>(10);

  // 4. Metadata Explorer
  const [metaMode, setMetaMode] = useState<"photo" | "catalog">("photo");

  const activePart = PART_DETAILS[tablePart];

  return (
    <div className="my-6 space-y-6">
      {/* 1. Relational Table Explorer */}
      <section
        aria-label="Relational Table Explorer"
        className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-ink">
              Interactive Table Explorer: STUDENT
            </h3>
            <p className="text-xs text-ink-muted">
              Sample data · Click Table, Row, Column, or Cell to highlight each part
            </p>
          </div>
          <button
            type="button"
            onClick={() => setTablePart("table")}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Select table element">
          {(
            [
              { id: "table", icon: Table2 },
              { id: "row", icon: Rows3 },
              { id: "column", icon: Columns3 },
              { id: "cell", icon: SquareDot },
            ] as const
          ).map(({ id, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={tablePart === id}
              onClick={() => setTablePart(id)}
              className={cn(
                "inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors",
                tablePart === id
                  ? "border-brand-orange bg-brand-orange text-white"
                  : "border-border-warm bg-canvas text-ink hover:border-brand-orange/45",
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{PART_DETAILS[id].label}</span>
            </button>
          ))}
        </div>

        <div
          className={cn(
            "mt-4 overflow-x-auto rounded-xl border p-3 transition-colors",
            tablePart === "table"
              ? "border-brand-orange bg-brand-orange-tint/25"
              : "border-border-warm bg-canvas",
          )}
        >
          <p className="mb-2 font-mono text-xs font-bold text-ink">STUDENT</p>
          <table className="w-full min-w-[300px] text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-border-warm text-ink-muted">
                <th className="px-3 py-2">SID</th>
                <th className="px-3 py-2">SNAME</th>
                <th
                  className={cn(
                    "px-3 py-2",
                    tablePart === "column" && "rounded-t bg-accent-blue/15 text-accent-blue",
                  )}
                >
                  BRANCH
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-warm/60">
              {RDBMS_STUDENTS.map((s) => {
                const isRowHit = tablePart === "row" && s.sid === 2;
                return (
                  <tr
                    key={s.sid}
                    className={cn(isRowHit ? "bg-brand-orange-tint font-bold" : "bg-surface")}
                  >
                    <td className="px-3 py-2 text-ink">{s.sid}</td>
                    <td className="px-3 py-2 text-ink">{s.sname}</td>
                    <td
                      className={cn(
                        "px-3 py-2",
                        tablePart === "column" && "bg-accent-blue/10 font-bold text-accent-blue",
                        tablePart === "cell" &&
                          s.sid === 2 &&
                          "rounded bg-brand-orange font-bold text-white",
                      )}
                    >
                      {s.branch}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-3 rounded-xl border border-accent-blue/25 bg-accent-blue-soft/45 p-3.5 text-xs leading-relaxed text-ink">
          <p className="font-bold text-accent-blue">
            {activePart.label} &harr; {activePart.formalTerm}
          </p>
          <p className="mt-1">{activePart.explanation}</p>
        </div>
      </section>

      {/* 2. Atomic Values Before-and-After Visualizer */}
      <section
        aria-label="Atomic Values Before and After Visualizer"
        className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-ink">
              Atomic Values &amp; 1NF Intro: Fixing Multi-Valued Phone Numbers
            </h3>
            <p className="text-xs text-ink-muted">
              Select a student and compare the non-atomic table against atomic separate rows.
            </p>
          </div>
          <div className="flex gap-1.5" role="tablist" aria-label="Atomic table view">
            <button
              type="button"
              role="tab"
              aria-selected={atomicMode === "before"}
              onClick={() => setAtomicMode("before")}
              className={cn(
                "min-h-10 rounded-xl border px-3 py-1.5 text-xs font-bold",
                atomicMode === "before"
                  ? "border-accent-red bg-accent-red text-white"
                  : "border-border-warm bg-canvas text-ink",
              )}
            >
              Before (Non-Atomic)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={atomicMode === "after"}
              onClick={() => setAtomicMode("after")}
              className={cn(
                "min-h-10 rounded-xl border px-3 py-1.5 text-xs font-bold",
                atomicMode === "after"
                  ? "border-accent-green bg-accent-green text-white"
                  : "border-border-warm bg-canvas text-ink",
              )}
            >
              After (Atomic / 1NF Intro)
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label="Highlight student">
          <span className="text-xs font-semibold text-ink-muted">Highlight Student:</span>
          {[1, 2, 3].map((sid) => (
            <button
              key={sid}
              type="button"
              aria-pressed={focusSid === sid}
              onClick={() => setFocusSid(sid)}
              className={cn(
                "min-h-9 rounded-lg border px-2.5 py-1 font-mono text-xs font-bold",
                focusSid === sid
                  ? "border-brand-orange bg-brand-orange-tint text-brand-orange"
                  : "border-border-warm bg-canvas text-ink-muted hover:text-ink",
              )}
            >
              SID {sid} ({sid === 1 ? "A" : sid === 2 ? "B" : "C"})
            </button>
          ))}
        </div>

        <div className="mt-3 overflow-x-auto rounded-xl border border-border-warm bg-canvas p-3">
          <table className="w-full min-w-[340px] text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-border-warm text-ink-muted">
                <th className="px-2.5 py-2">SID</th>
                <th className="px-2.5 py-2">SNAME</th>
                <th className="px-2.5 py-2">BRANCH</th>
                <th className="px-2.5 py-2">PH_NO</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-warm/60">
              {(atomicMode === "before" ? NON_ATOMIC_ROWS : ATOMIC_ROWS).map((row, idx) => {
                const isSelected = row.sid === focusSid;
                const isMulti = atomicMode === "before" && row.ph_no.includes(",");
                return (
                  <tr
                    key={`${row.sid}-${row.ph_no}-${idx}`}
                    className={cn(
                      isSelected && atomicMode === "before" && isMulti && "bg-accent-red-soft font-bold",
                      isSelected && atomicMode === "after" && "bg-accent-green-soft font-bold",
                      !isSelected && "bg-surface",
                    )}
                  >
                    <td className="px-2.5 py-2">{row.sid}</td>
                    <td className="px-2.5 py-2">{row.sname}</td>
                    <td className="px-2.5 py-2">{row.branch}</td>
                    <td className="px-2.5 py-2">{row.ph_no}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-ink">
          {atomicMode === "before"
            ? focusSid === 1
              ? "Student 1 (A) has only one phone number (101), while Students 2 (B) and 3 (C) pack two comma-separated phone numbers inside a single cell—making searching or updating a single number messy."
              : `Student ${focusSid} packs multiple phone numbers (${focusSid === 2 ? "201, 202" : "301, 302"}) inside one cell. Switch to 'After (Atomic / 1NF Intro)' to see how each phone number gets its own atomic cell!`
            : `In the improved structure, every PH_NO cell holds a single atomic value. Student ${focusSid} now has ${focusSid === 1 ? "1 row" : "2 clean rows"}—one per phone number.`}
        </p>
      </section>

      {/* 3. Two-Table Relationship Explorer */}
      <section
        aria-label="Two-Table Relationship Explorer"
        className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Link2 className="h-4.5 w-4.5 text-brand-orange" aria-hidden="true" />
            <div>
              <h3 className="text-base font-extrabold text-ink">
                Two-Table Relationship Explorer: STUDENT &harr; BRANCH
              </h3>
              <p className="text-xs text-ink-muted">
                Click a BRANCH_ID (10 or 20) to trace how Foreign Key connects to Primary Key
              </p>
            </div>
          </div>
          <div className="flex gap-1.5">
            {[10, 20].map((bid) => (
              <button
                key={bid}
                type="button"
                aria-pressed={selectedBranchId === bid}
                onClick={() => setSelectedBranchId(bid)}
                className={cn(
                  "min-h-10 rounded-xl border px-3 py-1.5 font-mono text-xs font-bold",
                  selectedBranchId === bid
                    ? "border-brand-orange bg-brand-orange text-white"
                    : "border-border-warm bg-canvas text-ink",
                )}
              >
                BRANCH_ID = {bid}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="overflow-x-auto rounded-xl border border-border-warm bg-canvas p-3">
            <p className="mb-2 font-mono text-xs font-bold text-ink">
              STUDENT <span className="font-normal text-ink-muted">(FK: BRANCH_ID)</span>
            </p>
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-border-warm text-ink-muted">
                  <th className="px-2 py-1.5">SID (PK)</th>
                  <th className="px-2 py-1.5">SNAME</th>
                  <th className="px-2 py-1.5">BRANCH_ID (FK)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-warm/60">
                {LINKED_STUDENTS.map((s) => (
                  <tr
                    key={s.sid}
                    onClick={() => setSelectedBranchId(s.branch_id)}
                    className={cn(
                      "cursor-pointer",
                      s.branch_id === selectedBranchId
                        ? "bg-brand-orange-tint font-bold"
                        : "bg-surface",
                    )}
                  >
                    <td className="px-2 py-1.5">{s.sid}</td>
                    <td className="px-2 py-1.5">{s.sname}</td>
                    <td className="px-2 py-1.5 text-brand-orange">{s.branch_id}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="overflow-x-auto rounded-xl border border-border-warm bg-canvas p-3">
            <p className="mb-2 font-mono text-xs font-bold text-ink">
              BRANCH <span className="font-normal text-ink-muted">(PK: BRANCH_ID)</span>
            </p>
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-border-warm text-ink-muted">
                  <th className="px-2 py-1.5">BRANCH_ID (PK)</th>
                  <th className="px-2 py-1.5">BRANCH_NAME</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-warm/60">
                {LINKED_BRANCHES.map((b) => (
                  <tr
                    key={b.branch_id}
                    onClick={() => setSelectedBranchId(b.branch_id)}
                    className={cn(
                      "cursor-pointer",
                      b.branch_id === selectedBranchId
                        ? "bg-brand-orange-tint font-bold"
                        : "bg-surface",
                    )}
                  >
                    <td className="px-2 py-1.5 text-brand-orange">{b.branch_id}</td>
                    <td className="px-2 py-1.5">{b.branch_name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-ink">
          <strong>Relationship Match: </strong>
          Student <strong>{selectedBranchId === 10 ? "A (SID 1)" : "B (SID 2)"}</strong> stores{" "}
          <code className="rounded bg-canvas px-1 font-mono">BRANCH_ID = {selectedBranchId}</code>{" "}
          (Foreign Key), pointing cleanly to{" "}
          <code className="rounded bg-canvas px-1 font-mono">
            BRANCH ({selectedBranchId}, {selectedBranchId === 10 ? "CS" : "IT"})
          </code>{" "}
          (Primary Key) without repeating full department details in every student row.
        </p>
      </section>

      {/* 4. Metadata Explorer */}
      <section
        aria-label="Metadata Explorer"
        className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-ink">
              Metadata Explorer: Data About Data
            </h3>
            <p className="text-xs text-ink-muted">
              Compare file metadata (student photograph) and database system catalog metadata.
            </p>
          </div>
          <div className="flex gap-1.5" role="tablist" aria-label="Metadata example selector">
            <button
              type="button"
              role="tab"
              aria-selected={metaMode === "photo"}
              onClick={() => setMetaMode("photo")}
              className={cn(
                "inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold",
                metaMode === "photo"
                  ? "border-brand-orange bg-brand-orange text-white"
                  : "border-border-warm bg-canvas text-ink",
              )}
            >
              <FileImage className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Student Photograph</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={metaMode === "catalog"}
              onClick={() => setMetaMode("catalog")}
              className={cn(
                "inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold",
                metaMode === "catalog"
                  ? "border-accent-blue bg-accent-blue text-white"
                  : "border-border-warm bg-canvas text-ink",
              )}
            >
              <Database className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Database Data Dictionary</span>
            </button>
          </div>
        </div>

        {metaMode === "photo" ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-border-warm bg-canvas p-4">
              <p className="text-xs font-bold text-brand-orange uppercase">Actual Data</p>
              <div className="mt-2 flex items-center gap-3 rounded-lg border border-border-warm bg-surface p-3">
                <FileImage className="h-8 w-8 shrink-0 text-brand-orange" aria-hidden="true" />
                <div>
                  <p className="text-sm font-extrabold text-ink">Student Photograph</p>
                  <p className="text-xs text-ink-muted">
                    The actual image pixels of the student&apos;s face.
                  </p>
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-accent-blue/25 bg-accent-blue-soft/45 p-4">
              <p className="text-xs font-bold text-accent-blue uppercase">
                Metadata (Data About the Photo)
              </p>
              <ul className="mt-2 space-y-1 font-mono text-xs text-ink">
                <li>File name: rahul_id_101.jpg</li>
                <li>File size: 245 KB</li>
                <li>File format: JPEG</li>
                <li>Resolution: 1200 x 1600 px</li>
              </ul>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-3 rounded-xl border border-border-warm bg-canvas p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-accent-blue uppercase">
              <Grid2x2 className="h-4 w-4" aria-hidden="true" />
              <span>Database Catalog / Data Dictionary Metadata (Conceptual Sample)</span>
            </div>
            <div className="overflow-x-auto rounded-lg border border-border-warm bg-surface">
              <table className="w-full min-w-[360px] text-left font-mono text-xs">
                <thead>
                  <tr className="border-b border-border-warm text-ink-muted">
                    <th className="px-2.5 py-2">Table Name</th>
                    <th className="px-2.5 py-2">Column Name</th>
                    <th className="px-2.5 py-2">Datatype</th>
                    <th className="px-2.5 py-2">Constraint</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-warm/60">
                  <tr>
                    <td className="px-2.5 py-2">STUDENT</td>
                    <td className="px-2.5 py-2">SID</td>
                    <td className="px-2.5 py-2">NUMBER</td>
                    <td className="px-2.5 py-2">PRIMARY KEY</td>
                  </tr>
                  <tr>
                    <td className="px-2.5 py-2">STUDENT</td>
                    <td className="px-2.5 py-2">SNAME</td>
                    <td className="px-2.5 py-2">VARCHAR2(50)</td>
                    <td className="px-2.5 py-2">NOT NULL</td>
                  </tr>
                  <tr>
                    <td className="px-2.5 py-2">STUDENT</td>
                    <td className="px-2.5 py-2">EMAIL</td>
                    <td className="px-2.5 py-2">VARCHAR2(100)</td>
                    <td className="px-2.5 py-2">UNIQUE</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-ink-muted">
              Note: RDBMS engines maintain structural metadata in internal system catalogs / data
              dictionaries, whose exact catalog view names differ across Oracle, PostgreSQL, and
              MySQL.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
