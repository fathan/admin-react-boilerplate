import { Spinner, Stack } from "@chakra-ui/react";
import { ReactNode } from "react";

export interface BaseLoaderSpinerProps {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  color?: string;
  /** Text shown under the spinner. Omit for a spinner only. */
  label?: ReactNode;
  /** Centers the spinner in a full-width block with padding. */
  centered?: boolean;
}

/**
 * Atom: loading spinner with optional label.
 */
const BaseLoaderSpiner = ({
  size = "md",
  color = "primary.500",
  label,
  centered = false,
}: BaseLoaderSpinerProps) => {
  const spinner = (
    <Stack align="center" gap={2}>
      <Spinner size={size} color={color} borderWidth="3px" />
      {label && <span className="text-sm text-gray-500 dark:text-gray-400">{label}</span>}
    </Stack>
  );

  return centered ? <div className="flex w-full justify-center py-8">{spinner}</div> : spinner;
};

export default BaseLoaderSpiner;
