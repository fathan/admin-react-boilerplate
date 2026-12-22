import {
  Input,
  InputProps,
} from "@chakra-ui/react";
import { UseFormRegisterReturn } from "react-hook-form";
import { ReactNode } from "react";
import { useFieldControlId } from "@/hooks/shared/useFieldControlId";

type BaseNumberInputProps = InputProps & {
  label?: string;
  name: string;
  error?: string;
  helperText?: ReactNode;
  isRequired?: boolean;
  registration?: UseFormRegisterReturn;
  type?: string;
};

export function BaseNumberInput({
  label,
  name,
  error,
  helperText,
  isRequired = false,
  registration,
  ...inputProps
}: BaseNumberInputProps) {
  const id = useFieldControlId(name);

  return (
    <>
      <Input
        id={id}
        name={name}
        type="number"
        {...registration}
        {...inputProps}
      />
    </>
  );
}
