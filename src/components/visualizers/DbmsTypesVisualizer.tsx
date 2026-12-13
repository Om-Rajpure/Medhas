"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  GitBranch,
  Layers,
  Network,
  RotateCcw,
  Share2,
} from "lucide-react";
import { cn } from "@/lib/utils";

type TreeNodeId = "company" | "hr" | "it" | "emp-a" | "emp-b" | "emp-c" | "emp-d";

const TREE_NODES: Record<
  TreeNodeId,
  { label: string; parent: string | null; children: string[]; note: string }
> = {
  company: {
    label: "Company (Root)",
    parent: null,
    children: ["HR", "IT"],
    note: "Root node at the top of the tree. Every branch starts from this single root.",
  },
  hr: {
    label: "HR Department",
    parent: "Company",
    children: ["Employee A", "Employee B"],
    note: "Child of Company, parent of Employee A and Employee B (one-to-many).",
  },
  it: {
    label: "IT Department",
    parent: "Company",
    children: ["Employee C", "Employee D"],
    note: "Child of Company, parent of Employee C and Employee D (one-to-many).",
  },
  "emp-a": {
    label: "Employee A",
    parent: "HR",
    children: [],
    note: "Leaf child node. In the traditional hierarchical model, Employee A has strictly ONE parent (HR).",
  },
  "emp-b": {
    label: "Employee B",
    parent: "HR",
    children: [],
    note: "Leaf child node belonging solely to parent HR.",
  },
  "emp-c": {
    label: "Employee C",
    parent: "IT",
    children: [],
    note: "Leaf child node belonging solely to parent IT.",
  },
  "emp-d": {
    label: "Employee D",
    parent: "IT",
    children: [],
    note: "Leaf child node belonging solely to parent IT.",
  },
};

type NetworkNodeId = "rahul" | "priya" | "aman" | "sql" | "python" | "networks";

const NETWORK_STUDENTS: Array<{ id: NetworkNodeId; label: string }> = [
  { id: "rahul", label: "Rahul" },
  { id: "priya", label: "Priya" },
  { id: "aman", label: "Aman" },
];

const NETWORK_COURSES: Array<{ id: NetworkNodeId; label: string }> = [
  { id: "sql", label: "SQL & DBMS" },
  { id: "python", label: "Python" },
  { id: "networks", label: "Computer Networks" },
];

const NETWORK_LINKS: Record<NetworkNodeId, NetworkNodeId[]> = {
  rahul: ["sql", "python"],
  priya: ["sql", "networks"],
  aman: ["python", "networks"],
  sql: ["rahul", "priya"],
  python: ["rahul", "aman"],
  networks: ["priya", "aman"],
};

type ModelKey = "hierarchical" | "network" | "relational" | "object-oriented";

const MODEL_DETAILS: Record<
  ModelKey,
  {
    name: string;
    structure: string;
    relationships: string;
    mainConcept: string;
    advantages: string[];
    limitations: string[];
    useCases: string;
  }
