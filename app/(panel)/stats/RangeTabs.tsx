"use client";
// Selector de periodo (7 / 30 / 90 días). Cambia la URL: ?range=30
import Link from "next/link";
import { motion } from "motion/react";

export const RANGES = [7, 30, 90] as const;

export default function RangeTabs({ current }: { current: number }) {
  return (
    <nav className="inline-flex rounded-full bg-card p-1 text-sm shadow-sm" aria-label="Periodo">
      {RANGES.map((days) => {
        const active = days === current;
        return (
          <Link
            key={days}
            href={`/stats?range=${days}`}
            scroll={false}
            aria-current={active ? "page" : undefined}
            className="relative rounded-full px-4 py-2 font-medium"
          >
            {active && (
              <motion.span
                layoutId="stats-range"
                className="absolute inset-0 rounded-full bg-ink"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <span className={`relative ${active ? "text-white" : "text-muted"}`}>{days} días</span>
          </Link>
        );
      })}
    </nav>
  );
}
