import { forwardRef } from "react";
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

export const BaseTextArea = forwardRef<HTMLTextAreaElement, BaseTextAreaProps>(function BaseTextArea({
  label,
  name,
  registration,
  ...textareaProps
}, ref) {
  const id = useFieldControlId(name);

  return (
    <>
      <Textarea
        ref={ref}
        id={id}
        name={name}
        {...registration}
        {...textareaProps}
      />
    </>
  );
});
