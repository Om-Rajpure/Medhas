"use client";

import { useState } from "react";
import { AlertOctagon, CheckCircle2, PlusCircle, RotateCcw, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface StudentRow {
  sid: number;
  sname: string;
  age: number;
  email: string;
}

const INITIAL_STUDENTS: StudentRow[] = [
  { sid: 101, sname: "Dinga", age: 26, email: "dinga@example.com" },
  { sid: 102, sname: "Dingi", age: 22, email: "dingi@example.com" },
];

type ColName = "SID" | "SNAME" | "AGE" | "EMAIL";

interface ValidationOutcome {
  passed: boolean;
  ruleType: "Datatype" | "Constraint" | "Accepted";
  ruleName: string;
  affectedCol: ColName | null;
  message: string;
}

export function DataValidationLabVisualizer() {
  const [rows, setRows] = useState<StudentRow[]>(INITIAL_STUDENTS);
  const [sidInput, setSidInput] = useState("103");
  const [snameInput, setSnameInput] = useState("Rahul");
  const [ageInput, setAgeInput] = useState("20");
  const [emailInput, setEmailInput] = useState("rahul@example.com");
  const [outcome, setOutcome] = useState<ValidationOutcome | null>(null);

  const validateAndInsert = (
    rawSid: string,
    rawSname: string,
    rawAge: string,
    rawEmail: string,
  ) => {
    const trimmedSid = rawSid.trim();
    const trimmedSname = rawSname.trim();
    const trimmedAge = rawAge.trim();
    const trimmedEmail = rawEmail.trim();

    if (!trimmedSid || !/^-?\d+$/.test(trimmedSid)) {
      setOutcome({
        passed: false,
        ruleType: "Datatype",
        ruleName: "SID -> NUMBER",
        affectedCol: "SID",
        message: "Rejected! SID expects a numeric integer value (NUMBER datatype).",
      });
      return;
    }
    const parsedSid = Number(trimmedSid);
    if (rows.some((r) => r.sid === parsedSid)) {
      setOutcome({
        passed: false,
        ruleType: "Constraint",
        ruleName: "SID -> PRIMARY KEY",
        affectedCol: "SID",
        message: `Rejected! SID ${parsedSid} already exists. PRIMARY KEY prevents duplicate row identifiers.`,
      });
      return;
    }

    if (!trimmedSname) {
      setOutcome({
        passed: false,
        ruleType: "Constraint",
        ruleName: "SNAME -> NOT NULL",
        affectedCol: "SNAME",
        message: "Rejected! SNAME cannot be left empty (NULL). NOT NULL requires a student name.",
      });
      return;
    }

    if (!trimmedAge || !/^-?\d+$/.test(trimmedAge)) {
      setOutcome({
        passed: false,
        ruleType: "Datatype",
        ruleName: "AGE -> NUMBER",
        affectedCol: "AGE",
        message: `Rejected! '${rawAge}' is text, not a NUMBER. Datatype validation blocked it before saving.`,
      });
      return;
    }
    const parsedAge = Number(trimmedAge);
    if (parsedAge < 18) {
      setOutcome({
        passed: false,
        ruleType: "Constraint",
        ruleName: "AGE -> CHECK (AGE >= 18)",
        affectedCol: "AGE",
        message: `Rejected! AGE ${parsedAge} is numeric, so its datatype is valid, but CHECK (AGE >= 18) blocked the row.`,
      });
      return;
    }

    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setOutcome({
        passed: false,
        ruleType: "Constraint",
        ruleName: "EMAIL -> Format / Non-empty",
        affectedCol: "EMAIL",
        message: "Rejected! Enter a sample email address containing '@' (e.g., aman@example.com).",
      });
      return;
    }
    if (rows.some((r) => r.email.toLowerCase() === trimmedEmail.toLowerCase())) {
      setOutcome({
        passed: false,
        ruleType: "Constraint",
        ruleName: "EMAIL -> UNIQUE",
        affectedCol: "EMAIL",
        message: `Rejected! '${trimmedEmail}' already belongs to an existing row. UNIQUE blocks duplicate emails.`,
      });
      return;
    }

    setRows((prev) => [
      ...prev,
      { sid: parsedSid, sname: trimmedSname, age: parsedAge, email: trimmedEmail },
    ]);
    setOutcome({
      passed: true,
      ruleType: "Accepted",
      ruleName: "All Datatypes & Constraints Satisfied",
      affectedCol: null,
      message: `Validated & inserted (${parsedSid}, '${trimmedSname}', ${parsedAge}, '${trimmedEmail}') into the simulated STUDENT table.`,
    });
  };

  const applyPreset = (preset: "valid" | "empty-sname" | "text-age" | "under-18" | "dup-sid" | "dup-email") => {
    if (preset === "valid") {
      const nextSid = String(Math.max(...rows.map((r) => r.sid), 102) + 1);
      const email = `student${nextSid}@example.com`;
      setSidInput(nextSid);
      setSnameInput("Priya");
      setAgeInput("21");
      setEmailInput(email);
      validateAndInsert(nextSid, "Priya", "21", email);
    } else if (preset === "empty-sname") {
      setSidInput("105");
      setSnameInput("");
      setAgeInput("20");
      setEmailInput("new@example.com");
      validateAndInsert("105", "", "20", "new@example.com");
    } else if (preset === "text-age") {
      setSidInput("106");
      setSnameInput("Aman");
      setAgeInput("twenty");
      setEmailInput("aman@example.com");
      validateAndInsert("106", "Aman", "twenty", "aman@example.com");
    } else if (preset === "under-18") {
      setSidInput("107");
      setSnameInput("Kiran");
      setAgeInput("16");
      setEmailInput("kiran@example.com");
      validateAndInsert("107", "Kiran", "16", "kiran@example.com");
    } else if (preset === "dup-sid") {
      setSidInput("101");
      setSnameInput("Sneha");
      setAgeInput("21");
      setEmailInput("sneha@example.com");
      validateAndInsert("101", "Sneha", "21", "sneha@example.com");
    } else {
      setSidInput("108");
      setSnameInput("Sneha");
      setAgeInput("21");
      setEmailInput("dinga@example.com");
      validateAndInsert("108", "Sneha", "21", "dinga@example.com");
    }
  };

  const handleReset = () => {
    setRows(INITIAL_STUDENTS);
    setSidInput("103");
    setSnameInput("Rahul");
    setAgeInput("20");
    setEmailInput("rahul@example.com");
    setOutcome(null);
  };

  return (
    <section
      aria-label="Interactive Data Validation Lab"
      className="my-6 rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4.5 w-4.5 text-brand-orange" aria-hidden="true" />
          <div>
            <h3 className="text-base font-extrabold text-ink">
              Interactive Data Validation Lab (Simulated `STUDENT` Table)
            </h3>
            <p className="text-xs text-ink-muted">
              Client-side simulation only (not connected to a live database) · Test how datatypes &amp; constraints guard every row.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset Lab</span>
        </button>
      </div>

      {/* Quick test scenario triggers */}
      <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="Quick validation scenarios">
        <button
          type="button"
          onClick={() => applyPreset("valid")}
          className="min-h-9 rounded-lg border border-accent-green/40 bg-accent-green-soft/65 px-2.5 py-1 text-xs font-bold text-ink hover:border-accent-green"
        >
          Try Valid Student
        </button>
        <button
          type="button"
          onClick={() => applyPreset("empty-sname")}
          className="min-h-9 rounded-lg border border-border-warm bg-canvas px-2.5 py-1 text-xs font-semibold text-ink hover:border-brand-orange/45"
        >
          Empty SNAME
        </button>
        <button
          type="button"
          onClick={() => applyPreset("text-age")}
          className="min-h-9 rounded-lg border border-border-warm bg-canvas px-2.5 py-1 text-xs font-semibold text-ink hover:border-brand-orange/45"
        >
          Text in AGE
        </button>
        <button
          type="button"
          onClick={() => applyPreset("under-18")}
          className="min-h-9 rounded-lg border border-border-warm bg-canvas px-2.5 py-1 text-xs font-semibold text-ink hover:border-brand-orange/45"
        >
          AGE Below 18
        </button>
        <button
          type="button"
          onClick={() => applyPreset("dup-sid")}
          className="min-h-9 rounded-lg border border-border-warm bg-canvas px-2.5 py-1 text-xs font-semibold text-ink hover:border-brand-orange/45"
        >
          Duplicate SID
        </button>
        <button
          type="button"
          onClick={() => applyPreset("dup-email")}
          className="min-h-9 rounded-lg border border-border-warm bg-canvas px-2.5 py-1 text-xs font-semibold text-ink hover:border-brand-orange/45"
        >
          Duplicate EMAIL
        </button>
      </div>

      {/* Custom Entry Form */}
      <div className="mt-4 grid gap-3 rounded-xl border border-border-warm bg-canvas p-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block text-xs">
          <span className="font-mono font-bold text-ink">SID</span>{" "}
          <span className="text-[11px] text-ink-muted">(NUMBER · PK)</span>
          <input
            type="text"
            aria-label="Validation SID"
            value={sidInput}
            onChange={(e) => setSidInput(e.target.value)}
            className={cn(
              "mt-1 min-h-10 w-full rounded-lg border bg-surface px-2.5 py-1.5 font-mono text-xs text-ink",
              outcome?.affectedCol === "SID" ? "border-accent-red" : "border-border-warm",
            )}
          />
        </label>
        <label className="block text-xs">
          <span className="font-mono font-bold text-ink">SNAME</span>{" "}
          <span className="text-[11px] text-ink-muted">(VARCHAR2 · NOT NULL)</span>
          <input
            type="text"
            aria-label="Validation SNAME"
            value={snameInput}
            onChange={(e) => setSnameInput(e.target.value)}
            className={cn(
              "mt-1 min-h-10 w-full rounded-lg border bg-surface px-2.5 py-1.5 font-mono text-xs text-ink",
              outcome?.affectedCol === "SNAME" ? "border-accent-red" : "border-border-warm",
            )}
          />
        </label>
        <label className="block text-xs">
          <span className="font-mono font-bold text-ink">AGE</span>{" "}
          <span className="text-[11px] text-ink-muted">(NUMBER · AGE&gt;=18)</span>
          <input
            type="text"
            aria-label="Validation AGE"
            value={ageInput}
            onChange={(e) => setAgeInput(e.target.value)}
            className={cn(
              "mt-1 min-h-10 w-full rounded-lg border bg-surface px-2.5 py-1.5 font-mono text-xs text-ink",
              outcome?.affectedCol === "AGE" ? "border-accent-red" : "border-border-warm",
            )}
          />
        </label>
        <label className="block text-xs">
          <span className="font-mono font-bold text-ink">EMAIL</span>{" "}
          <span className="text-[11px] text-ink-muted">(VARCHAR2 · UNIQUE)</span>
          <input
            type="text"
            aria-label="Validation EMAIL"
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            className={cn(
              "mt-1 min-h-10 w-full rounded-lg border bg-surface px-2.5 py-1.5 font-mono text-xs text-ink",
              outcome?.affectedCol === "EMAIL" ? "border-accent-red" : "border-border-warm",
            )}
          />
        </label>
      </div>

      <div className="mt-3">
        <button
          type="button"
          onClick={() => validateAndInsert(sidInput, snameInput, ageInput, emailInput)}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-brand-orange px-4 py-2 text-xs font-bold text-white hover:bg-brand-orange-hover"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          <span>Validate &amp; Insert Row</span>
        </button>
      </div>

      {outcome && (
        <div
          role="status"
          className={cn(
            "mt-3 rounded-xl border p-3.5 text-xs leading-relaxed text-ink",
            outcome.passed
              ? "border-accent-green/35 bg-accent-green-soft/60"
              : "border-accent-red/35 bg-accent-red-soft/60",
          )}
        >
          <p className="flex items-center gap-1.5 font-bold">
            {outcome.passed ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-accent-green" aria-hidden="true" />
            ) : (
              <AlertOctagon className="h-4 w-4 shrink-0 text-accent-red" aria-hidden="true" />
            )}
            <span>
              {outcome.ruleType}: {outcome.ruleName}
            </span>
          </p>
          <p className="mt-1">{outcome.message}</p>
        </div>
      )}

      {/* Simulated STUDENT table */}
      <div className="mt-4 overflow-x-auto rounded-xl border border-border-warm bg-canvas p-3">
        <p className="mb-2 font-mono text-xs font-bold text-ink">
          Simulated `STUDENT` Table ({rows.length} rows)
        </p>
        <table className="w-full min-w-[440px] text-left font-mono text-xs">
          <thead>
            <tr className="border-b border-border-warm text-ink-muted">
              {(["SID", "SNAME", "AGE", "EMAIL"] as ColName[]).map((col) => (
                <th
                  key={col}
                  className={cn(
                    "px-2.5 py-2",
                    outcome?.affectedCol === col && "rounded bg-accent-red-soft text-accent-red",
                  )}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border-warm/60">
            {rows.map((r) => (
              <tr key={r.sid} className="bg-surface">
                <td className="px-2.5 py-2">{r.sid}</td>
                <td className="px-2.5 py-2">{r.sname}</td>
                <td className="px-2.5 py-2">{r.age}</td>
                <td className="px-2.5 py-2">{r.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
