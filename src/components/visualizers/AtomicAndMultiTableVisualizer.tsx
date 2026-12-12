"use client";

import { useState } from "react";
import { AlertTriangle, ArrowRightLeft, CheckCircle2, Link2, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

const BEFORE_PHONES = [
  { sid: 1, sname: "A", branch: "CS", ph_no: "101", affected: false },
  { sid: 2, sname: "B", branch: "IT", ph_no: "201, 202", affected: true },
  { sid: 3, sname: "C", branch: "ME", ph_no: "301, 302", affected: true },
];

const AFTER_PHONES = [
  { sid: 1, sname: "A", branch: "CS", ph_no: "101", affected: false },
  { sid: 2, sname: "B", branch: "IT", ph_no: "201", affected: true },
  { sid: 2, sname: "B", branch: "IT", ph_no: "202", affected: true },
  { sid: 3, sname: "C", branch: "ME", ph_no: "301", affected: true },
  { sid: 3, sname: "C", branch: "ME", ph_no: "302", affected: true },
];

const STUDENTS_REL = [
  { sid: 1, sname: "A", branch_id: 10 },
  { sid: 2, sname: "B", branch_id: 20 },
  { sid: 3, sname: "C", branch_id: 10 },
];

const BRANCHES_REL = [
  { branch_id: 10, branch_name: "CS" },
  { branch_id: 20, branch_name: "IT" },
];

type AnomalyKind = "update" | "insertion" | "deletion";

const ANOMALY_DEMOS: Record<
  AnomalyKind,
  { title: string; issue: string; badExample: string; cleanFix: string }
> = {
  update: {
    title: "Update Anomaly",
    issue: "If branch 'CS' changes to 'Computer Science & Engg', a single overloaded table forces editing multiple student rows—missing one row causes inconsistent data.",
    badExample: "Updating Sid=1 to 'Computer Science' while Sid=3 still says 'CS'.",
    cleanFix: "Update BRANCH_NAME once in the BRANCH table where BRANCH_ID = 10; every linked student reflects it automatically.",
  },
  insertion: {
    title: "Insertion Anomaly",
    issue: "In an unseparated STUDENT+BRANCH table, you cannot record a brand-new department (say AI & DS, BRANCH_ID = 30) until at least one student enrolls.",
    badExample: "Leaving SID and SNAME awkwardly blank (NULL) just to store branch '30 / AI & DS'.",
    cleanFix: "Insert (30, 'AI & DS') directly into BRANCH even when zero students have enrolled yet.",
  },
  deletion: {
    title: "Deletion Anomaly",
    issue: "If the last student in a branch graduates or leaves and their row is deleted from a merged table, you accidentally lose the branch record itself.",
    badExample: "Deleting student SID=2 removes the only stored fact that BRANCH_ID 20 = 'IT'.",
    cleanFix: "Delete student SID=2 from STUDENT; BRANCH (20, 'IT') stays safely preserved.",
  },
};

export function AtomicAndMultiTableVisualizer() {
  const [transformed, setTransformed] = useState(false);
  const [selectedSid, setSelectedSid] = useState<number>(1);
  const [anomaly, setAnomaly] = useState<AnomalyKind>("update");

  const activeStudent = STUDENTS_REL.find((s) => s.sid === selectedSid) ?? STUDENTS_REL[0]!;
  const matchedBranch =
    BRANCHES_REL.find((b) => b.branch_id === activeStudent.branch_id) ?? BRANCHES_REL[0]!;
  const activeAnomaly = ANOMALY_DEMOS[anomaly];

  return (
    <div className="my-6 space-y-6">
      {/* 1. Atomic Value Transformation Simulator */}
      <section
        aria-label="Atomic Value Transformation Simulator"
        className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-ink">
              Atomic Value Transformation Simulator (`PH_NO` Phone Numbers)
            </h3>
            <p className="text-xs text-ink-muted">
              Click Transform to convert comma-separated phone cells into atomic single-value rows.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTransformed((v) => !v)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-brand-orange px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-orange-hover"
            >
              <ArrowRightLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{transformed ? "Show Original (Before)" : "Transform"}</span>
            </button>
            <button
              type="button"
              onClick={() => setTransformed(false)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto rounded-xl border border-border-warm bg-canvas p-3">
          <table className="w-full min-w-[340px] text-left font-mono text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-border-warm text-ink-muted">
                <th className="px-2.5 py-2">SID</th>
                <th className="px-2.5 py-2">SNAME</th>
                <th className="px-2.5 py-2">BRANCH</th>
                <th className="px-2.5 py-2">PH_NO</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-warm/60">
              {(transformed ? AFTER_PHONES : BEFORE_PHONES).map((row, idx) => (
                <tr
                  key={`${row.sid}-${row.ph_no}-${idx}`}
                  className={cn(
                    row.affected
                      ? transformed
                        ? "bg-accent-green-soft font-semibold"
                        : "bg-accent-red-soft font-semibold"
                      : "bg-surface",
                  )}
                >
                  <td className="px-2.5 py-2">{row.sid}</td>
                  <td className="px-2.5 py-2">{row.sname}</td>
                  <td className="px-2.5 py-2">{row.branch}</td>
                  <td className="px-2.5 py-2">{row.ph_no}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div
          className={cn(
            "mt-3 rounded-xl border p-3.5 text-xs leading-relaxed text-ink",
            transformed
              ? "border-accent-green/35 bg-accent-green-soft/55"
              : "border-accent-red/35 bg-accent-red-soft/55",
          )}
        >
          {transformed ? (
            <p className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-green" aria-hidden="true" />
              <span>
                <strong>Transformed to Atomic Rows (1NF Step):</strong> Highlighted rows for Students 2 and 3
                now store exactly <strong>one phone number per `PH_NO` cell</strong>, allowing reliable{" "}
                <code className="font-mono">WHERE PH_NO = &apos;202&apos;</code> lookups and individual updates.{" "}
                <em>Notice the trade-off:</em> <code className="font-mono">SID, SNAME, BRANCH</code> now repeat
                across phone rows—which motivates splitting phones or entities into multiple related tables!
              </span>
            </p>
          ) : (
            <p className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-accent-red" aria-hidden="true" />
              <span>
                <strong>Before Transformation (Non-Atomic Cells):</strong> Highlighted rows for Student 2 (
                <code className="font-mono">201, 202</code>) and Student 3 (<code className="font-mono">301, 302</code>
                ) pack two independent numbers into one cell. Searching, deleting one number, or validating numeric
                phone rules fails cleanly here.
              </span>
            </p>
          )}
        </div>
      </section>

      {/* 2. Multiple-Table Relationship Explorer */}
      <section
        aria-label="Multiple Table Relationship Explorer"
        className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Link2 className="h-4.5 w-4.5 text-brand-orange" aria-hidden="true" />
            <div>
              <h3 className="text-base font-extrabold text-ink">
                Multiple-Table Relationship Explorer (`STUDENT` &harr; `BRANCH`)
              </h3>
              <p className="text-xs text-ink-muted">
                Click any student row or select a student below to trace{" "}
                <code className="font-mono">STUDENT.BRANCH_ID &rarr; BRANCH.BRANCH_ID</code>.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSelectedSid(1)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Select student record">
          {STUDENTS_REL.map((st) => (
            <button
              key={st.sid}
              type="button"
              aria-pressed={selectedSid === st.sid}
              onClick={() => setSelectedSid(st.sid)}
              className={cn(
                "min-h-10 rounded-xl border px-3 py-1.5 font-mono text-xs font-bold transition-colors",
                selectedSid === st.sid
                  ? "border-brand-orange bg-brand-orange text-white"
                  : "border-border-warm bg-canvas text-ink hover:border-brand-orange/45",
              )}
            >
              Student SID {st.sid} ({st.sname}) &rarr; BRANCH_ID {st.branch_id}
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="overflow-x-auto rounded-xl border border-border-warm bg-canvas p-3">
            <p className="mb-2 font-mono text-xs font-bold text-ink">
              STUDENT <span className="font-normal text-ink-muted">(PK: SID · FK: BRANCH_ID)</span>
            </p>
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-border-warm text-ink-muted">
                  <th className="px-2 py-1.5">SID</th>
                  <th className="px-2 py-1.5">SNAME</th>
                  <th className="px-2 py-1.5">BRANCH_ID (FK)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-warm/60">
                {STUDENTS_REL.map((s) => (
                  <tr
                    key={s.sid}
                    onClick={() => setSelectedSid(s.sid)}
                    className={cn(
                      "cursor-pointer",
                      s.sid === selectedSid ? "bg-brand-orange-tint font-bold" : "bg-surface",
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
                {BRANCHES_REL.map((b) => (
                  <tr
                    key={b.branch_id}
                    className={cn(
                      b.branch_id === activeStudent.branch_id
                        ? "bg-accent-green-soft font-bold"
                        : "bg-surface",
                    )}
                  >
                    <td className="px-2 py-1.5 text-accent-green">{b.branch_id}</td>
                    <td className="px-2 py-1.5">{b.branch_name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <p className="mt-3 rounded-xl border border-accent-blue/25 bg-accent-blue-soft/45 p-3 text-xs leading-relaxed text-ink">
          <strong>Referential Connection: </strong>
          Student <code className="font-mono font-bold">SID={activeStudent.sid} ({activeStudent.sname})</code> holds
          Foreign Key <code className="font-mono font-bold">BRANCH_ID = {activeStudent.branch_id}</code>, which
          matches Primary Key{" "}
          <code className="font-mono font-bold">
            BRANCH ({matchedBranch.branch_id}, &apos;{matchedBranch.branch_name}&apos;)
          </code>
          . If two students share branch <code className="font-mono">10</code>, both reference the exact same{" "}
          <code className="font-mono">CS</code> record instead of duplicating branch metadata!
        </p>

        {/* Redundancy & Anomaly Mini-Explorer */}
        <div className="mt-5 border-t border-border-warm pt-4">
          <p className="text-xs font-bold tracking-wider text-ink-muted uppercase">
            Why Not Keep Everything in One Giant Table? (Anomalies Demo)
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2" role="tablist" aria-label="Select anomaly type">
            {(["update", "insertion", "deletion"] as AnomalyKind[]).map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={anomaly === key}
                onClick={() => setAnomaly(key)}
                className={cn(
                  "min-h-9 rounded-xl border px-3 py-1.5 text-xs font-bold",
                  anomaly === key
                    ? "border-brand-orange bg-brand-orange text-white"
                    : "border-border-warm bg-canvas text-ink hover:border-brand-orange/45",
                )}
              >
                {ANOMALY_DEMOS[key].title}
              </button>
            ))}
          </div>

          <div className="mt-3 rounded-xl border border-border-warm bg-canvas p-3.5 text-xs leading-relaxed">
            <p className="font-bold text-ink">{activeAnomaly.title}</p>
            <p className="mt-1 text-ink-muted">{activeAnomaly.issue}</p>
            <p className="mt-2 text-accent-red">
              <strong>Problem example:</strong> {activeAnomaly.badExample}
            </p>
            <p className="mt-1 text-accent-green">
              <strong>Multi-table fix:</strong> {activeAnomaly.cleanFix}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
