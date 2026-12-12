"use client";

import { useState } from "react";
import { Columns3, Database, FileImage, Info, RotateCcw, Table2 } from "lucide-react";
import { cn } from "@/lib/utils";

type PhotoMetaKey = "filename" | "filesize" | "format" | "resolution";

const PHOTO_FIELDS: Record<
  PhotoMetaKey,
  { label: string; value: string; meaning: string; describes: string }
> = {
  filename: {
    label: "File Name",
    value: "mypic.jpg",
    meaning: "Identifies the stored digital photograph by name inside the folder or attachment storage.",
    describes: "Names the photo asset without containing the student's face pixels themselves.",
  },
  filesize: {
    label: "File Size",
    value: "2 KB (illustrative sample)",
    meaning: "Indicates how much digital storage space the compressed photo occupies.",
    describes: "Tells upload forms and storage managers whether the file fits quota limits before opening pixels.",
  },
  format: {
    label: "File Format",
    value: "JPG",
    meaning: "Specifies the encoding format (JPEG) used to interpret the raw binary image data.",
    describes: "Tells browsers and image viewers how to decode the bytes properly.",
  },
  resolution: {
    label: "Resolution",
    value: "400 x 600 pixels (illustrative sample)",
    meaning: "States the width-by-height pixel dimensions of the photograph.",
    describes: "Describes visual dimensions for ID cards or portal thumbnails without inspecting pixel color data.",
  },
};

type TableId = "STUDENT" | "BRANCH";
type StudentCol = "SID" | "SNAME" | "AGE" | "BRANCH_ID";
type BranchCol = "BRANCH_ID" | "BRANCH_NAME";

const TABLE_COLUMNS: Record<
  TableId,
  Array<{
    name: StudentCol | BranchCol;
    datatype: string;
    description: string;
    constraints: string;
  }>
> = {
  STUDENT: [
    {
      name: "SID",
      datatype: "NUMBER (Oracle-style illustrative)",
      description: "Student identifier",
      constraints: "PRIMARY KEY (unique & not null)",
    },
    {
      name: "SNAME",
      datatype: "VARCHAR2 (Oracle-style illustrative)",
      description: "Student name",
      constraints: "NOT NULL",
    },
    {
      name: "AGE",
      datatype: "NUMBER (Oracle-style illustrative)",
      description: "Student age",
      constraints: "CHECK (AGE >= 18)",
    },
    {
      name: "BRANCH_ID",
      datatype: "NUMBER (Oracle-style illustrative)",
      description: "Reference to student's academic branch",
      constraints: "FOREIGN KEY -> BRANCH(BRANCH_ID)",
    },
  ],
  BRANCH: [
    {
      name: "BRANCH_ID",
      datatype: "NUMBER (Oracle-style illustrative)",
      description: "Branch numeric identifier",
      constraints: "PRIMARY KEY (unique & not null)",
    },
    {
      name: "BRANCH_NAME",
      datatype: "VARCHAR2 (Oracle-style illustrative)",
      description: "Department / branch short name (e.g., CS, IT)",
      constraints: "NOT NULL, UNIQUE",
    },
  ],
};