> = {
  hierarchical: {
    name: "Hierarchical DBMS",
    structure: "Tree (Root -> Parent -> Child)",
    relationships: "Parent-child (1:N); each child has one parent",
    mainConcept: "Hierarchy",
    advantages: [
      "Fast navigation along fixed top-down paths.",
      "Simple to understand when data naturally forms a strict tree.",
    ],
    limitations: [
      "Rigid structure—modeling many-to-many links is awkward and may duplicate records.",
      "Reorganizing hierarchy paths requires structural effort.",
    ],
    useCases: "Organizational charts, file-system directory trees, legacy mainframe directories.",
  },
  network: {
    name: "Network DBMS",
    structure: "Graph (connected records & pointer links)",
    relationships: "Multiple links; supports many-to-many (M:N)",
    mainConcept: "Connected records",
    advantages: [
      "Handles complex many-to-many relationships directly without strict single-parent limits.",
      "Multiple navigation paths between connected records.",
    ],
    limitations: [
      "Pointer-based links make schema changes and querying more complex.",
      "Application logic often depends tightly on navigation paths.",
    ],
    useCases: "Telecom routing graphs, supply-chain networks, bill-of-materials systems.",
  },
  relational: {
    name: "Relational DBMS (RDBMS)",
    structure: "Tables (Relations of rows & columns)",
    relationships: "Logical table relationships via keys",
    mainConcept: "Relations",
    advantages: [
      "Clean tabular intuition backed by Dr. E. F. Codd's relational model.",
      "Flexible querying (commonly using SQL) independent of physical disk pointers.",
    ],
    limitations: [
      "Complex nested objects or deep graphs often require splitting across multiple tables.",
      "Schema changes on huge tables require careful planning.",
    ],
    useCases: "Banking, colleges, railway reservations, e-commerce, ERP systems.",
  },
  "object-oriented": {
    name: "Object-Oriented DBMS",
    structure: "Objects & Classes (attributes + methods)",
    relationships: "Object references & inheritance",
    mainConcept: "Objects & Encapsulation",
    advantages: [
      "Stores complex objects, media, and methods cleanly without flattening into simple rows.",
      "Aligns closely with object-oriented programming languages.",
    ],
    limitations: [
      "Less universal standardization for ad-hoc reporting compared to relational SQL tools.",
      "Smaller ecosystem for general enterprise analytics.",
    ],
    useCases: "CAD/CAM engineering designs, multimedia repositories, specialized scientific simulations.",
  },
};

