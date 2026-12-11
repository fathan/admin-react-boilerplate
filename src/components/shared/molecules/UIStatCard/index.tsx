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
}

/**
 * Molecule: KPI card with an icon, a value, and an optional change indicator.
 * Composed from BaseIcon and BaseText.
 */
const UIStatCard = ({ icon, label, value, change, changeLabel }: UIStatCardProps) => {
  const isPositive = (change ?? 0) >= 0;

  return (
    <div className="bg-white dark:bg-[#0a0a09] p-6 rounded-lg border border-gray-200 dark:border-[#0a0a09]">
      <div className="flex items-center justify-between mb-4">
        <div className="p-2 bg-blue-50 rounded-lg">
          <BaseIcon icon={icon} size={24} className="text-blue-600" />
        </div>

        {change !== undefined && (
          <BaseText
            flex="none"
            fontSize="sm"
            fontWeight="medium"
            color={isPositive ? "green.600" : "red.600"}
          >
            {change > 0 ? "+" : ""}
            {change}%{changeLabel ? ` ${changeLabel}` : ""}
          </BaseText>
        )}
      </div>

      <BaseText display="block" fontSize="2xl" fontWeight="bold" mb={1}>
        {value}
      </BaseText>
      <BaseText display="block" color="gray.600">
        {label}
      </BaseText>
    </div>
  );
};

export default UIStatCard;
