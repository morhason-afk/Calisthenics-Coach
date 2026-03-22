"use client";

import { useId } from "react";
import type { BadgeCategory } from "@/lib/types";

/** Shield silhouette (viewBox 0 0 24 24). */
const SHIELD_PATH =
  "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z";

const CATEGORY_FILL: Record<
  BadgeCategory,
  { from: string; to: string; stroke: string }
> = {
  progression: { from: "#059669", to: "#34d399", stroke: "#047857" },
  consistency: { from: "#d97706", to: "#fbbf24", stroke: "#b45309" },
  effort: { from: "#e11d48", to: "#fb7185", stroke: "#be123c" },
  special: { from: "#7c3aed", to: "#c4b5fd", stroke: "#5b21b6" },
  meta: { from: "#0284c7", to: "#fbbf24", stroke: "#0369a1" },
};

type Props = {
  category: BadgeCategory;
  locked?: boolean;
  className?: string;
  size?: number;
};

export function BadgeShield({
  category,
  locked,
  className = "",
  size = 56,
}: Props) {
  const uid = useId();
  const gradId = `${uid}-grad`;
  const c = CATEGORY_FILL[category];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={`shrink-0 ${locked ? "opacity-[0.42] grayscale" : ""} ${className}`}
      aria-hidden
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={c.from} />
          <stop offset="100%" stopColor={c.to} />
        </linearGradient>
      </defs>
      <path
        d={SHIELD_PATH}
        fill={`url(#${gradId})`}
        stroke={c.stroke}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {!locked ? (
        <path
          d="M9 12.2 10.8 14 15 9.5"
          fill="none"
          stroke="white"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.95"
        />
      ) : (
        <g stroke="white" strokeWidth="1.2" fill="none" opacity="0.85">
          <rect x="9" y="10.5" width="6" height="5" rx="0.8" />
          <path d="M10.5 10.5v-1.2a1.5 1.5 0 0 1 3 0v1.2" />
        </g>
      )}
    </svg>
  );
}
