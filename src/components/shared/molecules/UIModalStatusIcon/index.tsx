import { Flex } from "@chakra-ui/react";
import { AlertTriangle, CheckCircle2, Info, Trash2 } from "lucide-react";

import BaseIcon from "@/components/shared/atoms/BaseIcon";

export type UIModalStatusTone = "info" | "success" | "warning" | "danger";

const TONE_MAP = {
  info: { icon: Info, bg: "blue.subtle", fg: "blue.fg" },
  success: { icon: CheckCircle2, bg: "green.subtle", fg: "green.fg" },
  warning: { icon: AlertTriangle, bg: "orange.subtle", fg: "orange.fg" },
  danger: { icon: Trash2, bg: "red.subtle", fg: "red.fg" },
} as const;

export interface UIModalStatusIconProps {
  tone: UIModalStatusTone;
}

/**
 * Molecule: status badge icon shown at the top of a dialog.
 * Composed from the BaseIcon atom inside a colored circle.
 */
const UIModalStatusIcon = ({ tone }: UIModalStatusIconProps) => {
  const config = TONE_MAP[tone];

  return (
    <Flex
      as="span"
      align="center"
      justify="center"
      w={10}
      h={10}
      rounded="full"
      bg={config.bg}
      color={config.fg}
      flexShrink={0}
    >
      <BaseIcon icon={config.icon} size={20} />
    </Flex>
  );
};

export default UIModalStatusIcon;
