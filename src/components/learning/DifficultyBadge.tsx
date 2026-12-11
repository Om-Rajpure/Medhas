import { Award, Flame, Sprout } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Difficulty } from "@/types/content";

const CONFIG: Record<
  Difficulty,
  { label: string; classes: string; icon: typeof Sprout }
> = {
  beginner: {
    label: "Beginner",
    classes: "border-accent-green/30 bg-accent-green-soft text-accent-green",
    icon: Sprout,
  },
  intermediate: {
    label: "Intermediate",
    classes: "border-accent-blue/30 bg-accent-blue-soft text-accent-blue",
    icon: Flame,
  },
  advanced: {
    label: "Advanced",
    classes: "border-accent-purple/30 bg-accent-purple-soft text-accent-purple",
    icon: Award,
  },
};

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  const item = CONFIG[difficulty];
  const Icon = item.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-bold",
        item.classes,
      )}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{item.label}</span>
    </span>
  );
}
