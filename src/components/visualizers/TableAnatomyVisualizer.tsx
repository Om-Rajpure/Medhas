"use client";

import { useState } from "react";
import { Columns3, Grid2x2, RotateCcw, Rows3, Table2 } from "lucide-react";
import { cn } from "@/lib/utils";

type AnatomyMode = "table" | "row" | "column" | "cell";
type ColKey = "SID" | "SNAME" | "BRANCH";

const SAMPLE_ROWS = [
  { SID: 1, SNAME: "A", BRANCH: "CS" },
  { SID: 2, SNAME: "B", BRANCH: "IT" },
  { SID: 3, SNAME: "C", BRANCH: "ME" },
] as const;

const COLS: ColKey[] = ["SID", "SNAME", "BRANCH"];

export function TableAnatomyVisualizer() {
  const [mode, setMode] = useState<AnatomyMode>("table");
  const [selectedRowIdx, setSelectedRowIdx] = useState<number>(0);
  const [selectedCol, setSelectedCol] = useState<ColKey>("SNAME");

  const activeRow = SAMPLE_ROWS[selectedRowIdx] ?? SAMPLE_ROWS[0];
  const cellVal = activeRow[selectedCol];

  const handleReset = () => {
    setMode("table");
    setSelectedRowIdx(0);
    setSelectedCol("SNAME");
  };

  return (
    <section
      aria-label="Interactive Table Anatomy Explorer"
      className="my-6 rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-extrabold text-ink">
            Interactive Table Anatomy Explorer (`STUDENT`)
          </h3>
          <p className="text-xs text-ink-muted">
            Select a Table, Row, Column, or Cell below—or click directly inside the grid—to inspect its role.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      {/* Mode Selector Tabs */}
      <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Select table component">
        {(
          [
            { id: "table", label: "Entire Table", icon: Table2 },
            { id: "row", label: "Individual Row", icon: Rows3 },
            { id: "column", label: "Individual Column", icon: Columns3 },
            { id: "cell", label: "Individual Cell", icon: Grid2x2 },
          ] as Array<{ id: AnatomyMode; label: string; icon: typeof Table2 }>
        ).map((item) => {
          const Icon = item.icon;
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setMode(item.id)}
              className={cn(
                "inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors",
                active
                  ? "border-brand-orange bg-brand-orange text-white"
                  : "border-border-warm bg-canvas text-ink hover:border-brand-orange/45",
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Interactive Table */}
      <div
        className={cn(
          "mt-4 overflow-x-auto rounded-xl border-2 p-3 transition-colors",
          mode === "table"
            ? "border-brand-orange bg-brand-orange-tint/30"
            : "border-border-warm bg-canvas",
        )}
      >
        <p className="mb-2 font-mono text-xs font-bold text-ink">
          STUDENT <span className="font-normal text-ink-muted">(Sample Relation Instance)</span>
        </p>
        <table className="w-full min-w-[320px] border-collapse text-left font-mono text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-border-warm text-ink-muted">
              {COLS.map((col) => {
                const isColHighlight = mode === "column" && selectedCol === col;
                return (
                  <th key={col} className="p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCol(col);
                        setMode("column");
                      }}
                      className={cn(
                        "flex min-h-9 w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left font-bold transition-colors",
                        isColHighlight
                          ? "bg-accent-blue text-white"
                          : "hover:bg-surface text-ink",
                      )}
                    >
                      <span>{col}</span>
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-border-warm/60">
            {SAMPLE_ROWS.map((row, rIdx) => {
              const isRowHighlight = mode === "row" && selectedRowIdx === rIdx;
              return (
                <tr
                  key={row.SID}
                  className={cn(isRowHighlight && "bg-brand-orange-tint font-bold")}
                >
                  {COLS.map((col) => {
                    const isCellHighlight =
                      mode === "cell" && selectedRowIdx === rIdx && selectedCol === col;
                    const isColBodyHighlight = mode === "column" && selectedCol === col;
                    return (
                      <td key={col} className="p-1">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedRowIdx(rIdx);
                            setSelectedCol(col);
                            if (mode === "table") setMode("cell");
                          }}
                          className={cn(
                            "flex min-h-9 w-full items-center rounded-lg px-2.5 py-1.5 text-left transition-colors",
                            isCellHighlight
                              ? "bg-brand-orange font-bold text-white"
                              : isRowHighlight
                                ? "text-ink font-bold"
                                : isColBodyHighlight
                                  ? "bg-accent-blue/15 font-bold text-accent-blue"
                                  : "bg-surface text-ink hover:bg-surface-subtle",
                          )}
                        >
                          {row[col]}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Contextual Target Selectors when inspecting row/col/cell */}
      {(mode === "row" || mode === "cell") && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-ink-muted">Row (Student):</span>
          {SAMPLE_ROWS.map((r, idx) => (
            <button
              key={r.SID}
              type="button"
              aria-pressed={selectedRowIdx === idx}
              onClick={() => setSelectedRowIdx(idx)}
              className={cn(
                "min-h-9 rounded-lg border px-2.5 py-1 font-mono text-xs font-bold",
                selectedRowIdx === idx
                  ? "border-brand-orange bg-brand-orange-tint text-brand-orange"
                  : "border-border-warm bg-canvas text-ink-muted hover:text-ink",
              )}
            >
              Row {idx + 1} (SID={r.SID})
            </button>
          ))}
        </div>
      )}

      {(mode === "column" || mode === "cell") && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-ink-muted">Column (Attribute):</span>
          {COLS.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={selectedCol === c}
              onClick={() => setSelectedCol(c)}
              className={cn(
                "min-h-9 rounded-lg border px-2.5 py-1 font-mono text-xs font-bold",
                selectedCol === c
                  ? "border-accent-blue bg-accent-blue-soft text-accent-blue"
                  : "border-border-warm bg-canvas text-ink-muted hover:text-ink",
              )}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {/* Educational Explanation Panel */}
      <div className="mt-4 rounded-xl border border-accent-blue/25 bg-accent-blue-soft/45 p-4 text-xs leading-relaxed text-ink sm:text-sm">
        {mode === "table" && (
          <>
            <p className="font-bold text-brand-orange">
              Entire Table (`STUDENT`) &harr; Relation in Relational Model
            </p>
            <p className="mt-1">
              <strong>Definition:</strong> A structured two-dimensional grid organizing related records
              under fixed column attributes (`SID`, `SNAME`, `BRANCH`).
            </p>
            <p className="mt-1 text-ink-muted">
              <strong>Relationship to other elements:</strong> Holds a set of horizontal <strong>rows (tuples)</strong>{" "}
              sharing the exact same vertical <strong>columns (attributes)</strong>.
            </p>
          </>
        )}

        {mode === "row" && (
          <>
            <p className="font-bold text-brand-orange">
              Selected Row {selectedRowIdx + 1} &harr; Record (DBMS) / Tuple (Relational Theory)
            </p>
            <p className="mt-1">
              <strong>Definition:</strong> One complete horizontal entry containing values for every
              attribute of a single student instance.
            </p>
            <p className="mt-1">
              <strong>Example:</strong>{" "}
              <code className="rounded bg-surface px-1.5 py-0.5 font-mono">
                (SID={activeRow.SID}, SNAME=&apos;{activeRow.SNAME}&apos;, BRANCH=&apos;{activeRow.BRANCH}&apos;)
              </code>
            </p>
            <p className="mt-1 text-ink-muted">
              <strong>Relationship to other elements:</strong> Combines one cell from each column (`SID`, `SNAME`, `BRANCH`)
              to describe one real-world student.
            </p>
          </>
        )}

        {mode === "column" && (
          <>
            <p className="font-bold text-accent-blue">
              Selected Column (`{selectedCol}`) &harr; Attribute
            </p>
            <p className="mt-1">
              <strong>Definition:</strong> One vertical field representing a single property shared by
              all entities in the relation, restricted to one domain of values.
            </p>
            <p className="mt-1">
              <strong>Values in this column:</strong>{" "}
              <code className="rounded bg-surface px-1.5 py-0.5 font-mono">
                {SAMPLE_ROWS.map((r) => String(r[selectedCol])).join(", ")}
              </code>
            </p>
            <p className="mt-1 text-ink-muted">
              <strong>Relationship to other elements:</strong> Cuts vertically across every row to store
              values of the same kind and datatype.
            </p>
          </>
        )}

        {mode === "cell" && (
          <>
            <p className="font-bold text-brand-orange">
              Selected Cell &harr; Individual Displayed Value
            </p>
            <p className="mt-1">
              <strong>Definition:</strong> The intersection of one specific row and one specific column in a
              displayed table (formally an attribute value inside a tuple).
            </p>
            <p className="mt-1">
              <strong>Example:</strong> Row <code className="font-mono">SID={activeRow.SID}</code> &cap; Column{" "}
              <code className="font-mono">{selectedCol}</code> ={" "}
              <code className="rounded bg-brand-orange px-1.5 py-0.5 font-mono font-bold text-white">
                {String(cellVal)}
              </code>
            </p>
            <p className="mt-1 text-ink-muted">
              <strong>Relationship to other elements:</strong> A cell is meaningless without knowing which
              row (student instance) and column (attribute name) intersect there.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
