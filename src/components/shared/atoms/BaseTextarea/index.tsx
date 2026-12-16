import {
  Textarea,
  TextareaProps,
} from "@chakra-ui/react";
import { UseFormRegisterReturn } from "react-hook-form";
import { useFieldControlId } from "@/hooks/shared/useFieldControlId";

type BaseTextAreaProps = TextareaProps & {
  label?: string;
  name: string;
  registration?: UseFormRegisterReturn;
};

export function BaseTextArea({
  label,
  name,
  registration,
  ...textareaProps
}: BaseTextAreaProps) {
  const id = useFieldControlId(name);

  return (
    <>
      <Textarea
        id={id}
        name={name}
        {...registration}
        {...textareaProps}
      />
    </>
  );
}
