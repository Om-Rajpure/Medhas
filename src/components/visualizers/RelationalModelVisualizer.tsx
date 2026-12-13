"use client";

import { useState } from "react";
import { Award, Columns3, Database, Link2, RotateCcw, Table2 } from "lucide-react";
import { cn } from "@/lib/utils";

type FocusElementId = "database" | "table-student" | "table-branch" | "attr-sid" | "attr-sname" | "attr-branch-id" | "attr-branch-name" | "relationship";

interface ElementInfo {
  label: string;
  kind: "Database" | "Table / Relation" | "Attribute / Column" | "Relationship";
  summary: string;
  formalNote: string;
  example: string;
}

const ELEMENT_INFO: Record<FocusElementId, ElementInfo> = {
  database: {
    label: "Relational Database (COLLEGE_DB)",
    kind: "Database",
    summary: "A structured collection of interconnected relations (tables) representing related real-world entities—such as STUDENT and BRANCH—rather than a single overloaded file.",
    formalNote: "In relational theory, a database schema is the collection of relation schemas along with integrity constraints spanning those relations.",
    example: "Holds both STUDENT and BRANCH tables together so academic records stay organized and linked.",
  },
  "table-student": {
    label: "STUDENT Table (Relation)",
    kind: "Table / Relation",
    summary: "Stores entity instances representing students, with columns SID, SNAME, and BRANCH_ID.",
    formalNote: "Formally corresponds to a relation named STUDENT whose schema is STUDENT(SID, SNAME, BRANCH_ID).",
    example: "Contains tuples such as (1, 'A', 10) and (2, 'B', 20).",
  },
  "table-branch": {
    label: "BRANCH Table (Relation)",
    kind: "Table / Relation",
    summary: "Stores academic branch definitions separately so branch names are maintained in one place instead of repeated in every student row.",
    formalNote: "Formally corresponds to relation BRANCH(BRANCH_ID, BRANCH_NAME).",
    example: "Contains tuples (10, 'CS') and (20, 'IT').",
  },
  "attr-sid": {
    label: "SID (Attribute)",
    kind: "Attribute / Column",
    summary: "Uniquely identifies each student row in STUDENT.",
    formalNote: "Selected as the Primary Key candidate key for STUDENT; values come from the integer numeric domain.",
    example: "1, 2, 3...",
  },
  "attr-sname": {
    label: "SNAME (Attribute)",
    kind: "Attribute / Column",
    summary: "Stores the student's name property.",
    formalNote: "An attribute defined over a character-string domain.",
    example: "'A', 'Rahul', 'Priya'.",
  },
  "attr-branch-id": {
    label: "BRANCH_ID (Shared Linking Attribute)",
    kind: "Attribute / Column",
    summary: "Appears in both STUDENT and BRANCH to connect each student to their academic branch without physical disk pointers.",
    formalNote: "In BRANCH it acts as Primary Key; in STUDENT it acts as Foreign Key referencing BRANCH(BRANCH_ID).",
    example: "10 links to CS; 20 links to IT.",
  },
  "attr-branch-name": {
    label: "BRANCH_NAME (Attribute)",
    kind: "Attribute / Column",
    summary: "Stores the descriptive name of a branch once inside BRANCH.",
    formalNote: "Attribute over a text domain.",
    example: "'CS', 'IT', 'ME'.",
  },
  relationship: {
    label: "STUDENT.BRANCH_ID -> BRANCH.BRANCH_ID",
    kind: "Relationship",
    summary: "Logically connects each student tuple in STUDENT to a matching branch tuple in BRANCH using matching key values.",
    formalNote: "Enforced by referential integrity: a non-null STUDENT.BRANCH_ID must match an existing BRANCH.BRANCH_ID.",
    example: "Student 1 has BRANCH_ID = 10, which resolves logically to BRANCH (10, 'CS').",
  },
};

type CoddScopeTab = "theory" | "rules12" | "notes4";

