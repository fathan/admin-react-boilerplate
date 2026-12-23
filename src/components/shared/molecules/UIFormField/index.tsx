import { ReactNode } from "react";
import { Field, Text } from "@chakra-ui/react";

type UIFormFieldProps = {
  label?: string;
  error?: string;
  helperText?: ReactNode;
  isRequired?: boolean;
  children: ReactNode;
  className?: string;
};

const UIFormField = ({
  label,
  error,
  helperText,
  isRequired = false,
  children,
  className,
}: UIFormFieldProps) => {
  return (
    <Field.Root invalid={!!error} mb={4} className={className}>
      {label && (
        <Field.Label>
          {label}
          {isRequired && (
            <Text as="span" color="fg.error">
              *
            </Text>
          )}
        </Field.Label>
      )}

      {children}

      {error ? (
        <Text color="fg.error" fontSize="sm" mt={1}>
          {error}
        </Text>
      ) : helperText ? (
        <Field.HelperText>{helperText}</Field.HelperText>
      ) : null}
    </Field.Root>
  );
};

export default UIFormField;