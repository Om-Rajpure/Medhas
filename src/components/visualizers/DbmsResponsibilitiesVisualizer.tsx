"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  HardDriveDownload,
  KeyRound,
  Lock,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  UserCheck,
  Users,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

type RoleKey = "admin" | "teacher" | "student";
type ResponsibilityKey =
  | "security"
  | "integrity"
  | "concurrency"
  | "backup"
  | "recovery"
  | "data-management"
  | "access-control";

const ROLE_PERMISSIONS: Record<
  RoleKey,
  {
    label: string;
    sampleUser: string;
    summary: string;
    permissions: Array<{ action: string; allowed: boolean; note: string }>;
  }
> = {
  admin: {
    label: "Admin",
    sampleUser: "admin_office@college.edu",
    summary: "Full administrative permissions to manage students, faculty, fees, and structures.",
    permissions: [
      { action: "View all student & fee records", allowed: true, note: "Permitted across all branches" },
      { action: "Add or remove student records", allowed: true, note: "Permitted during admissions/cleanup" },
      { action: "Update semester examination marks", allowed: true, note: "Permitted with audit trail" },
      { action: "Grant or revoke role permissions", allowed: true, note: "Exclusive admin capability" },
    ],
  },
  teacher: {
    label: "Teacher",
    sampleUser: "prof_rao@college.edu",
    summary: "Permitted to view assigned class records and update examination/attendance marks.",
    permissions: [
      { action: "View assigned class student details", allowed: true, note: "Permitted for teaching batches" },
      { action: "Update student marks & attendance", allowed: true, note: "Core faculty responsibility" },
      { action: "Delete student fee receipts", allowed: false, note: "Blocked — accounts/admin only" },
      { action: "Modify another user's role permissions", allowed: false, note: "Blocked — admin only" },
    ],
  },
  student: {
    label: "Student",
    sampleUser: "rahul_101@college.edu",
    summary: "Read-only access limited strictly to personal attendance and semester results.",
    permissions: [
      { action: "View personal exam results & attendance", allowed: true, note: "Permitted for own roll number" },
      { action: "View another student's marks or phone", allowed: false, note: "Blocked for privacy" },
      { action: "Update own marks", allowed: false, note: "Blocked — prevents tampering" },
      { action: "Delete college database records", allowed: false, note: "Blocked — read-only user" },
    ],
  },
};

const RESPONSIBILITIES: Record<
  ResponsibilityKey,
  {
    title: string;
    icon: typeof ShieldCheck;
    explanation: string;
    example: string;
  }
> = {
  security: {
    title: "Security",
    icon: ShieldCheck,
    explanation: "Protects sensitive database records against unauthorized viewing, tampering, or leakage.",
    example: "Banking apps encrypt and restrict customer account balances so strangers cannot read them.",
  },
  integrity: {
    title: "Integrity",
    icon: CheckCircle2,
    explanation: "Enforces rules so stored data stays valid, consistent, and free of forbidden duplicates or missing required values.",
    example: "Student ID must be unique, Age must be a valid number, and required Name cannot be left NULL.",
  },
  concurrency: {
    title: "Concurrency",
    icon: Users,
    explanation: "Coordinates multiple users or applications reading and updating shared data at the exact same time safely.",
    example: "Two UPI withdrawals from one joint bank account are serialized so neither overwrites the other's deduction.",
  },
  backup: {
    title: "Backup",
    icon: HardDriveDownload,
    explanation: "Creates scheduled copies of database files so records are preserved if hardware fails or files are damaged.",
    example: "A bank takes automated snapshots of daily account ledgers and transaction logs.",
  },
  recovery: {
    title: "Recovery",
    icon: RefreshCw,
    explanation: "Restores the database to a clean, consistent state after a crash, power outage, or incomplete transaction.",
    example: "If power cuts out mid-transfer between two bank accounts, recovery rolls back half-finished changes safely.",
  },
  "data-management": {
    title: "Data Management",
    icon: Database,
    explanation: "Organizes physical and logical storage, indexes, and retrieval paths so queries stay clean and fast.",
    example: "Managing 5,000 student records across tables without forcing staff to scan raw disk blocks.",
  },
  "access-control": {
    title: "Access Control",
    icon: Lock,
    explanation: "Combines Authentication (who are you?) and Authorization (what are you allowed to do?) for every user.",
    example: "Teacher logs in with password (authentication), then DBMS allows mark updates but blocks fee deletion (authorization).",
  },
};