export function RelationalModelVisualizer() {
  const [selected, setSelected] = useState<FocusElementId>("database");
  const [coddTab, setCoddTab] = useState<CoddScopeTab>("theory");

  const active = ELEMENT_INFO[selected];

  return (
    <div className="my-6 space-y-6">
      {/* 1. Interactive Relational Model Diagram */}
      <section
        aria-label="Interactive Relational Model Diagram"
        className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-ink">
              Interactive Relational Model Hierarchy
            </h3>
            <p className="text-xs text-ink-muted">
              Click Database, Table, Attribute, or Relationship below to inspect how the model fits together.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSelected("database")}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        {/* Quick focus category pills */}
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Select model layer">
          {(
            [
              { id: "database", label: "Database" },
              { id: "table-student", label: "Table (STUDENT)" },
              { id: "attr-sname", label: "Attribute (SNAME)" },
              { id: "relationship", label: "Relationship (Key Link)" },
            ] as Array<{ id: FocusElementId; label: string }>
          ).map((btn) => (
            <button
              key={btn.id}
              type="button"
              aria-pressed={selected === btn.id}
              onClick={() => setSelected(btn.id)}
              className={cn(
                "min-h-10 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors",
                selected === btn.id
                  ? "border-brand-orange bg-brand-orange text-white"
                  : "border-border-warm bg-canvas text-ink hover:border-brand-orange/45",
              )}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {/* Interactive Tree Structure */}
          <div className="rounded-xl border border-border-warm bg-canvas p-4 font-mono text-xs">
            <button
              type="button"
              aria-pressed={selected === "database"}
              onClick={() => setSelected("database")}
              className={cn(
                "flex min-h-10 w-full items-center gap-2 rounded-lg border px-3 py-2 text-left font-bold",
                selected === "database"
                  ? "border-brand-orange bg-brand-orange text-white"
                  : "border-border-warm bg-surface text-ink hover:border-brand-orange/45",
              )}
            >
              <Database className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Relational Database</span>
            </button>

            <div className="mt-3 ml-3 space-y-3 border-l-2 border-border-warm pl-4">
              {/* STUDENT branch */}
              <div>
                <button
                  type="button"
                  aria-pressed={selected === "table-student"}
                  onClick={() => setSelected("table-student")}
                  className={cn(
                    "flex min-h-9 items-center gap-2 rounded-lg border px-3 py-1.5 font-bold",
                    selected === "table-student"
                      ? "border-brand-orange bg-brand-orange text-white"
                      : "border-border-warm bg-surface text-ink hover:border-brand-orange/45",
                  )}
                >
                  <Table2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>STUDENT</span>
                </button>
                <div className="mt-2 ml-4 flex flex-wrap gap-2 border-l-2 border-border-warm pl-3">
                  {(
                    [
                      { id: "attr-sid", label: "SID" },
                      { id: "attr-sname", label: "SNAME" },
                      { id: "attr-branch-id", label: "BRANCH_ID (FK)" },
                    ] as Array<{ id: FocusElementId; label: string }>
                  ).map((attr) => (
                    <button
                      key={attr.id}
                      type="button"
                      aria-pressed={selected === attr.id}
                      onClick={() => setSelected(attr.id)}
                      className={cn(
                        "inline-flex min-h-9 items-center gap-1 rounded-lg border px-2.5 py-1 font-semibold",
                        selected === attr.id
                          ? "border-accent-blue bg-accent-blue text-white"
                          : "border-border-warm bg-surface text-ink hover:border-accent-blue/50",
                      )}
                    >
                      <Columns3 className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>{attr.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Relationship pill */}
              <div>
                <button
                  type="button"
                  aria-pressed={selected === "relationship"}
                  onClick={() => setSelected("relationship")}
                  className={cn(
                    "inline-flex min-h-9 max-w-full items-center gap-1.5 rounded-lg border px-3 py-1.5 text-left font-bold whitespace-normal break-words",
                    selected === "relationship"
                      ? "border-accent-green bg-accent-green text-white"
                      : "border-accent-green/40 bg-accent-green-soft/60 text-ink hover:border-accent-green",
                  )}
                >
                  <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="min-w-0 break-all sm:break-normal">
                    Link: STUDENT.BRANCH_ID &rarr; BRANCH.BRANCH_ID
                  </span>
                </button>
              </div>

              {/* BRANCH table */}
              <div>
                <button
                  type="button"
                  aria-pressed={selected === "table-branch"}
                  onClick={() => setSelected("table-branch")}
                  className={cn(
                    "flex min-h-9 items-center gap-2 rounded-lg border px-3 py-1.5 font-bold",
                    selected === "table-branch"
                      ? "border-brand-orange bg-brand-orange text-white"
                      : "border-border-warm bg-surface text-ink hover:border-brand-orange/45",
                  )}
                >
                  <Table2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>BRANCH</span>
                </button>
                <div className="mt-2 ml-4 flex flex-wrap gap-2 border-l-2 border-border-warm pl-3">
                  {(
                    [
                      { id: "attr-branch-id", label: "BRANCH_ID (PK)" },
                      { id: "attr-branch-name", label: "BRANCH_NAME" },
                    ] as Array<{ id: FocusElementId; label: string }>
                  ).map((attr) => (
                    <button
                      key={`${attr.id}-branch`}
                      type="button"
                      aria-pressed={selected === attr.id}
                      onClick={() => setSelected(attr.id)}
                      className={cn(
                        "inline-flex min-h-9 items-center gap-1 rounded-lg border px-2.5 py-1 font-semibold",
                        selected === attr.id
                          ? "border-accent-blue bg-accent-blue text-white"
                          : "border-border-warm bg-surface text-ink hover:border-accent-blue/50",
                      )}
                    >
                      <Columns3 className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>{attr.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Selection Inspector */}
          <div className="rounded-xl border border-border-warm bg-canvas p-4 text-xs leading-relaxed sm:text-sm">
            <span className="inline-block rounded-md border border-brand-orange/30 bg-brand-orange-tint px-2 py-0.5 font-mono text-[11px] font-bold text-brand-orange uppercase">
              {active.kind}
            </span>
            <h4 className="mt-2 text-base font-extrabold text-ink">{active.label}</h4>
            <p className="mt-2 text-ink">{active.summary}</p>
            <div className="mt-3 rounded-lg border border-accent-blue/25 bg-accent-blue-soft/45 p-3">
              <p className="text-[11px] font-bold text-accent-blue uppercase">
                Relational Terminology Note
              </p>
              <p className="mt-1 text-xs text-ink">{active.formalNote}</p>
            </div>
            <p className="mt-3 text-xs text-ink-muted">
              <strong className="text-ink">Example: </strong>
              {active.example}
            </p>
          </div>
        </div>
      </section>

      {/* 2. E. F. Codd's Contribution & Rule Scope Visual */}
      <section
        aria-label="E. F. Codd Contributions and Rules Scope"
        className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
      >
        <div className="flex items-center gap-2">
          <Award className="h-4.5 w-4.5 text-brand-orange" aria-hidden="true" />
          <div>
            <h3 className="text-base font-extrabold text-ink">
              Dr. E. F. Codd&apos;s Contribution: Separating Official Rules from Teaching Principles
            </h3>
            <p className="text-xs text-ink-muted">
              Switch tabs to avoid mixing up Codd&apos;s 1970 paper, his 12+0 rules, and the 4 practical design principles.
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="E. F. Codd perspective">
          {(
            [
              { id: "theory", label: "1970 Relational Model" },
              { id: "rules12", label: "Codd's 12 Rules (+ Rule 0)" },
              { id: "notes4", label: "4 Classroom Design Principles" },
            ] as Array<{ id: CoddScopeTab; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={coddTab === tab.id}
              onClick={() => setCoddTab(tab.id)}
              className={cn(
                "min-h-10 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors",
                coddTab === tab.id
                  ? "border-brand-orange bg-brand-orange text-white"
                  : "border-border-warm bg-canvas text-ink hover:border-brand-orange/45",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {coddTab === "theory" && (
          <div className="mt-4 rounded-xl border border-border-warm bg-canvas p-4 text-xs leading-relaxed text-ink sm:text-sm">
            <p className="font-bold text-brand-orange">Mathematical Foundation (IBM Research, 1970)</p>
            <p className="mt-1.5">
              Dr. Edgar F. Codd published <em>A Relational Model of Data for Large Shared Data Banks</em>,
              showing that data should be modeled mathematically using <strong>relations (sets of tuples)</strong> rather
              than physical disk pointer paths. Users specify <em>what</em> data they want; the DBMS decides how to fetch it.
            </p>
          </div>
        )}

        {coddTab === "rules12" && (
          <div className="mt-4 rounded-xl border border-accent-blue/25 bg-accent-blue-soft/45 p-4 text-xs leading-relaxed text-ink sm:text-sm">
            <p className="font-bold text-accent-blue">Codd&apos;s 13 Rules (Rule 0 + Rules 1 to 12)</p>
            <p className="mt-1.5">
              In 1985, Codd defined <strong>Rule 0</strong> (foundational rule: relational capabilities only) plus{" "}
              <strong>12 numbered rules</strong> covering areas like the Information Rule, Guaranteed Access,
              Systematic Treatment of Nulls, Active Online Catalog (Metadata), Data Sublanguage (like SQL), and
              Physical/Logical Data Independence. No single classroom rule captures all 13 criteria alone.
            </p>
          </div>
        )}

        {coddTab === "notes4" && (
          <div className="mt-4 rounded-xl border border-border-warm bg-canvas p-4 text-xs leading-relaxed text-ink sm:text-sm">
            <p className="font-bold text-ink">
              Four Foundational Principles from Teaching Notes (Not the Complete 12+0 Official Rules)
            </p>
            <ol className="mt-2 list-decimal space-y-1 pl-5">
              <li>
                <strong>Single (Atomic) Values in Cells:</strong> Each cell holds one domain value (relates to 1NF).
              </li>
              <li>
                <strong>Multiple Related Tables:</strong> Separate distinct entities (`STUDENT`, `BRANCH`) connected logically via keys.
              </li>
              <li>
                <strong>Metadata:</strong> Store structural definitions (tables, columns, types, constraints) alongside data.
              </li>
              <li>
                <strong>Data Validation:</strong> Enforce datatypes and integrity constraints before saving rows.
              </li>
            </ol>
          </div>
        )}
      </section>
    </div>
  );
}

export function Topic03ConceptMap() {
  const steps = [
    {
      num: "01 · Model",
      title: "E. F. Codd & Relations",
      desc: "Relation, Tuple, Attribute, Domain, Schema",
    },
    {
      num: "02 · Anatomy",
      title: "Table Grid Structure",
      desc: "Table -> Row -> Column -> Cell",
    },
    {
      num: "03 · Structure",
      title: "1NF & Multi-Tables",
      desc: "Atomic cells, PK -> FK, stop anomalies",
    },
    {
      num: "04 · Describe",
      title: "Metadata & Catalog",
      desc: "Data about files & table dictionaries",
    },
    {
      num: "05 · Validate",
      title: "Types & Constraints",
      desc: "Datatypes + integrity rules guard rows",
    },
  ];

  return (
    <section
      aria-label="Topic 03 Concept Map"
      className="my-5 rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-5"
    >
      <p className="text-xs font-bold tracking-wider text-ink-muted uppercase">
        How Topic 03 Connects Together
      </p>
      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        {steps.map((step) => (
          <div
            key={step.num}
            className="rounded-xl border border-border-warm bg-canvas p-3 text-xs"
          >
            <p className="font-mono font-bold text-brand-orange">{step.num}</p>
            <p className="mt-1 font-semibold text-ink">{step.title}</p>
            <p className="mt-1 text-ink-muted">{step.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
