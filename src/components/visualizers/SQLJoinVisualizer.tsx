"use client";

import { useMemo, useState } from "react";
import { Database } from "lucide-react";
import { cn } from "@/lib/utils";

type JoinType = "INNER" | "LEFT" | "RIGHT" | "FULL";

interface EmployeeRow {
  emp_id: number;
  name: string;
  dept_id: number | null;
}

interface DepartmentRow {
  dept_id: number;
  dept_name: string;
}

const EMPLOYEES: EmployeeRow[] = [
  { emp_id: 101, name: "Aarav", dept_id: 10 },
  { emp_id: 102, name: "Meera", dept_id: 20 },
  { emp_id: 103, name: "Kabir", dept_id: 10 },
  { emp_id: 104, name: "Riya", dept_id: null },
];

const DEPARTMENTS: DepartmentRow[] = [
  { dept_id: 10, dept_name: "Data Science" },
  { dept_id: 20, dept_name: "Analytics" },
  { dept_id: 30, dept_name: "ML Ops" },
];

const JOIN_DESCRIPTIONS: Record<JoinType, string> = {
  INNER: "Returns only rows where employees.dept_id matches departments.dept_id.",
  LEFT: "Keeps every employee row; unmatched departments appear as NULL.",
  RIGHT: "Keeps every department row; departments with no employees show NULL.",
  FULL: "Keeps all rows from both tables, filling unmatched columns with NULL.",
};

