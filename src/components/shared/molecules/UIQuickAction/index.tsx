import { ElementType } from "react";

import BaseIcon from "@/components/shared/atoms/BaseIcon";
import BaseText from "@/components/shared/atoms/BaseText";

export interface UIQuickActionProps {
  icon: ElementType;
  label: string;
  onClick?: () => void;
}

/**
 * Molecule: clickable tile with an icon and a label, for shortcut actions.
 */
const UIQuickAction = ({ icon, label, onClick }: UIQuickActionProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2 p-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-white/5 transition-colors text-left"
    >
      <BaseIcon icon={icon} size={20} className="text-gray-600 dark:text-gray-400" />
      <BaseText>{label}</BaseText>
    </button>
  );
};

export default UIQuickAction;
