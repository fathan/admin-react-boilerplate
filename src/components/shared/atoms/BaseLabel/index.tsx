import { Field } from "@chakra-ui/react";
import { ReactNode } from "react";

export interface BaseLabelProps {
  children: ReactNode;
  /** Shows a required asterisk after the label text. */
  isRequired?: boolean;
  /** Optional helper text rendered inside the label row, e.g. "Optional". */
  helper?: ReactNode;
}

/**
 * Atom: form field label with optional required indicator and helper text.
 * Wraps Chakra Field.Label so it stays consistent with Field.Root.
 */
const BaseLabel = ({ children, isRequired = false, helper }: BaseLabelProps) => {
  return (
    <Field.Label>
      {children}
      {isRequired && <Field.RequiredIndicator />}
      {helper && (
        <span className="ml-auto text-xs font-normal text-gray-500 dark:text-gray-400">{helper}</span>
      )}
    </Field.Label>
  );
};

export default BaseLabel;
