import { ElementType } from "react";

import BaseIcon from "@/components/shared/atoms/BaseIcon";
import BaseText from "@/components/shared/atoms/BaseText";

export interface UIStatCardProps {
  icon: ElementType;
  label: string;
  value: string | number;
  /** Percentage change. Positive is green, negative is red. */
  change?: number;
  /** Text shown after the change value, e.g. "vs last month". */
  changeLabel?: string;
  /** Values over time, oldest first, drawn as a small line next to the value. */
  trend?: number[];
}

const MAX_TREND_POINTS = 12;

/** Averages a long series into at most 12 points, so the line stays readable at this size. */
const condense = (values: number[]) => {
  const count = Math.min(values.length, MAX_TREND_POINTS);
  return Array.from({ length: count }, (_, index) => {
    const part = values.slice(
      Math.floor((index * values.length) / count),
      Math.floor(((index + 1) * values.length) / count)
    );
    return part.reduce((total, value) => total + value, 0) / part.length;
  });
};

/** Decorative: the value and the change already say the same in text. Time always runs left to right. */
const Sparkline = ({ values }: { values: number[] }) => {
  const points = condense(values);
  const min = Math.min(...points);
  const spread = Math.max(...points) - min || 1;
  const coordinates = points.map((value, index) => ({
    x: (index / (points.length - 1)) * 100,
    y: 100 - ((value - min) / spread) * 100,
  }));

  return (
    <div aria-hidden="true" dir="ltr" className="relative mb-1 h-8 w-20 shrink-0 text-primary-500 dark:text-primary-400">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full overflow-visible">
        <polyline
          points={coordinates.map(({ x, y }) => `${x},${y}`).join(" ")}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span
        className="absolute -ml-1 -mt-1 h-2 w-2 rounded-full bg-current ring-2 ring-white dark:ring-dark-surface"
        style={{ left: "100%", top: `${coordinates[coordinates.length - 1]!.y}%` }}
      />
    </div>
  );
};

/**
 * Molecule: KPI card with an icon, a value, and an optional change indicator.
 * Composed from BaseIcon and BaseText.
 */
const UIStatCard = ({ icon, label, value, change, changeLabel, trend }: UIStatCardProps) => {
  const isPositive = (change ?? 0) >= 0;

  return (
    <div className="bg-white dark:bg-dark-surface p-6 rounded-lg border border-gray-200 dark:border-white/10">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="shrink-0 p-2 bg-primary-50 dark:bg-primary-500/15 rounded-lg">
          <BaseIcon icon={icon} size={24} className="text-primary-600 dark:text-primary-400" />
        </div>

        {change !== undefined && (
          <BaseText
            textAlign="end"
            fontSize="sm"
            fontWeight="medium"
            color={isPositive ? "fg.success" : "fg.error"}
          >
            {change > 0 ? "+" : ""}
            {change}%{changeLabel ? ` ${changeLabel}` : ""}
          </BaseText>
        )}
      </div>

      <div className="flex items-end justify-between gap-4">
        <BaseText display="block" fontSize="2xl" fontWeight="bold" mb={1}>
          {value}
        </BaseText>
        {trend && trend.length > 1 && <Sparkline values={trend} />}
      </div>
      <BaseText display="block" color="fg.muted">
        {label}
      </BaseText>
    </div>
  );
};

export default UIStatCard;
