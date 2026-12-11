"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { LearningMode } from "@/lib/storage/types";

interface LearningModeContextValue {
  mode: LearningMode;
  setMode: (mode: LearningMode) => void;
}

const LearningModeContext = createContext<LearningModeContextValue>({
  mode: "understand",
  setMode: () => {},
});

export function LearningModeProvider({
  initialMode = "understand",
  children,
}: {
  initialMode?: LearningMode;
  children: ReactNode;
}) {
  const [mode, setMode] = useState<LearningMode>(initialMode);
  return (
    <LearningModeContext.Provider value={{ mode, setMode }}>
      {children}
    </LearningModeContext.Provider>
  );
}

export function useLearningMode(): LearningModeContextValue {
  return useContext(LearningModeContext);
}
