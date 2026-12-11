"use client";

import { useMemo, useState } from "react";
import {
  AlertOctagon,
  CheckCircle2,
  Database,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface StudentRecord {
  student_id: number;
  student_name: string;
  branch: string;
  city: string;
}

type CrudTab = "create" | "read" | "update" | "delete";

const INITIAL_STUDENTS: StudentRecord[] = [
  { student_id: 101, student_name: "Rahul", branch: "IT", city: "Mumbai" },
  { student_id: 102, student_name: "Priya", branch: "CS", city: "Pune" },
  { student_id: 103, student_name: "Aman", branch: "IT", city: "Nashik" },
];

function sanitizeSqlLiteral(value: string): string {
  return value.replace(/'/g, "''").trim();
}

function StudentMiniTable({
  rows,
  highlightIds = [],
  tone = "neutral",
  title,
}: {
  rows: StudentRecord[];
  highlightIds?: number[];
  tone?: "neutral" | "green" | "amber" | "red";
  title: string;
}) {
  const highlightSet = new Set(highlightIds);
  return (
    <div className="min-w-0 overflow-x-auto rounded-xl border border-border-warm bg-canvas p-3">
      <p className="mb-2 font-mono text-xs font-bold text-ink">{title}</p>
      <table className="w-full min-w-[340px] text-left font-mono text-xs">
        <thead>
          <tr className="border-b border-border-warm text-ink-muted">
            <th className="px-2 py-1.5">student_id</th>
            <th className="px-2 py-1.5">student_name</th>
            <th className="px-2 py-1.5">branch</th>
            <th className="px-2 py-1.5">city</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border-warm/60">
          {rows.length === 0 ? (
            <tr>
              <td colSpan={4} className="px-2 py-3 text-center text-ink-muted">
                0 rows in table
              </td>
            </tr>
          ) : (
            rows.map((r) => {
              const isHit = highlightSet.has(r.student_id);
              return (
                <tr
                  key={r.student_id}
                  className={cn(
                    isHit && tone === "green" && "bg-accent-green-soft font-bold",
                    isHit && tone === "amber" && "bg-accent-amber-soft font-bold",
                    isHit && tone === "red" && "bg-accent-red-soft font-bold",
                    !isHit && "bg-surface",
                  )}
                >
                  <td className="px-2 py-1.5 text-brand-orange">{r.student_id}</td>
                  <td className="px-2 py-1.5 text-ink">{r.student_name}</td>
                  <td className="px-2 py-1.5 text-ink">{r.branch}</td>
                  <td className="px-2 py-1.5 text-ink-muted">{r.city}</td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

interface PredictChallenge {
  id: string;
  sql: string;
  question: string;
  options: string[];
  correctIndex: number;
  affectedIds: number[];
  explanation: string;
}

const PREDICT_CHALLENGES: PredictChallenge[] = [
  {
    id: "p1",
    sql: "UPDATE students\nSET branch = 'CS'\nWHERE student_id = 102;",
    question: "What will happen when this statement runs on the initial 3-row table?",
    options: [
      "All students change to CS",
      "Only student 102 (Priya) matches WHERE and updates to CS",
      "Student 102 is deleted from the table",
      "A new student 102 is inserted",
    ],
    correctIndex: 1,
    affectedIds: [102],
    explanation:
      "WHERE student_id = 102 restricts UPDATE strictly to row 102 (Priya); rows 101 and 103 remain unchanged.",
  },
  {
    id: "p2",
    sql: "UPDATE students\nSET branch = 'CS';",
    question: "Notice there is NO WHERE clause here. What is the result?",
    options: [
      "SQL updates only the first row",
      "SQL throws a syntax error",
      "Every single row in students has branch changed to 'CS'",
      "No rows are modified",
    ],
    correctIndex: 2,
    affectedIds: [101, 102, 103],
    explanation:
      "Without a WHERE clause, UPDATE targets every row in the table—changing Rahul, Priya, and Aman all to CS.",
  },
  {
    id: "p3",
    sql: "DELETE FROM students\nWHERE student_id = 103;",
    question: "What does this DELETE statement remove?",
    options: [
      "The entire students table definition",
      "Only student 103 (Aman)",
      "All IT students (101 and 103)",
      "Only Aman's city column",
    ],
    correctIndex: 1,
    affectedIds: [103],
    explanation:
      "DELETE FROM students WHERE student_id = 103 removes only the matching row (103, Aman) while keeping the table and remaining rows.",
  },
  {
    id: "p4",
    sql: "INSERT INTO students (student_id, student_name, branch, city)\nVALUES (104, 'Sneha', 'EXTC', 'Thane');",
    question: "What happens after this INSERT runs?",
    options: [
      "Row 101 is overwritten by Sneha",
      "A 4th row (104, Sneha, EXTC, Thane) is added to students",
      "Only Sneha's name is returned without saving",
      "All existing rows are removed",
    ],
    correctIndex: 1,
    affectedIds: [104],
    explanation:
      "INSERT INTO ... VALUES (...) appends a brand-new record (student_id 104) to the students table.",
  },
  {
    id: "p5",
    sql: "SELECT * FROM students\nWHERE branch = 'IT';",
    question: "Does this SELECT query modify the stored students table?",
    options: [
      "Yes, it deletes CS students from disk",
      "No—it only reads and displays matching IT rows (101 and 103)",
      "Yes, it renames branch to IT for everyone",
      "It drops the city column permanently",
    ],
    correctIndex: 1,
    affectedIds: [101, 103],
    explanation:
      "SELECT is a Read operation: it retrieves matching rows (101 Rahul and 103 Aman) without modifying the underlying table.",
  },
];

export function CrudSimulatorVisualizer() {
  const [students, setStudents] = useState<StudentRecord[]>(INITIAL_STUDENTS);
  const [tab, setTab] = useState<CrudTab>("create");

  // Audit log for last action (before -> after)
  const [lastAction, setLastAction] = useState<{
    sql: string;
    summary: string;
    before: StudentRecord[];
    after: StudentRecord[];
    highlightIds: number[];
    tone: "green" | "amber" | "red";
  } | null>(null);

  // CREATE form
  const [newId, setNewId] = useState("104");
  const [newName, setNewName] = useState("Sneha");
  const [newBranch, setNewBranch] = useState("EXTC");
  const [newCity, setNewCity] = useState("Thane");
  const [createError, setCreateError] = useState<string | null>(null);

  // READ controls
  const [readMode, setReadMode] = useState<"all" | "branch" | "id">("all");
  const [readBranch, setReadBranch] = useState("IT");
  const [readId, setReadId] = useState("101");

  // UPDATE controls
  const [updateTargetId, setUpdateTargetId] = useState<number>(101);
  const [updateBranch, setUpdateBranch] = useState("CS");
  const [updateCity, setUpdateCity] = useState("Mumbai");

  // DELETE controls
  const [deleteTargetId, setDeleteTargetId] = useState<number>(101);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  // WHERE danger visualizer
  const [dangerKind, setDangerKind] = useState<"update" | "delete">("update");
  const [dangerWithWhere, setDangerWithWhere] = useState<boolean>(true);

  // Predict challenge state
  const [predictAnswers, setPredictAnswers] = useState<Record<string, number>>({});

  const handleResetAll = () => {
    setStudents(INITIAL_STUDENTS);
    setLastAction(null);
    setCreateError(null);
    setNewId("104");
    setNewName("Sneha");
    setNewBranch("EXTC");
    setNewCity("Thane");
    setReadMode("all");
    setUpdateTargetId(101);
    setUpdateBranch("CS");
    setUpdateCity("Mumbai");
    setDeleteTargetId(101);
    setConfirmDeleteId(null);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedId = Number(newId.trim());
    if (!Number.isInteger(parsedId) || parsedId <= 0) {
      setCreateError("Please enter a positive whole number for Student ID (for example, 104).");
      return;
    }
    if (students.some((s) => s.student_id === parsedId)) {
      setCreateError(
        `Duplicate Student ID ${parsedId} rejected — student_id must uniquely identify each record.`,
      );
      return;
    }
    const cleanName = newName.trim();
    const cleanBranch = newBranch.trim().toUpperCase();
    const cleanCity = newCity.trim();
    if (!cleanName || !cleanBranch || !cleanCity) {
      setCreateError("Name, Branch, and City are all required.");
      return;
    }

    setCreateError(null);
    const created: StudentRecord = {
      student_id: parsedId,
      student_name: cleanName,
      branch: cleanBranch,
      city: cleanCity,
    };
    const nextRows = [...students, created];
    setStudents(nextRows);
    setLastAction({
      sql: `INSERT INTO students (student_id, student_name, branch, city)\nVALUES (${parsedId}, '${sanitizeSqlLiteral(cleanName)}', '${sanitizeSqlLiteral(cleanBranch)}', '${sanitizeSqlLiteral(cleanCity)}');`,
      summary: `Inserted 1 new student row (${parsedId}, ${cleanName}, ${cleanBranch}, ${cleanCity}).`,
      before: students,
      after: nextRows,
      highlightIds: [parsedId],
      tone: "green",
    });
    setNewId(String(parsedId + 1));
  };

  const readPreview = useMemo(() => {
    if (readMode === "all") {
      return {
        sql: "SELECT *\nFROM students;",
        rows: students,
        explanation: `Returned all ${students.length} records because no WHERE filter was specified.`,
      };
    }
    if (readMode === "branch") {
      const target = readBranch.trim().toUpperCase();
      const matched = students.filter((s) => s.branch.toUpperCase() === target);
      return {
        sql: `SELECT *\nFROM students\nWHERE branch = '${sanitizeSqlLiteral(target)}';`,
        rows: matched,
        explanation: `Filtered rows using WHERE branch = '${target}' — ${matched.length} record(s) matched.`,
      };
    }
    const parsedSearchId = Number(readId.trim());
    const validNum = Number.isInteger(parsedSearchId) && parsedSearchId > 0;
    const matched = validNum ? students.filter((s) => s.student_id === parsedSearchId) : [];
    return {
      sql: `SELECT *\nFROM students\nWHERE student_id = ${validNum ? parsedSearchId : 0};`,
      rows: matched,
      explanation: validNum
        ? `Searched by student_id = ${parsedSearchId} — ${matched.length} record(s) found.`
        : "Enter a positive numeric Student ID to search.",
    };
  }, [readBranch, readId, readMode, students]);

  const selectedUpdateStudent =
    students.find((s) => s.student_id === updateTargetId) ?? students[0] ?? null;

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUpdateStudent) return;
    const cleanBranch = updateBranch.trim().toUpperCase();
    const cleanCity = updateCity.trim();
    if (!cleanBranch || !cleanCity) return;

    const nextRows = students.map((s) =>
      s.student_id === selectedUpdateStudent.student_id
        ? { ...s, branch: cleanBranch, city: cleanCity }
        : s,
    );
    setStudents(nextRows);
    setLastAction({
      sql: `UPDATE students\nSET branch = '${sanitizeSqlLiteral(cleanBranch)}', city = '${sanitizeSqlLiteral(cleanCity)}'\nWHERE student_id = ${selectedUpdateStudent.student_id};`,
      summary: `Updated student ${selectedUpdateStudent.student_id} (${selectedUpdateStudent.student_name}) from ${selectedUpdateStudent.branch}/${selectedUpdateStudent.city} to ${cleanBranch}/${cleanCity}.`,
      before: students,
      after: nextRows,
      highlightIds: [selectedUpdateStudent.student_id],
      tone: "amber",
    });
  };

  const selectedDeleteStudent =
    students.find((s) => s.student_id === deleteTargetId) ?? students[0] ?? null;

  const handleConfirmDelete = () => {
    if (!selectedDeleteStudent || confirmDeleteId !== selectedDeleteStudent.student_id) return;
    const nextRows = students.filter((s) => s.student_id !== selectedDeleteStudent.student_id);
    setStudents(nextRows);
    setConfirmDeleteId(null);
    setLastAction({
      sql: `DELETE FROM students\nWHERE student_id = ${selectedDeleteStudent.student_id};`,
      summary: `Removed student ${selectedDeleteStudent.student_id} (${selectedDeleteStudent.student_name}). Table now has ${nextRows.length} row(s).`,
      before: students,
      after: nextRows,
      highlightIds: [selectedDeleteStudent.student_id],
      tone: "red",
    });
  };

  return (
    <div className="my-6 space-y-6">
      {/* 1. Main Interactive CRUD Simulator */}
      <section
        aria-label="Interactive SQL CRUD Simulator"
        className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-warm pb-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-orange-tint text-brand-orange">
              <Database className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-ink">Interactive Student CRUD Simulator</h3>
              <p className="text-xs text-ink-muted">
                Controlled client-side SQL simulation · React state only (not executed against a
                live database)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-3 py-1.5 text-xs font-bold text-ink hover:border-brand-orange/45"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Dataset</span>
          </button>
        </div>

        {/* Operation Tabs */}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap" role="tablist" aria-label="CRUD operations">
          {(
            [
              { id: "create", label: "CREATE (INSERT)", icon: Plus },
              { id: "read", label: "READ (SELECT)", icon: Search },
              { id: "update", label: "UPDATE", icon: Pencil },
              { id: "delete", label: "DELETE", icon: Trash2 },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setTab(item.id);
                  setConfirmDeleteId(null);
                }}
                className={cn(
                  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors",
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

        {/* Live Current Table */}
        <div className="mt-4">
          <StudentMiniTable
            title={`Current \`students\` Table (${students.length} rows)`}
            rows={students}
          />
        </div>

        {/* CREATE Panel */}
        {tab === "create" && (
          <form onSubmit={handleCreate} className="mt-4 space-y-3 rounded-xl border border-border-warm bg-canvas p-4">
            <p className="text-xs font-bold text-ink uppercase">Add a New Student Record</p>
            <div className="grid gap-3 sm:grid-cols-4">
              <div>
                <label htmlFor="crud-id" className="block text-[11px] font-bold text-ink-muted uppercase">
                  Student ID
                </label>
                <input
                  id="crud-id"
                  type="number"
                  value={newId}
                  onChange={(e) => setNewId(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-border-warm bg-surface px-3 font-mono text-xs text-ink"
                />
              </div>
              <div>
                <label htmlFor="crud-name" className="block text-[11px] font-bold text-ink-muted uppercase">
                  Name
                </label>
                <input
                  id="crud-name"
                  type="text"
                  maxLength={30}
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-border-warm bg-surface px-3 text-xs text-ink"
                />
              </div>
              <div>
                <label htmlFor="crud-branch" className="block text-[11px] font-bold text-ink-muted uppercase">
                  Branch
                </label>
                <input
                  id="crud-branch"
                  type="text"
                  maxLength={10}
                  value={newBranch}
                  onChange={(e) => setNewBranch(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-border-warm bg-surface px-3 font-mono text-xs text-ink"
                />
              </div>
              <div>
                <label htmlFor="crud-city" className="block text-[11px] font-bold text-ink-muted uppercase">
                  City
                </label>
                <input
                  id="crud-city"
                  type="text"
                  maxLength={25}
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-border-warm bg-surface px-3 text-xs text-ink"
                />
              </div>
            </div>

            {createError && (
              <p role="alert" className="rounded-xl border border-accent-red/35 bg-accent-red-soft p-2.5 text-xs font-semibold text-accent-red">
                {createError}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-brand-orange px-4 py-2 text-xs font-bold text-white hover:bg-brand-orange-hover"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Student</span>
            </button>
          </form>
        )}

        {/* READ Panel */}
        {tab === "read" && (
          <div className="mt-4 space-y-3 rounded-xl border border-border-warm bg-canvas p-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-pressed={readMode === "all"}
                onClick={() => setReadMode("all")}
                className={cn(
                  "min-h-10 rounded-xl border px-3 py-1.5 text-xs font-bold",
                  readMode === "all"
                    ? "border-accent-blue bg-accent-blue text-white"
                    : "border-border-warm bg-surface text-ink",
                )}
              >
                View All
              </button>
              <button
                type="button"
                aria-pressed={readMode === "branch"}
                onClick={() => setReadMode("branch")}
                className={cn(
                  "min-h-10 rounded-xl border px-3 py-1.5 text-xs font-bold",
                  readMode === "branch"
                    ? "border-accent-blue bg-accent-blue text-white"
                    : "border-border-warm bg-surface text-ink",
                )}
              >
                Filter by Branch
              </button>
              <button
                type="button"
                aria-pressed={readMode === "id"}
                onClick={() => setReadMode("id")}
                className={cn(
                  "min-h-10 rounded-xl border px-3 py-1.5 text-xs font-bold",
                  readMode === "id"
                    ? "border-accent-blue bg-accent-blue text-white"
                    : "border-border-warm bg-surface text-ink",
                )}
              >
                Search by Student ID
              </button>

              {readMode === "branch" && (
                <select
                  aria-label="Choose branch filter"
                  value={readBranch}
                  onChange={(e) => setReadBranch(e.target.value)}
                  className="h-10 rounded-xl border border-border-warm bg-surface px-3 font-mono text-xs text-ink"
                >
                  {Array.from(new Set(students.map((s) => s.branch))).map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              )}

              {readMode === "id" && (
                <input
                  type="number"
                  aria-label="Search student ID"
                  value={readId}
                  onChange={(e) => setReadId(e.target.value)}
                  className="h-10 w-28 rounded-xl border border-border-warm bg-surface px-3 font-mono text-xs text-ink"
                />
              )}
            </div>

            <pre className="overflow-x-auto rounded-xl bg-[#1E1D1B] p-3 font-mono text-xs text-[#F5F2ED]">
              <code>{readPreview.sql}</code>
            </pre>
            <p className="text-xs text-ink">{readPreview.explanation}</p>
            <StudentMiniTable
              title={`SELECT Query Output (${readPreview.rows.length} rows)`}
              rows={readPreview.rows}
              highlightIds={readPreview.rows.map((r) => r.student_id)}
              tone="green"
            />
          </div>
        )}

        {/* UPDATE Panel */}
        {tab === "update" && (
          <form onSubmit={handleUpdate} className="mt-4 space-y-3 rounded-xl border border-border-warm bg-canvas p-4">
            {students.length === 0 ? (
              <p className="text-xs text-ink-muted">No rows left to update. Click Reset Dataset above.</p>
            ) : (
              <>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label htmlFor="upd-student" className="block text-[11px] font-bold text-ink-muted uppercase">
                      Target Student
                    </label>
                    <select
                      id="upd-student"
                      value={selectedUpdateStudent?.student_id ?? ""}
                      onChange={(e) => {
                        const id = Number(e.target.value);
                        setUpdateTargetId(id);
                        const match = students.find((s) => s.student_id === id);
                        if (match) {
                          setUpdateBranch(match.branch);
                          setUpdateCity(match.city);
                        }
                      }}
                      className="mt-1 h-10 w-full rounded-xl border border-border-warm bg-surface px-3 text-xs font-semibold text-ink"
                    >
                      {students.map((s) => (
                        <option key={s.student_id} value={s.student_id}>
                          {s.student_id} — {s.student_name} ({s.branch}, {s.city})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="upd-branch" className="block text-[11px] font-bold text-ink-muted uppercase">
                      New Branch
                    </label>
                    <input
                      id="upd-branch"
                      type="text"
                      maxLength={10}
                      value={updateBranch}
                      onChange={(e) => setUpdateBranch(e.target.value)}
                      className="mt-1 h-10 w-full rounded-xl border border-border-warm bg-surface px-3 font-mono text-xs text-ink"
                    />
                  </div>
                  <div>
                    <label htmlFor="upd-city" className="block text-[11px] font-bold text-ink-muted uppercase">
                      New City
                    </label>
                    <input
                      id="upd-city"
                      type="text"
                      maxLength={25}
                      value={updateCity}
                      onChange={(e) => setUpdateCity(e.target.value)}
                      className="mt-1 h-10 w-full rounded-xl border border-border-warm bg-surface px-3 text-xs text-ink"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-brand-orange px-4 py-2 text-xs font-bold text-white hover:bg-brand-orange-hover"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  <span>Apply Update</span>
                </button>
              </>
            )}
          </form>
        )}

        {/* DELETE Panel */}
        {tab === "delete" && (
          <div className="mt-4 space-y-3 rounded-xl border border-border-warm bg-canvas p-4">
            {students.length === 0 ? (
              <p className="text-xs text-ink-muted">Table is empty. Click Reset Dataset above.</p>
            ) : (
              <>
                <div>
                  <label htmlFor="del-student" className="block text-[11px] font-bold text-ink-muted uppercase">
                    Select Student to Remove
                  </label>
                  <select
                    id="del-student"
                    value={selectedDeleteStudent?.student_id ?? ""}
                    onChange={(e) => {
                      setDeleteTargetId(Number(e.target.value));
                      setConfirmDeleteId(null);
                    }}
                    className="mt-1 h-10 w-full max-w-md rounded-xl border border-border-warm bg-surface px-3 text-xs font-semibold text-ink"
                  >
                    {students.map((s) => (
                      <option key={s.student_id} value={s.student_id}>
                        {s.student_id} — {s.student_name} ({s.branch}, {s.city})
                      </option>
                    ))}
                  </select>
                </div>

                {selectedDeleteStudent && (
                  <div className="rounded-xl border border-accent-red/30 bg-accent-red-soft/55 p-3 text-xs text-ink">
                    <p className="font-bold text-accent-red">Preview Record to Delete:</p>
                    <p className="mt-1 font-mono">
                      student_id={selectedDeleteStudent.student_id}, name=
                      {selectedDeleteStudent.student_name}, branch={selectedDeleteStudent.branch},
                      city={selectedDeleteStudent.city}
                    </p>
                  </div>
                )}

                {selectedDeleteStudent && confirmDeleteId !== selectedDeleteStudent.student_id ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(selectedDeleteStudent.student_id)}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-accent-red/40 bg-accent-red-soft px-4 py-2 text-xs font-bold text-accent-red hover:bg-accent-red hover:text-white"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>Delete Student</span>
                  </button>
                ) : selectedDeleteStudent ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleConfirmDelete}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-accent-red px-4 py-2 text-xs font-bold text-white"
                    >
                      <span>Confirm Delete (Row {selectedDeleteStudent.student_id})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="inline-flex min-h-11 items-center rounded-xl border border-border-warm bg-surface px-3.5 py-2 text-xs font-semibold text-ink"
                    >
                      Cancel
                    </button>
                  </div>
                ) : null}
              </>
            )}
          </div>
        )}

        {/* Before & After Comparison for Last Mutating Operation */}
        {lastAction && tab !== "read" && (
          <div className="mt-5 space-y-3 rounded-xl border border-border-warm bg-canvas/70 p-4">
            <p className="text-xs font-bold tracking-wider text-brand-orange uppercase">
              Generated SQL &amp; Before / After State
            </p>
            <pre className="overflow-x-auto rounded-xl bg-[#1E1D1B] p-3 font-mono text-xs text-[#F5F2ED]">
              <code>{lastAction.sql}</code>
            </pre>
            <p className="text-xs font-semibold text-ink">{lastAction.summary}</p>
            <div className="grid gap-3 lg:grid-cols-2">
              <StudentMiniTable
                title="Before"
                rows={lastAction.before}
                highlightIds={lastAction.highlightIds}
                tone={lastAction.tone}
              />
              <StudentMiniTable
                title="After"
                rows={lastAction.after}
                highlightIds={lastAction.highlightIds}
                tone={lastAction.tone}
              />
            </div>
          </div>
        )}
      </section>

      {/* 2. WHERE Clause Danger Visualizer */}
      <section
        aria-label="WHERE Clause Danger Visualizer"
        className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertOctagon className="h-4.5 w-4.5 text-accent-red" aria-hidden="true" />
            <div>
              <h3 className="text-base font-extrabold text-ink">
                Interactive Safety Lesson: The Danger of Forgetting WHERE
              </h3>
              <p className="text-xs text-ink-muted">
                Click each SQL statement to highlight which rows get modified or deleted.
              </p>
            </div>
          </div>

          <div className="flex gap-1.5" role="group" aria-label="Choose statement type">
            {(["update", "delete"] as const).map((kind) => (
              <button
                key={kind}
                type="button"
                aria-pressed={dangerKind === kind}
                onClick={() => setDangerKind(kind)}
                className={cn(
                  "min-h-10 rounded-xl border px-3 py-1.5 font-mono text-xs font-bold uppercase",
                  dangerKind === kind
                    ? "border-ink bg-ink text-white"
                    : "border-border-warm bg-canvas text-ink-muted hover:text-ink",
                )}
              >
                {kind}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            aria-pressed={dangerWithWhere}
            onClick={() => setDangerWithWhere(true)}
            className={cn(
              "rounded-xl border p-3.5 text-left transition-colors",
              dangerWithWhere
                ? "border-accent-green bg-accent-green-soft/60"
                : "border-border-warm bg-canvas hover:border-accent-green/50",
            )}
          >
            <p className="text-xs font-bold text-accent-green uppercase">Safe: With WHERE</p>
            <pre className="mt-2 overflow-x-auto rounded-lg bg-[#1E1D1B] p-2.5 font-mono text-xs text-[#F5F2ED]">
              <code>
                {dangerKind === "update"
                  ? "UPDATE students\nSET branch = 'CS'\nWHERE student_id = 101;"
                  : "DELETE FROM students\nWHERE student_id = 101;"}
              </code>
            </pre>
          </button>

          <button
            type="button"
            aria-pressed={!dangerWithWhere}
            onClick={() => setDangerWithWhere(false)}
            className={cn(
              "rounded-xl border p-3.5 text-left transition-colors",
              !dangerWithWhere
                ? "border-accent-red bg-accent-red-soft/65"
                : "border-border-warm bg-canvas hover:border-accent-red/50",
            )}
          >
            <p className="text-xs font-bold text-accent-red uppercase">Danger: Missing WHERE</p>
            <pre className="mt-2 overflow-x-auto rounded-lg bg-[#1E1D1B] p-2.5 font-mono text-xs text-[#F5F2ED]">
              <code>
                {dangerKind === "update"
                  ? "UPDATE students\nSET branch = 'CS';"
                  : "DELETE FROM students;"}
              </code>
            </pre>
          </button>
        </div>

        <div className="mt-4 space-y-2">
          <p
            className={cn(
              "rounded-xl border p-3 text-xs font-semibold",
              dangerWithWhere
                ? "border-accent-green/35 bg-accent-green-soft text-ink"
                : "border-accent-red/35 bg-accent-red-soft text-ink",
            )}
          >
            {dangerWithWhere
              ? "Only 1 row (student_id = 101, Rahul) matches WHERE and is affected."
              : `WARNING: Because no WHERE condition is provided, ALL ${INITIAL_STUDENTS.length} rows in the table are ${dangerKind === "update" ? "overwritten" : "targeted for deletion"}!`}
          </p>
          <StudentMiniTable
            title="Affected Rows Highlight"
            rows={INITIAL_STUDENTS}
            highlightIds={dangerWithWhere ? [101] : INITIAL_STUDENTS.map((r) => r.student_id)}
            tone={dangerWithWhere ? "green" : "red"}
          />
        </div>
      </section>

      {/* 3. Predict the Result (5 Challenges) */}
      <section
        aria-label="Predict the CRUD Result"
        className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-warm pb-3">
          <div>
            <h3 className="text-base font-extrabold text-ink">
              Interactive Challenge: Predict the Result
            </h3>
            <p className="text-xs text-ink-muted">
              Predict what happens before running each query on the initial 3-row student table.
            </p>
          </div>
          {Object.keys(predictAnswers).length > 0 && (
            <button
              type="button"
              onClick={() => setPredictAnswers({})}
              className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-border-warm bg-canvas px-3 py-1.5 text-xs font-semibold text-ink hover:border-brand-orange/45"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Predictions</span>
            </button>
          )}
        </div>

        <div className="mt-4 space-y-4">
          {PREDICT_CHALLENGES.map((item, idx) => {
            const chosen = predictAnswers[item.id];
            const answered = chosen !== undefined;
            const isRight = chosen === item.correctIndex;
            return (
              <div key={item.id} className="rounded-xl border border-border-warm bg-canvas/70 p-4">
                <p className="text-xs font-bold text-brand-orange uppercase">
                  Challenge {idx + 1}
                </p>
                <pre className="mt-1.5 overflow-x-auto rounded-xl bg-[#1E1D1B] p-3 font-mono text-xs text-[#F5F2ED]">
                  <code>{item.sql}</code>
                </pre>
                <p className="mt-2.5 text-sm font-bold text-ink">{item.question}</p>

                <div className="mt-2.5 space-y-1.5" role="radiogroup" aria-label={item.question}>
                  {item.options.map((opt, optIdx) => {
                    const selected = chosen === optIdx;
                    const rightOpt = answered && optIdx === item.correctIndex;
                    const wrongOpt = answered && selected && optIdx !== item.correctIndex;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() =>
                          setPredictAnswers((prev) => ({ ...prev, [item.id]: optIdx }))
                        }
                        className={cn(
                          "flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-left text-xs font-medium transition-colors sm:text-sm",
                          rightOpt
                            ? "border-accent-green bg-accent-green-soft font-semibold text-ink"
                            : wrongOpt
                              ? "border-accent-red bg-accent-red-soft text-ink"
                              : "border-border-warm bg-surface text-ink hover:border-brand-orange/45",
                        )}
                      >
                        <span>{opt}</span>
                        {rightOpt && (
                          <CheckCircle2
                            className="h-4 w-4 shrink-0 text-accent-green"
                            aria-hidden="true"
                          />
                        )}
                        {wrongOpt && (
                          <XCircle
                            className="h-4 w-4 shrink-0 text-accent-red"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                {answered && (
                  <div className="mt-2.5 space-y-2">
                    <p
                      role="status"
                      className={cn(
                        "rounded-lg border p-2.5 text-xs leading-relaxed",
                        isRight
                          ? "border-accent-green/35 bg-accent-green-soft text-ink"
                          : "border-accent-red/35 bg-accent-red-soft text-ink",
                      )}
                    >
                      <strong>{isRight ? "Correct! " : "Not quite: "}</strong>
                      {item.explanation}
                    </p>
                    <StudentMiniTable
                      title="Affected / Matched Rows Preview"
                      rows={INITIAL_STUDENTS}
                      highlightIds={item.affectedIds}
                      tone={item.id === "p3" ? "red" : "green"}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
