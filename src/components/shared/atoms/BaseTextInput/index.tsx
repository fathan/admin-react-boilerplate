import {
  Input,
  InputProps
} from "@chakra-ui/react";
import { UseFormRegisterReturn } from "react-hook-form";
import { useFieldControlId } from "@/hooks/shared/useFieldControlId";

type BaseTextInputProps = InputProps & {
  label?: string;
  name: string;
  isRequired?: boolean;
  registration?: UseFormRegisterReturn;
  type?: string;
  className?: string;
};

export function BaseTextInput({
  label,
  name,
  isRequired = false,
  registration,
  type = "text",
  className,
  ...inputProps
}: BaseTextInputProps) {
  const id = useFieldControlId(name);

  return (
    <>
      <Input
        id={id}
        name={name}
        type={type}
        {...registration}
        {...inputProps}
        className={className}
      />
    </>
  );
}