export function SQLJoinVisualizer() {
  const [joinType, setJoinType] = useState<JoinType>("INNER");

  const resultRows = useMemo(() => {
    const rows: Array<{
      emp_id: number | null;
      name: string | null;
      dept_id: number | null;
      dept_name: string | null;
      matched: boolean;
    }> = [];

    const matchedDeptIds = new Set<number>();

    for (const emp of EMPLOYEES) {
      const dept = DEPARTMENTS.find((d) => d.dept_id === emp.dept_id);
      if (dept) {
        matchedDeptIds.add(dept.dept_id);
        rows.push({
          emp_id: emp.emp_id,
          name: emp.name,
          dept_id: dept.dept_id,
          dept_name: dept.dept_name,
          matched: true,
        });
      } else if (joinType === "LEFT" || joinType === "FULL") {
        rows.push({
          emp_id: emp.emp_id,
          name: emp.name,
          dept_id: emp.dept_id,
          dept_name: null,
          matched: false,
        });
      }
    }

    if (joinType === "RIGHT" || joinType === "FULL") {
      for (const dept of DEPARTMENTS) {
        if (!matchedDeptIds.has(dept.dept_id)) {
          rows.push({
            emp_id: null,
            name: null,
            dept_id: dept.dept_id,
            dept_name: dept.dept_name,
            matched: false,
          });
        }
      }
    }

    return rows;
  }, [joinType]);

  const joinKeyword = joinType === "FULL" ? "FULL OUTER JOIN" : `${joinType} JOIN`;

  return (
    <section
      aria-label="Interactive SQL Join Visualizer"
      className="my-6 max-w-full min-w-0 overflow-hidden rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent-blue-soft text-accent-blue">
            <Database className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-base font-bold text-ink">SQL Join Visualizer</h3>
            <p className="text-xs text-ink-muted">Interactive simulation · Runs in browser</p>
          </div>
        </div>
        <span className="rounded-lg border border-border-warm bg-canvas px-2.5 py-1 font-mono text-xs font-semibold text-ink">
          {resultRows.length} result {resultRows.length === 1 ? "row" : "rows"}
        </span>
      </div>

      {/* Join Type Selector */}
      <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Select SQL Join type">
        {(["INNER", "LEFT", "RIGHT", "FULL"] as JoinType[]).map((type) => {
          const active = joinType === type;
          return (
            <button
              key={type}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setJoinType(type)}
              className={cn(
                "min-h-11 rounded-xl border px-3.5 py-2 font-mono text-xs font-bold transition-colors",
                active
                  ? "border-brand-orange bg-brand-orange text-white"
                  : "border-border-warm bg-canvas text-ink hover:border-brand-orange/50",
              )}
            >
              {type === "FULL" ? "FULL OUTER" : type} JOIN
            </button>
          );
        })}
      </div>

      <p className="mt-3 text-sm text-ink-muted">{JOIN_DESCRIPTIONS[joinType]}</p>

      {/* Generated Query Preview */}
      <div className="mt-3 overflow-x-auto rounded-xl bg-[#1E1D1B] p-3.5 font-mono text-xs text-[#F5F2ED]">
        <code>
          SELECT e.emp_id, e.name, d.dept_name FROM employees e{" "}
          <span className="font-bold text-brand-orange-soft">{joinKeyword}</span> departments d ON
          e.dept_id = d.dept_id;
        </code>
      </div>

      {/* Source Tables */}
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="min-w-0 overflow-x-auto rounded-xl border border-border-warm bg-canvas p-3">
          <p className="mb-2 font-mono text-xs font-bold text-ink">employees (Left)</p>
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-border-warm text-ink-muted">
                <th className="py-1.5 pr-3">emp_id</th>
                <th className="py-1.5 pr-3">name</th>
                <th className="py-1.5">dept_id</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-warm/60">
              {EMPLOYEES.map((e) => {
                const isIncluded =
                  e.dept_id !== null || joinType === "LEFT" || joinType === "FULL";
                return (
                  <tr
                    key={e.emp_id}
                    className={cn(isIncluded ? "text-ink" : "text-ink-muted/50 line-through")}
                  >
                    <td className="py-1.5 pr-3">{e.emp_id}</td>
                    <td className="py-1.5 pr-3">{e.name}</td>
                    <td className="py-1.5">{e.dept_id ?? "NULL"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="min-w-0 overflow-x-auto rounded-xl border border-border-warm bg-canvas p-3">
          <p className="mb-2 font-mono text-xs font-bold text-ink">departments (Right)</p>
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-border-warm text-ink-muted">
                <th className="py-1.5 pr-3">dept_id</th>
                <th className="py-1.5">dept_name</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-warm/60">
              {DEPARTMENTS.map((d) => {
                const hasMatch = EMPLOYEES.some((e) => e.dept_id === d.dept_id);
                const isIncluded = hasMatch || joinType === "RIGHT" || joinType === "FULL";
                return (
                  <tr
                    key={d.dept_id}
                    className={cn(isIncluded ? "text-ink" : "text-ink-muted/50 line-through")}
                  >
                    <td className="py-1.5 pr-3">{d.dept_id}</td>
                    <td className="py-1.5">{d.dept_name}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Resulting Joined Table */}
      <div className="mt-4 overflow-x-auto rounded-xl border border-accent-blue/30 bg-accent-blue-soft/35 p-3">
        <p className="mb-2 font-mono text-xs font-bold text-accent-blue">Result Table</p>
        <table className="w-full min-w-[360px] text-left font-mono text-xs">
          <thead>
            <tr className="border-b border-accent-blue/20 text-ink-muted">
              <th className="py-1.5 pr-3">emp_id</th>
              <th className="py-1.5 pr-3">name</th>
              <th className="py-1.5 pr-3">dept_id</th>
              <th className="py-1.5">dept_name</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-warm/70">
            {resultRows.map((row, idx) => (
              <tr key={idx} className={row.matched ? "bg-surface/80" : "bg-accent-amber-soft/50"}>
                <td className="py-2 pr-3 font-medium text-ink">{row.emp_id ?? "NULL"}</td>
                <td className="py-2 pr-3 font-medium text-ink">{row.name ?? "NULL"}</td>
                <td className="py-2 pr-3 text-ink-muted">{row.dept_id ?? "NULL"}</td>
                <td className="py-2 font-medium text-ink">{row.dept_name ?? "NULL"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
