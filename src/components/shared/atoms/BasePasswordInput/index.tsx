import {
  InputProps,
} from "@chakra-ui/react";
import { UseFormRegisterReturn } from "react-hook-form";
import { PasswordInput } from "@/components/ui/password-input";
import { useFieldControlId } from "@/hooks/shared/useFieldControlId";

type BasePasswordInputProps = InputProps & {
  label?: string;
  name: string;
  registration?: UseFormRegisterReturn;
  type?: string;
  className?: string;
};

export function BasePasswordInput({
  label,
  name,
  registration,
  type = "text",
  className,
  ...inputProps
}: BasePasswordInputProps) {
  const id = useFieldControlId(name);

  return (
    <>
     <PasswordInput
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
