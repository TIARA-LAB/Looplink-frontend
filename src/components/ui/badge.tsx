"use client";

import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function Badge({
  children,
  tone = "forest",
}: {
  children: ReactNode;
  tone?: "forest" | "amber" | "lime" | "gray";
}) {
  const tones: Record<string, string> = {
    forest: "bg-forest-100 text-forest-800",
    amber: "bg-amber-100 text-amber-800",
    lime: "bg-lime-100 text-lime-800",
    gray: "bg-gray-100 text-gray-700",
  };

  return (
    <span className={cn("inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-medium", tones[tone])}>
      <span className="h-1.5 w-1.5 rounded-full" />
      {children}
    </span>
  );
}

export default Badge;