export function DbmsTypesVisualizer() {
  // 1. Hierarchical Tree state
  const [expanded, setExpanded] = useState<{ company: boolean; hr: boolean; it: boolean }>({
    company: true,
    hr: true,
    it: true,
  });
  const [selectedTreeNode, setSelectedTreeNode] = useState<TreeNodeId>("hr");

  // 2. Network Graph state
  const [selectedNetNode, setSelectedNetNode] = useState<NetworkNodeId>("rahul");

  // 3. 4-Model comparison state
  const [selectedModel, setSelectedModel] = useState<ModelKey>("relational");

  const activeTreeInfo = TREE_NODES[selectedTreeNode];
  const connectedNetNodes = new Set(NETWORK_LINKS[selectedNetNode]);
  const modelDetail = MODEL_DETAILS[selectedModel];

  return (
    <div className="my-6 space-y-6">
      {/* 1. Hierarchical DBMS Tree Visualizer */}
      <section
        aria-label="Hierarchical DBMS Tree Visualizer"
        className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <GitBranch className="h-4.5 w-4.5 text-brand-orange" aria-hidden="true" />
            <div>
              <h3 className="text-base font-extrabold text-ink">
                Interactive Hierarchical Tree: Company &rarr; Departments &rarr; Employees
              </h3>
              <p className="text-xs text-ink-muted">
                Simplified conceptual representation · Expand/collapse departments or click any node
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setExpanded({ company: true, hr: true, it: true });
              setSelectedTreeNode("hr");
            }}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Tree</span>
          </button>
        </div>

        {/* Interactive Tree */}
        <div className="mt-4 rounded-xl border border-border-warm bg-canvas p-4 font-mono text-xs">
          {/* Root: Company */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-expanded={expanded.company}
              aria-label="Toggle Company branch"
              onClick={() => setExpanded((e) => ({ ...e, company: !e.company }))}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-warm bg-surface text-ink"
            >
              {expanded.company ? (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setSelectedTreeNode("company")}
              className={cn(
                "min-h-9 rounded-lg border px-3 py-1.5 font-bold transition-colors",
                selectedTreeNode === "company"
                  ? "border-brand-orange bg-brand-orange text-white"
                  : "border-border-warm bg-surface text-ink hover:border-brand-orange/45",
              )}
            >
              Company (Root)
            </button>
          </div>

          {expanded.company && (
            <div className="mt-2 ml-2 space-y-2 border-l-2 border-border-warm pl-2.5 sm:ml-6 sm:pl-4">
              {/* HR Branch */}
              <div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-expanded={expanded.hr}
                    aria-label="Toggle HR branch"
                    onClick={() => setExpanded((e) => ({ ...e, hr: !e.hr }))}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-warm bg-surface text-ink"
                  >
                    {expanded.hr ? (
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedTreeNode("hr")}
                    className={cn(
                      "min-h-9 rounded-lg border px-3 py-1.5 font-bold",
                      selectedTreeNode === "hr"
                        ? "border-brand-orange bg-brand-orange text-white"
                        : "border-border-warm bg-surface text-ink hover:border-brand-orange/45",
                    )}
                  >
                    HR
                  </button>
                </div>

                {expanded.hr && (
                  <div className="mt-2 ml-2 flex flex-wrap gap-2 border-l-2 border-border-warm pl-2.5 sm:ml-4 sm:pl-4">
                    {(["emp-a", "emp-b"] as TreeNodeId[]).map((id) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSelectedTreeNode(id)}
                        className={cn(
                          "min-h-9 rounded-lg border px-3 py-1.5 font-semibold",
                          selectedTreeNode === id
                            ? "border-brand-orange bg-brand-orange text-white"
                            : "border-border-warm bg-surface text-ink hover:border-brand-orange/45",
                        )}
                      >
                        {TREE_NODES[id].label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* IT Branch */}
              <div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-expanded={expanded.it}
                    aria-label="Toggle IT branch"
                    onClick={() => setExpanded((e) => ({ ...e, it: !e.it }))}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-warm bg-surface text-ink"
                  >
                    {expanded.it ? (
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedTreeNode("it")}
                    className={cn(
                      "min-h-9 rounded-lg border px-3 py-1.5 font-bold",
                      selectedTreeNode === "it"
                        ? "border-brand-orange bg-brand-orange text-white"
                        : "border-border-warm bg-surface text-ink hover:border-brand-orange/45",
                    )}
                  >
                    IT
                  </button>
                </div>

                {expanded.it && (
                  <div className="mt-2 ml-2 flex flex-wrap gap-2 border-l-2 border-border-warm pl-2.5 sm:ml-4 sm:pl-4">
                    {(["emp-c", "emp-d"] as TreeNodeId[]).map((id) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSelectedTreeNode(id)}
                        className={cn(
                          "min-h-9 rounded-lg border px-3 py-1.5 font-semibold",
                          selectedTreeNode === id
                            ? "border-brand-orange bg-brand-orange text-white"
                            : "border-border-warm bg-surface text-ink hover:border-brand-orange/45",
                        )}
                      >
                        {TREE_NODES[id].label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="mt-3 rounded-xl border border-accent-blue/25 bg-accent-blue-soft/45 p-3.5 text-xs leading-relaxed text-ink">
          <p className="font-bold text-accent-blue">
            Selected Node: {activeTreeInfo.label} · Parent:{" "}
            {activeTreeInfo.parent ?? "None (Root)"} · Children:{" "}
            {activeTreeInfo.children.length > 0 ? activeTreeInfo.children.join(", ") : "None (Leaf)"}
          </p>
          <p className="mt-1">{activeTreeInfo.note}</p>
        </div>
      </section>

      {/* 2. Network DBMS Graph Visualizer */}
      <section
        aria-label="Network DBMS Graph Visualizer"
        className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Share2 className="h-4.5 w-4.5 text-accent-blue" aria-hidden="true" />
            <div>
              <h3 className="text-base font-extrabold text-ink">
                Interactive Network Graph: Students &harr; Courses (Many-to-Many)
              </h3>
              <p className="text-xs text-ink-muted">
                Sample enrollment graph · Click any Student or Course to highlight connected links
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSelectedNetNode("rahul")}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-border-warm bg-canvas p-3.5">
            <p className="mb-2 text-[11px] font-bold tracking-wider text-ink-muted uppercase">
              Students
            </p>
            <div className="space-y-2">
              {NETWORK_STUDENTS.map((node) => {
                const isSelected = selectedNetNode === node.id;
                const isConnected = connectedNetNodes.has(node.id);
                return (
                  <button
                    key={node.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedNetNode(node.id)}
                    className={cn(
                      "flex min-h-11 w-full items-center justify-between rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors",
                      isSelected
                        ? "border-brand-orange bg-brand-orange text-white"
                        : isConnected
                          ? "border-accent-blue bg-accent-blue-soft text-accent-blue"
                          : "border-border-warm bg-surface text-ink hover:border-brand-orange/45",
                    )}
                  >
                    <span>{node.label}</span>
                    <span className="font-mono text-[10px]">
                      {isSelected ? "Selected" : isConnected ? "Connected" : "Select"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-border-warm bg-canvas p-3.5">
            <p className="mb-2 text-[11px] font-bold tracking-wider text-ink-muted uppercase">
              Courses
            </p>
            <div className="space-y-2">
              {NETWORK_COURSES.map((node) => {
                const isSelected = selectedNetNode === node.id;
                const isConnected = connectedNetNodes.has(node.id);
                return (
                  <button
                    key={node.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedNetNode(node.id)}
                    className={cn(
                      "flex min-h-11 w-full items-center justify-between rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors",
                      isSelected
                        ? "border-brand-orange bg-brand-orange text-white"
                        : isConnected
                          ? "border-accent-blue bg-accent-blue-soft text-accent-blue"
                          : "border-border-warm bg-surface text-ink hover:border-brand-orange/45",
                    )}
                  >
                    <span>{node.label}</span>
                    <span className="font-mono text-[10px]">
                      {isSelected ? "Selected" : isConnected ? "Connected" : "Select"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <p className="mt-3 rounded-xl border border-accent-blue/25 bg-accent-blue-soft/45 p-3 text-xs leading-relaxed text-ink">
          <Network className="mr-1.5 inline h-4 w-4 text-accent-blue" aria-hidden="true" />
          <strong>Active Connections: </strong>
          <span className="capitalize">{selectedNetNode}</span> connects directly to{" "}
          <strong>{NETWORK_LINKS[selectedNetNode].join(" & ")}</strong>. Unlike a strict single-parent
          tree, a Network DBMS allows multiple links per node to represent many-to-many
          relationships naturally.
        </p>
      </section>

      {/* 3. Four-Model DBMS Comparison Explorer */}
      <section
        aria-label="Four-Model DBMS Comparison"
        className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="h-4.5 w-4.5 text-brand-orange" aria-hidden="true" />
            <div>
              <h3 className="text-base font-extrabold text-ink">
                Interactive Four-Model DBMS Comparison
              </h3>
              <p className="text-xs text-ink-muted">
                Each model trades off structure, flexibility, and complexity—no single model fits
                every use case universally.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Select DBMS model">
          {(["hierarchical", "network", "relational", "object-oriented"] as ModelKey[]).map(
            (key) => {
              const active = selectedModel === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedModel(key)}
                  className={cn(
                    "min-h-11 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors",
                    active
                      ? "border-brand-orange bg-brand-orange text-white"
                      : "border-border-warm bg-canvas text-ink hover:border-brand-orange/45",
                  )}
                >
                  {MODEL_DETAILS[key].name}
                </button>
              );
            },
          )}
        </div>

        <div className="mt-4 rounded-xl border border-border-warm bg-canvas p-4 text-xs leading-relaxed sm:text-sm">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <p className="text-[10px] font-bold text-ink-muted uppercase">Structure</p>
              <p className="mt-0.5 font-bold text-ink">{modelDetail.structure}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-ink-muted uppercase">Relationships</p>
              <p className="mt-0.5 font-bold text-ink">{modelDetail.relationships}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-ink-muted uppercase">Main Concept</p>
              <p className="mt-0.5 font-bold text-brand-orange">{modelDetail.mainConcept}</p>
            </div>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-accent-green/30 bg-accent-green-soft/45 p-3">
              <p className="text-[11px] font-bold text-accent-green uppercase">Advantages</p>
              <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-ink">
                {modelDetail.advantages.map((a, idx) => (
                  <li key={idx}>{a}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg border border-accent-red/30 bg-accent-red-soft/45 p-3">
              <p className="text-[11px] font-bold text-accent-red uppercase">Limitations</p>
              <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-ink">
                {modelDetail.limitations.map((l, idx) => (
                  <li key={idx}>{l}</li>
                ))}
              </ul>
            </div>
          </div>

          <p className="mt-3 text-xs text-ink">
            <strong>Practical Applications: </strong>
            {modelDetail.useCases}
          </p>
        </div>
      </section>
    </div>
  );
}