export function DbmsResponsibilitiesVisualizer() {
  // 1. AuthN vs AuthZ simulator
  const [authPassed, setAuthPassed] = useState(true);
  const [role, setRole] = useState<RoleKey>("teacher");

  // 2. Concurrency simulator
  const [concurrencySafe, setConcurrencySafe] = useState(false);

  // 3. Responsibility Hub
  const [activeResp, setActiveResp] = useState<ResponsibilityKey>("security");

  const activeRole = ROLE_PERMISSIONS[role];
  const respInfo = RESPONSIBILITIES[activeResp];

  return (
    <div className="my-6 space-y-6">
      {/* 1. Authentication vs Authorization Role Simulator */}
      <section
        aria-label="Authentication and Authorization Simulator"
        className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-ink">
              Interactive Role Simulator: Authentication vs. Authorization
            </h3>
            <p className="text-xs text-ink-muted">
              Simulated access check · Step 1 verifies identity; Step 2 checks role permissions
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setAuthPassed(true);
              setRole("teacher");
            }}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        {/* Step 1: Authentication */}
        <div className="mt-4 rounded-xl border border-border-warm bg-canvas p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-ink uppercase">
              <KeyRound className="h-4 w-4 text-brand-orange" aria-hidden="true" />
              <span>Step 1 · Authentication (Verify Identity)</span>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                aria-pressed={authPassed}
                onClick={() => setAuthPassed(true)}
                className={cn(
                  "min-h-9 rounded-lg border px-2.5 py-1 text-xs font-bold",
                  authPassed
                    ? "border-accent-green bg-accent-green text-white"
                    : "border-border-warm bg-surface text-ink",
                )}
              >
                Valid Credentials
              </button>
              <button
                type="button"
                aria-pressed={!authPassed}
                onClick={() => setAuthPassed(false)}
                className={cn(
                  "min-h-9 rounded-lg border px-2.5 py-1 text-xs font-bold",
                  !authPassed
                    ? "border-accent-red bg-accent-red text-white"
                    : "border-border-warm bg-surface text-ink",
                )}
              >
                Wrong Password
              </button>
            </div>
          </div>

          <p className="mt-2 text-xs text-ink-muted">
            Attempted login as{" "}
            <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-ink">
              {activeRole.sampleUser}
            </code>{" "}
            &rarr;{" "}
            <strong className={authPassed ? "text-accent-green" : "text-accent-red"}>
              {authPassed
                ? "Authenticated! Identity confirmed."
                : "Authentication Failed! Access denied before checking role permissions."}
            </strong>
          </p>
        </div>

        {/* Step 2: Authorization */}
        <div className="mt-4">
          <div className="flex items-center gap-2 text-xs font-bold text-ink uppercase">
            <UserCheck className="h-4 w-4 text-accent-blue" aria-hidden="true" />
            <span>Step 2 · Authorization (Switch Role Permissions)</span>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-2" role="tablist" aria-label="Select college portal role">
            {(["admin", "teacher", "student"] as RoleKey[]).map((key) => {
              const active = role === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setRole(key)}
                  className={cn(
                    "min-h-11 rounded-xl border px-4 py-2 text-xs font-bold transition-colors",
                    active
                      ? "border-brand-orange bg-brand-orange text-white"
                      : "border-border-warm bg-canvas text-ink hover:border-brand-orange/45",
                  )}
                >
                  {ROLE_PERMISSIONS[key].label}
                </button>
              );
            })}
          </div>

          {!authPassed ? (
            <div className="mt-3 rounded-xl border border-accent-red/35 bg-accent-red-soft/60 p-4 text-xs text-ink">
              <strong>Blocked at Authentication:</strong> Even an Admin or Teacher cannot reach
              authorization checks until identity verification succeeds.
            </div>
          ) : (
            <div className="mt-3 rounded-xl border border-border-warm bg-canvas p-4">
              <p className="text-sm font-extrabold text-ink">
                Role: {activeRole.label} — {activeRole.summary}
              </p>
              <ul className="mt-3 space-y-2">
                {activeRole.permissions.map((perm) => (
                  <li
                    key={perm.action}
                    className={cn(
                      "flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs",
                      perm.allowed
                        ? "border-accent-green/35 bg-accent-green-soft/60 text-ink"
                        : "border-accent-red/30 bg-accent-red-soft/50 text-ink-muted",
                    )}
                  >
                    <span className="flex items-center gap-2 font-semibold text-ink">
                      {perm.allowed ? (
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-accent-green"
                          aria-hidden="true"
                        />
                      ) : (
                        <XCircle
                          className="h-4 w-4 shrink-0 text-accent-red"
                          aria-hidden="true"
                        />
                      )}
                      <span>{perm.action}</span>
                    </span>
                    <span className="font-mono text-[11px]">{perm.note}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* 2. Concurrency Control Bank Balance Demo */}
      <section
        aria-label="Concurrency Control Bank Example"
        className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-ink">
              Concurrency Demo: Two Simultaneous Withdrawals (₹5,000 Balance)
            </h3>
            <p className="text-xs text-ink-muted">
              Simulated race condition · User A withdraws ₹1,000 while User B withdraws ₹2,000
            </p>
          </div>

          <div className="flex gap-1.5" role="tablist" aria-label="Concurrency mode">
            <button
              type="button"
              role="tab"
              aria-selected={!concurrencySafe}
              onClick={() => setConcurrencySafe(false)}
              className={cn(
                "min-h-10 rounded-xl border px-3 py-1.5 text-xs font-bold",
                !concurrencySafe
                  ? "border-accent-red bg-accent-red text-white"
                  : "border-border-warm bg-canvas text-ink",
              )}
            >
              Without Control (Conflict)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={concurrencySafe}
              onClick={() => setConcurrencySafe(true)}
              className={cn(
                "min-h-10 rounded-xl border px-3 py-1.5 text-xs font-bold",
                concurrencySafe
                  ? "border-accent-green bg-accent-green text-white"
                  : "border-border-warm bg-canvas text-ink",
              )}
            >
              With DBMS Concurrency Control
            </button>
          </div>
        </div>

        {!concurrencySafe ? (
          <div className="mt-4 space-y-2 rounded-xl border border-accent-red/35 bg-accent-red-soft/55 p-4 text-xs leading-relaxed text-ink">
            <p className="flex items-center gap-1.5 font-bold text-accent-red">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Lost Update Bug — Final Balance Stored: ₹3,000 (Wrong! Should be ₹2,000)</span>
            </p>
            <ol className="list-decimal space-y-1 pl-5 font-mono">
              <li>User A reads balance: ₹5,000.</li>
              <li>User B reads balance at the same instant: ₹5,000.</li>
              <li>User A writes ₹5,000 - ₹1,000 = ₹4,000.</li>
              <li>User B overwrites using stale ₹5,000 - ₹2,000 = ₹3,000! (₹1,000 withdrawal vanished!)</li>
            </ol>
          </div>
        ) : (
          <div className="mt-4 space-y-2 rounded-xl border border-accent-green/35 bg-accent-green-soft/55 p-4 text-xs leading-relaxed text-ink">
            <p className="flex items-center gap-1.5 font-bold text-accent-green">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Protected Update — Final Balance Stored: ₹2,000 (Accurate!)</span>
            </p>
            <ol className="list-decimal space-y-1 pl-5 font-mono">
              <li>DBMS coordinates Transaction A first: reads ₹5,000 &rarr; writes ₹4,000.</li>
              <li>Transaction B waits until A completes, then reads fresh ₹4,000.</li>
              <li>Transaction B writes ₹4,000 - ₹2,000 = ₹2,000 cleanly!</li>
            </ol>
          </div>
        )}
      </section>

      {/* 3. Interactive DBMS Responsibility Explorer */}
      <section
        aria-label="Interactive DBMS Responsibility Explorer"
        className="rounded-2xl border border-border-warm bg-surface p-4 shadow-2xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-ink">
              Interactive DBMS Responsibility Explorer
            </h3>
            <p className="text-xs text-ink-muted">
              Select any responsibility around the central DBMS hub to see how it protects data.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveResp("security")}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-warm bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-brand-orange/30 bg-brand-orange-tint/45 p-3 text-center">
          <span className="font-mono text-xs font-extrabold tracking-wider text-brand-orange uppercase">
            Central DBMS Engine
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="DBMS responsibilities">
          {(Object.keys(RESPONSIBILITIES) as ResponsibilityKey[]).map((key) => {
            const item = RESPONSIBILITIES[key];
            const Icon = item.icon;
            const selected = activeResp === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={selected}
                onClick={() => setActiveResp(key)}
                className={cn(
                  "inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors",
                  selected
                    ? "border-brand-orange bg-brand-orange text-white"
                    : "border-border-warm bg-canvas text-ink hover:border-brand-orange/45",
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{item.title}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 rounded-xl border border-accent-blue/25 bg-accent-blue-soft/45 p-4 text-xs leading-relaxed sm:text-sm">
          <p className="font-extrabold text-accent-blue">{respInfo.title}</p>
          <p className="mt-1 text-ink">{respInfo.explanation}</p>
          <p className="mt-2 rounded-lg border border-border-warm bg-surface p-2.5 text-xs text-ink">
            <strong>Practical Example: </strong>
            {respInfo.example}
          </p>
        </div>
      </section>
    </div>
  );
}
