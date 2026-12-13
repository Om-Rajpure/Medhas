"use client";

import { useState } from "react";
import { CheckCircle2, Eye, EyeOff, RotateCcw, SearchCheck, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface DetectiveItem {
  id: string;
  sample: string;
  expectedForm: "structured" | "semi-structured" | "unstructured" | "raw-value";
  hasContext: boolean;
  explanation: string;
}

const DETECTIVE_ITEMS: DetectiveItem[] = [
  {
    id: "d1",
    sample: "Rahul",
    expectedForm: "raw-value",
    hasContext: false,
    explanation:
      "'Rahul' alone is a raw data value without labels—we don't know if Rahul is a student, employee, or customer.",
  },
  {
    id: "d2",
    sample: "21",
    expectedForm: "raw-value",
    hasContext: false,
    explanation:
      "Without a column header, 21 could be an age, roll number, marks, or cricket jersey number.",
  },
  {
    id: "d3",
    sample: "Mumbai",
    expectedForm: "raw-value",
    hasContext: false,
    explanation:
      "'Mumbai' by itself is a raw value—it needs context such as home_city or exam_centre.",
  },
  {
    id: "d4",
    sample: "₹500",
    expectedForm: "raw-value",
    hasContext: false,
    explanation:
      "₹500 gives currency units, yet without context (UPI refund, canteen bill, or library fine) it remains raw data.",
  },
  {
    id: "d5",
    sample: "A student passport photograph (.jpg)",
    expectedForm: "unstructured",
    hasContext: true,
    explanation:
      "An image has no predefined relational row-and-column structure, so it is classified as unstructured data.",
  },
  {
    id: "d6",
    sample: 'JSON: {"name": "Rahul", "branch": "IT", "age": 21}',
    expectedForm: "semi-structured",
    hasContext: true,
    explanation:
      "JSON uses key-value pairs and tags to provide structure without requiring a rigid relational table, making it semi-structured data.",
  },
  {
    id: "d7",
    sample: "Excel-style student table with Name, Age, Branch, City, Marks columns",
    expectedForm: "structured",
    hasContext: true,
    explanation:
      "A table with labeled columns and rows follows a predefined tabular schema—this is structured data.",
  },
];

export function UnderstandingDataVisualizer() {
  // Part A: Build meaning from data
  const [name, setName] = useState("Rahul");
  const [age, setAge] = useState("21");
  const [branch, setBranch] = useState("IT");
  const [city, setCity] = useState("Mumbai");
  const [marks, setMarks] = useState("87");
  const [showContext, setShowContext] = useState(false);

  // Part B: Data Detective
  const [answers, setAnswers] = useState<Record<string, DetectiveItem["expectedForm"]>>({});

  const resetBuilder = () => {
    setName("Rahul");
    setAge("21");
    setBranch("IT");
    setCity("Mumbai");
    setMarks("87");
    setShowContext(false);
  };

  const answeredCount = Object.keys(answers).length;
  const correctCount = DETECTIVE_ITEMS.filter(
    (item) => answers[item.id] === item.expectedForm,
  ).length;

  return (
    <div className="my-6 space-y-6">
      {/* 1. Student Data Context Builder */}
      <section
        aria-label="Build meaning from data"
        className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-ink">
              Interactive Builder: Turning Raw Values Into Meaningful Information
            </h3>
            <p className="text-xs text-ink-muted">
              Edit the values below, view them without labels, then reveal context.
            </p>
          </div>
          <button
            type="button"
            onClick={resetBuilder}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
          {[
            { label: "Name", value: name, setter: setName, id: "ud-name" },
            { label: "Age", value: age, setter: setAge, id: "ud-age" },
            { label: "Branch", value: branch, setter: setBranch, id: "ud-branch" },
            { label: "City", value: city, setter: setCity, id: "ud-city" },
            { label: "Marks", value: marks, setter: setMarks, id: "ud-marks" },
          ].map((field) => (
            <div key={field.id}>
              <label
                htmlFor={field.id}
                className="block text-[11px] font-bold tracking-wider text-ink-muted uppercase"
              >
                {field.label}
              </label>
              <input
                id={field.id}
                type="text"
                maxLength={24}
                value={field.value}
                onChange={(e) => field.setter(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-border-warm bg-canvas px-3 text-xs font-semibold text-ink focus:border-brand-orange focus:bg-surface focus:outline-none"
              />
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setShowContext((v) => !v)}
            aria-pressed={showContext}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-orange px-4 py-2 text-xs font-bold text-white hover:bg-brand-orange-hover"
          >
            {showContext ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{showContext ? "Hide Labels (Show Raw Data)" : "Reveal Labels & Context"}</span>
          </button>
        </div>

        {!showContext ? (
          <div className="mt-4 rounded-xl border border-border-warm bg-canvas p-4">
            <p className="text-xs font-bold text-ink-muted uppercase">
              Raw Unlabelled Values (Hard to Interpret)
            </p>
            <div className="mt-2 flex flex-wrap gap-2 font-mono text-sm">
              {[name, age, branch, city, marks].map((val, idx) => (
                <span
                  key={idx}
                  className="rounded-lg border border-border-warm bg-surface px-3 py-1.5 font-semibold text-ink"
                >
                  {val || "—"}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-3 rounded-xl border border-accent-green/30 bg-accent-green-soft/45 p-4">
            <p className="text-xs font-bold text-accent-green uppercase">
              Structured Table + Context (Information)
            </p>
            <div className="overflow-x-auto rounded-lg border border-border-warm bg-surface">
              <table className="w-full min-w-[360px] text-left font-mono text-xs">
                <thead>
                  <tr className="border-b border-border-warm bg-canvas text-ink-muted">
                    <th className="px-3 py-2">Name</th>
                    <th className="px-3 py-2">Age</th>
                    <th className="px-3 py-2">Branch</th>
                    <th className="px-3 py-2">City</th>
                    <th className="px-3 py-2">Marks</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="px-3 py-2 font-bold text-ink">{name || "—"}</td>
                    <td className="px-3 py-2 text-ink">{age || "—"}</td>
                    <td className="px-3 py-2 text-ink">{branch || "—"}</td>
                    <td className="px-3 py-2 text-ink">{city || "—"}</td>
                    <td className="px-3 py-2 font-bold text-brand-orange">{marks || "—"}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-ink">
              <strong>Meaningful summary:</strong> {name || "This student"} (age {age || "?"},
              branch {branch || "?"}, city {city || "?"}) scored {marks || "?"} marks.
            </p>
          </div>
        )}
      </section>

      {/* 2. Data Detective Activity */}
      <section
        aria-label="Data Detective Activity"
        className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-warm pb-3">
          <div className="flex items-center gap-2">
            <SearchCheck className="h-4.5 w-4.5 text-brand-orange" aria-hidden="true" />
            <div>
              <h3 className="text-base font-extrabold text-ink">Activity: Data Detective</h3>
              <p className="text-xs text-ink-muted">
                Classify each item by whether it is a raw standalone value, structured,
                semi-structured, or unstructured data.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-lg border border-border-warm bg-canvas px-2.5 py-1 font-mono text-xs font-bold text-ink">
              {answeredCount === 0
                ? `${DETECTIVE_ITEMS.length} items`
                : `Score: ${correctCount}/${answeredCount}`}
            </span>
            {answeredCount > 0 && (
              <button
                type="button"
                onClick={() => setAnswers({})}
                className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-border-warm bg-canvas px-3 py-1.5 text-xs font-semibold text-ink hover:border-brand-orange/45"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {DETECTIVE_ITEMS.map((item, idx) => {
            const chosen = answers[item.id];
            const isRight = chosen === item.expectedForm;
            return (
              <div key={item.id} className="rounded-xl border border-border-warm bg-canvas/70 p-3.5">
                <p className="text-sm font-bold text-ink">
                  <span className="mr-1.5 font-mono text-brand-orange">{idx + 1}.</span>
                  {item.sample}
                </p>

                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {(
                    [
                      { key: "raw-value", label: "Raw Value (No Context)" },
                      { key: "structured", label: "Structured" },
                      { key: "semi-structured", label: "Semi-Structured" },
                      { key: "unstructured", label: "Unstructured" },
                    ] as const
                  ).map((opt) => {
                    const selected = chosen === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setAnswers((prev) => ({ ...prev, [item.id]: opt.key }))}
                        className={cn(
                          "min-h-10 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors",
                          selected
                            ? opt.key === item.expectedForm
                              ? "border-accent-green bg-accent-green text-white"
                              : "border-accent-red bg-accent-red text-white"
                            : "border-border-warm bg-surface text-ink hover:border-brand-orange/45",
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {chosen && (
                  <div
                    role="status"
                    className={cn(
                      "mt-2.5 flex items-start gap-2 rounded-lg border p-2.5 text-xs leading-relaxed",
                      isRight
                        ? "border-accent-green/35 bg-accent-green-soft text-ink"
                        : "border-accent-red/35 bg-accent-red-soft text-ink",
                    )}
                  >
                    {isRight ? (
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-accent-green"
                        aria-hidden="true"
                      />
                    ) : (
                      <XCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-accent-red"
                        aria-hidden="true"
                      />
                    )}
                    <span>{item.explanation}</span>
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
