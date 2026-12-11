"use client";

import { useState } from "react";
import { Bike, CheckCircle2, EyeOff, GraduationCap, RotateCcw, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type EntityKey = "student" | "bike";

interface AttributeSpec {
  key: string;
  label: string;
  instances: [string, string];
}

const ENTITIES: Record<
  EntityKey,
  {
    entityName: string;
    instanceLabels: [string, string];
    attributes: AttributeSpec[];
  }
> = {
  student: {
    entityName: "Student",
    instanceLabels: ["Instance 1: Rahul (101)", "Instance 2: Priya (102)"],
    attributes: [
      { key: "student_id", label: "Student ID", instances: ["101", "102"] },
      { key: "name", label: "Name", instances: ["Rahul", "Priya"] },
      { key: "age", label: "Age", instances: ["21", "20"] },
      { key: "branch", label: "Branch", instances: ["IT", "CS"] },
      { key: "city", label: "City", instances: ["Mumbai", "Pune"] },
      { key: "marks", label: "Marks", instances: ["87", "92"] },
    ],
  },
  bike: {
    entityName: "Bike",
    instanceLabels: ["Instance 1: Yamaha RX100", "Instance 2: Classic 350"],
    attributes: [
      { key: "reg", label: "Registration Number", instances: ["MH-01-AB-1995", "MH-12-XY-2024"] },
      { key: "model", label: "Model", instances: ["Yamaha RX100", "Royal Enfield Classic 350"] },
      { key: "colour", label: "Colour", instances: ["Black", "Stealth Grey"] },
      { key: "cc", label: "Engine Capacity", instances: ["98 cc", "349 cc"] },
      { key: "price", label: "Price", instances: ["₹25,000", "₹1,95,000"] },
    ],
  },
};

interface IdentifyChallengeItem {
  id: string;
  cardText: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const IDENTIFY_CHALLENGES: IdentifyChallengeItem[] = [
  {
    id: "id-1",
    cardText: "Bike | Yamaha RX100 | Colour: Black | Price: ₹25,000",
    question: "In this record, what are `Bike`, `Yamaha RX100`, `Colour`, and `Black` respectively?",
    options: [
      "Entity Type = Bike, Instance = Yamaha RX100, Attribute = Colour, Value = Black",
      "Entity Type = Colour, Instance = Black, Attribute = Bike, Value = ₹25,000",
      "Entity Type = ₹25,000, Instance = Bike, Attribute = Yamaha RX100, Value = Colour",
      "All four items are attributes",
    ],
    correctIndex: 0,
    explanation:
      "Bike is the entity type (category of object), Yamaha RX100 identifies the specific instance, Colour is a property (attribute), and Black is the attribute value.",
  },
  {
    id: "id-2",
    cardText: "Student | Student ID: 102 | Name: Priya | Branch: CS",
    question: "Which item represents an entity instance?",
    options: [
      "Branch (property name)",
      "Priya (Student ID 102)",
      "The word 'Attribute'",
      "Data type text",
    ],
    correctIndex: 1,
    explanation:
      "Student is the entity type, while Priya (Student ID 102) is one concrete occurrence (entity instance) of Student.",
  },
  {
    id: "id-3",
    cardText: "Product | Product ID: 501 | Name: Wireless Mouse | Price: ₹799",
    question: "In this e-commerce product record, what is `Price` vs `₹799`?",
    options: [
      "Price is the Entity; ₹799 is the Entity Type",
      "Price is the Attribute; ₹799 is the Attribute Value (Data)",
      "Both Price and ₹799 are entity instances",
      "₹799 is the attribute and Price is the database",
    ],
    correctIndex: 1,
    explanation:
      "Price names the characteristic describing Product (Attribute), while ₹799 is the actual stored value (Attribute Value / Data).",
  },
  {
    id: "id-4",
    cardText: "Train Ticket | PNR: 4521890312 | Train: Deccan Queen | Coach: C4",
    question: "What is the Entity Type in this railway reservation snippet?",
    options: ["C4", "Deccan Queen", "Train Ticket", "4521890312"],
    correctIndex: 2,
    explanation:
      "Train Ticket is the distinguishable real-world object/event we store details about; PNR, Train, and Coach are its attributes.",
  },
  {
    id: "id-5",
    cardText: "UPI Payment | Txn ID: TXN998 | Amount: ₹450 | Status: SUCCESS",
    question: "Which item is an attribute value?",
    options: ["UPI Payment", "Amount", "Status", "₹450"],
    correctIndex: 3,
    explanation:
      "₹450 is the actual stored value for the Amount attribute on transaction TXN998.",
  },
];

export function EntityAttributeVisualizer() {
  const [entityKey, setEntityKey] = useState<EntityKey>("student");
  const [instanceIdx, setInstanceIdx] = useState<0 | 1>(0);
  const [selectedAttrKey, setSelectedAttrKey] = useState<string>("name");
  const [hideValuesMode, setHideValuesMode] = useState(false);
  const [guessedAttrKey, setGuessedAttrKey] = useState<string | null>(null);
  const [challengeAnswers, setChallengeAnswers] = useState<Record<string, number>>({});

  const entity = ENTITIES[entityKey];
  const activeAttr =
    entity.attributes.find((a) => a.key === selectedAttrKey) ?? entity.attributes[0]!;
  const activeValue = activeAttr.instances[instanceIdx];

  const handleEntitySwitch = (next: EntityKey) => {
    setEntityKey(next);
    setSelectedAttrKey(ENTITIES[next].attributes[0]!.key);
    setGuessedAttrKey(null);
  };

  return (
    <div className="my-6 space-y-6">
      {/* 1. Interactive Entity Builder */}
      <section
        aria-label="Interactive Entity Builder"
        className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-ink">
              Interactive Entity Builder: Student &amp; Bike
            </h3>
            <p className="text-xs text-ink-muted">
              Select an entity, switch instances, and click attributes to separate Entity,
              Attribute, and Value.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEntityKey("student");
              setInstanceIdx(0);
              setSelectedAttrKey("name");
              setHideValuesMode(false);
              setGuessedAttrKey(null);
            }}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        {/* Entity & Instance Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Choose entity type">
            <button
              type="button"
              aria-pressed={entityKey === "student"}
              onClick={() => handleEntitySwitch("student")}
              className={cn(
                "inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors",
                entityKey === "student"
                  ? "border-brand-orange bg-brand-orange text-white"
                  : "border-border-warm bg-canvas text-ink hover:border-brand-orange/45",
              )}
            >
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              <span>Student Entity</span>
            </button>
            <button
              type="button"
              aria-pressed={entityKey === "bike"}
              onClick={() => handleEntitySwitch("bike")}
              className={cn(
                "inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors",
                entityKey === "bike"
                  ? "border-brand-orange bg-brand-orange text-white"
                  : "border-border-warm bg-canvas text-ink hover:border-brand-orange/45",
              )}
            >
              <Bike className="h-4 w-4" aria-hidden="true" />
              <span>Bike Entity</span>
            </button>
          </div>

          <button
            type="button"
            aria-pressed={hideValuesMode}
            onClick={() => {
              setHideValuesMode((v) => !v);
              setGuessedAttrKey(null);
            }}
            className={cn(
              "inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors",
              hideValuesMode
                ? "border-accent-blue bg-accent-blue text-white"
                : "border-border-warm bg-canvas text-ink hover:border-accent-blue/45",
            )}
          >
            <EyeOff className="h-4 w-4" aria-hidden="true" />
            <span>{hideValuesMode ? "Show Values" : "Quiz Mode: Hide Values"}</span>
          </button>
        </div>

        {/* Instance Switcher */}
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Choose entity instance">
          {([0, 1] as const).map((idx) => (
            <button
              key={idx}
              type="button"
              aria-pressed={instanceIdx === idx}
              onClick={() => {
                setInstanceIdx(idx);
                setGuessedAttrKey(null);
              }}
              className={cn(
                "min-h-10 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors",
                instanceIdx === idx
                  ? "border-ink bg-ink text-white"
                  : "border-border-warm bg-canvas text-ink-muted hover:text-ink",
              )}
            >
              {entity.instanceLabels[idx]}
            </button>
          ))}
        </div>

        {hideValuesMode && (
          <div className="mt-4 rounded-xl border border-accent-blue/30 bg-accent-blue-soft/60 p-3.5 text-xs sm:text-sm">
            <p className="font-bold text-accent-blue">
              Identify the Attribute for this hidden value:
            </p>
            <p className="mt-1 font-mono text-sm font-extrabold text-ink">
              Value: &ldquo;{activeValue}&rdquo;
            </p>
            <p className="mt-0.5 text-ink-muted">
              Click the matching attribute card below to check your understanding.
            </p>
          </div>
        )}

        {/* Attribute Grid */}
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {entity.attributes.map((attr) => {
            const val = attr.instances[instanceIdx];
            const selected = attr.key === activeAttr.key && !hideValuesMode;
            const isGuessed = hideValuesMode && guessedAttrKey === attr.key;
            const isCorrectGuess = isGuessed && attr.key === activeAttr.key;

            return (
              <button
                key={attr.key}
                type="button"
                onClick={() => {
                  if (hideValuesMode) {
                    setGuessedAttrKey(attr.key);
                  } else {
                    setSelectedAttrKey(attr.key);
                  }
                }}
                className={cn(
                  "flex min-h-16 flex-col justify-between rounded-xl border p-3 text-left transition-colors",
                  isCorrectGuess
                    ? "border-accent-green bg-accent-green-soft"
                    : isGuessed
                      ? "border-accent-red bg-accent-red-soft"
                      : selected
                        ? "border-brand-orange bg-brand-orange-tint/70"
                        : "border-border-warm bg-canvas hover:border-brand-orange/45",
                )}
              >
                <span className="text-[11px] font-bold tracking-wider text-ink-muted uppercase">
                  Attribute: {attr.label}
                </span>
                <span className="mt-1 font-mono text-sm font-bold text-ink">
                  {hideValuesMode && !isCorrectGuess ? "[Hidden Value]" : val}
                </span>
              </button>
            );
          })}
        </div>

        {hideValuesMode && guessedAttrKey && (
          <p
            role="status"
            className={cn(
              "mt-3 rounded-xl border p-3 text-xs font-semibold",
              guessedAttrKey === activeAttr.key
                ? "border-accent-green/35 bg-accent-green-soft text-ink"
                : "border-accent-red/35 bg-accent-red-soft text-ink",
            )}
          >
            {guessedAttrKey === activeAttr.key
              ? `Correct! "${activeValue}" is the attribute value of ${activeAttr.label} for ${entity.entityName}.`
              : `Not quite — that attribute holds a different fact. Look for ${activeAttr.label} or try another card!`}
          </p>
        )}

        {/* Breakdown Bar */}
        <div className="mt-4 grid gap-2 rounded-xl border border-border-warm bg-canvas p-3.5 sm:grid-cols-3">
          <div>
            <p className="text-[10px] font-bold tracking-wider text-brand-orange uppercase">
              Entity Type
            </p>
            <p className="mt-0.5 text-sm font-extrabold text-ink">{entity.entityName}</p>
          </div>
          <div>
            <p className="text-[10px] font-bold tracking-wider text-accent-blue uppercase">
              Selected Attribute
            </p>
            <p className="mt-0.5 text-sm font-extrabold text-ink">{activeAttr.label}</p>
          </div>
          <div>
            <p className="text-[10px] font-bold tracking-wider text-accent-green uppercase">
              Attribute Value (Data)
            </p>
            <p className="mt-0.5 font-mono text-sm font-extrabold text-ink">{activeValue}</p>
          </div>
        </div>
      </section>

      {/* 2. Identify the Three Challenge (5 Varied Examples) */}
      <section
        aria-label="Identify the Three Challenge"
        className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-warm pb-3">
          <div>
            <h3 className="text-base font-extrabold text-ink">
              Interactive Challenge: Identify Entity, Attribute &amp; Value
            </h3>
            <p className="text-xs text-ink-muted">
              5 quick challenges starting with the classic Yamaha RX100 bike example.
            </p>
          </div>
          {Object.keys(challengeAnswers).length > 0 && (
            <button
              type="button"
              onClick={() => setChallengeAnswers({})}
              className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-border-warm bg-canvas px-3 py-1.5 text-xs font-semibold text-ink hover:border-brand-orange/45"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Challenges</span>
            </button>
          )}
        </div>

        <div className="mt-4 space-y-4">
          {IDENTIFY_CHALLENGES.map((item, idx) => {
            const chosen = challengeAnswers[item.id];
            const answered = chosen !== undefined;
            const isRight = chosen === item.correctIndex;
            return (
              <div key={item.id} className="rounded-xl border border-border-warm bg-canvas/70 p-4">
                <p className="rounded-lg border border-border-warm bg-surface px-3 py-2 font-mono text-xs font-bold text-ink">
                  {idx + 1}. {item.cardText}
                </p>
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
                          setChallengeAnswers((prev) => ({ ...prev, [item.id]: optIdx }))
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
                  <p
                    role="status"
                    className={cn(
                      "mt-2.5 rounded-lg border p-2.5 text-xs leading-relaxed",
                      isRight
                        ? "border-accent-green/35 bg-accent-green-soft text-ink"
                        : "border-accent-red/35 bg-accent-red-soft text-ink",
                    )}
                  >
                    <strong>{isRight ? "Correct! " : "Review: "}</strong>
                    {item.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