export function MetadataInspectorVisualizer() {
  const [selectedPhotoField, setSelectedPhotoField] = useState<PhotoMetaKey>("filename");
  const [selectedTable, setSelectedTable] = useState<TableId>("STUDENT");
  const [selectedColumnName, setSelectedColumnName] = useState<string>("SID");

  const activePhoto = PHOTO_FIELDS[selectedPhotoField];
  const columns = TABLE_COLUMNS[selectedTable];
  const activeCol = columns.find((c) => c.name === selectedColumnName) ?? columns[0]!;

  return (
    <div className="my-6 space-y-6">
      {/* 1. Data vs Metadata Explorer (Student Photograph) */}
      <section
        aria-label="Data vs Metadata Explorer"
        className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-ink">
              Interactive Data vs. Metadata Explorer (Student Photograph)
            </h3>
            <p className="text-xs text-ink-muted">
              Illustrative sample · Select any metadata property on the right to see how it describes the photograph.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSelectedPhotoField("filename")}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {/* LEFT: Actual Data */}
          <div className="flex flex-col justify-between rounded-xl border border-border-warm bg-canvas p-4">
            <div>
              <span className="inline-block rounded-md bg-brand-orange-tint px-2 py-0.5 font-mono text-[11px] font-bold text-brand-orange uppercase">
                Actual Data (Content)
              </span>
              <div className="mt-3 flex items-center gap-3 rounded-xl border border-border-warm bg-surface p-4">
                <div className="flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-lg border border-border-warm bg-surface-subtle text-brand-orange">
                  <FileImage className="h-7 w-7" aria-hidden="true" />
                  <span className="mt-1 font-mono text-[9px] text-ink-muted">PHOTO</span>
                </div>
                <div>
                  <p className="text-sm font-extrabold text-ink">Student&apos;s Photograph</p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                    The actual visual pixels representing the student&apos;s portrait uploaded for college ID records.
                  </p>
                </div>
              </div>
            </div>
            <p className="mt-3 text-xs text-ink-muted">
              Actual image content vs. descriptive facts stored alongside it &rarr;
            </p>
          </div>

          {/* RIGHT: Selectable Metadata */}
          <div className="rounded-xl border border-accent-blue/25 bg-accent-blue-soft/35 p-4">
            <span className="inline-block rounded-md bg-surface px-2 py-0.5 font-mono text-[11px] font-bold text-accent-blue uppercase">
              Metadata (Data About Data)
            </span>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {(Object.keys(PHOTO_FIELDS) as PhotoMetaKey[]).map((key) => {
                const field = PHOTO_FIELDS[key];
                const active = selectedPhotoField === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedPhotoField(key)}
                    className={cn(
                      "min-h-12 rounded-xl border px-3 py-2 text-left transition-colors",
                      active
                        ? "border-accent-blue bg-accent-blue text-white"
                        : "border-border-warm bg-surface text-ink hover:border-accent-blue/50",
                    )}
                  >
                    <span className="block text-[10px] font-bold tracking-wider uppercase opacity-80">
                      {field.label}
                    </span>
                    <span className="mt-0.5 block font-mono text-xs font-bold">{field.value}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-3 rounded-xl border border-border-warm bg-surface p-3 text-xs leading-relaxed text-ink">
              <p className="font-bold text-accent-blue">
                {activePhoto.label}: <span className="font-mono">{activePhoto.value}</span>
              </p>
              <p className="mt-1">{activePhoto.meaning}</p>
              <p className="mt-1 text-ink-muted">{activePhoto.describes}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Simulated Database Metadata Inspector */}
      <section
        aria-label="Simulated Database Metadata Inspector"
        className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-ink">
              Simulated Database Metadata Inspector (System Catalog View)
            </h3>
            <p className="text-xs text-ink-muted">
              Simulated educational view (not a live DBMS) · Select Database, Table, and Column to inspect schema metadata.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedTable("STUDENT");
              setSelectedColumnName("SID");
            }}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        {/* Hierarchy Breadcrumb Strip: Database -> Table -> Column */}
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-border-warm bg-canvas p-3 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-border-warm bg-surface px-2.5 py-1 font-mono font-bold text-ink">
            <Database className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
            <span>Database: COLLEGE_DB</span>
          </span>
          <span className="text-ink-muted">/</span>
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Select table schema">
            {(["STUDENT", "BRANCH"] as TableId[]).map((tbl) => (
              <button
                key={tbl}
                type="button"
                role="tab"
                aria-selected={selectedTable === tbl}
                onClick={() => {
                  setSelectedTable(tbl);
                  setSelectedColumnName(TABLE_COLUMNS[tbl][0]!.name);
                }}
                className={cn(
                  "inline-flex min-h-9 items-center gap-1 rounded-lg border px-2.5 py-1 font-mono font-bold transition-colors",
                  selectedTable === tbl
                    ? "border-brand-orange bg-brand-orange text-white"
                    : "border-border-warm bg-surface text-ink hover:border-brand-orange/45",
                )}
              >
                <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{tbl}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Column Selector & Inspector */}
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-border-warm bg-canvas p-3.5">
            <p className="mb-2 text-[11px] font-bold tracking-wider text-ink-muted uppercase">
              Columns in {selectedTable}
            </p>
            <div className="space-y-2">
              {columns.map((col) => {
                const active = activeCol.name === col.name;
                return (
                  <button
                    key={col.name}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedColumnName(col.name)}
                    className={cn(
                      "flex min-h-10 w-full items-center justify-between rounded-xl border px-3 py-2 font-mono text-xs font-bold transition-colors",
                      active
                        ? "border-accent-blue bg-accent-blue text-white"
                        : "border-border-warm bg-surface text-ink hover:border-accent-blue/50",
                    )}
                  >
                    <span className="flex items-center gap-1.5">
                      <Columns3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{col.name}</span>
                    </span>
                    <span className="text-[11px] opacity-85">
                      {col.datatype.split(" ")[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-accent-blue/25 bg-accent-blue-soft/40 p-4 text-xs leading-relaxed">
            <p className="font-bold text-accent-blue uppercase">Column Metadata Record</p>
            <dl className="mt-3 space-y-2">
              <div>
                <dt className="text-[11px] font-bold text-ink-muted uppercase">Column Name</dt>
                <dd className="font-mono text-sm font-extrabold text-ink">{activeCol.name}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold text-ink-muted uppercase">
                  Illustrative Datatype
                </dt>
                <dd className="font-mono font-semibold text-ink">{activeCol.datatype}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold text-ink-muted uppercase">Description</dt>
                <dd className="text-ink">{activeCol.description}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold text-ink-muted uppercase">
                  Applicable Constraints
                </dt>
                <dd className="font-mono font-semibold text-brand-orange">
                  {activeCol.constraints}
                </dd>
              </div>
            </dl>
            <p className="mt-3 flex items-start gap-1.5 text-[11px] text-ink-muted">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-blue" aria-hidden="true" />
              <span>
                Actual RDBMS engines expose metadata via vendor-specific data dictionaries or{" "}
                <code className="font-mono">information_schema</code> views.
              </span>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
