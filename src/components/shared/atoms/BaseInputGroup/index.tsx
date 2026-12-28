import { ReactNode } from "react";
import { Flex, FlexProps, Input, InputProps } from "@chakra-ui/react";
import { UseFormRegisterReturn } from "react-hook-form";

export type BaseInputGroupProps = Omit<InputProps, "children"> & {
  /** Nama field, dipakai sebagai name dan id input. */
  name: string;
  /** Teks atau ikon di sisi kiri input, contoh: "Rp", "https://", atau ikon. */
  startAddon?: ReactNode;
  /** Teks atau ikon di sisi kanan input, contoh: "%", ".com", atau ikon. */
  endAddon?: ReactNode;
  /** Props tambahan untuk wrapper. */
  groupProps?: Omit<FlexProps, "children">;
  /** Hasil dari `register()` react-hook-form. */
  registration?: UseFormRegisterReturn;
};

type AddonProps = {
  children: ReactNode;
  side: "start" | "end";
};

/* Addon sejajar dengan input (bukan menimpa), dipisah garis tipis dari input */
const Addon = ({ children, side }: AddonProps) => (
  <Flex
    align="center"
    justify="center"
    flexShrink={0}
    px={3}
    bg="bg.subtle"
    color="fg.muted"
    fontSize="sm"
    whiteSpace="nowrap"
    userSelect="none"
    pointerEvents="none"
    borderColor="border"
    borderRightWidth={side === "start" ? "1px" : 0}
    borderLeftWidth={side === "end" ? "1px" : 0}
  >
    {children}
  </Flex>
);

/**
 * Input dengan addon di kiri atau kanan, misalnya "Rp", "%", atau "https://".
 * Addon hanya tampilan, tidak bisa diklik atau difokuskan.
 */
export function BaseInputGroup({
  name,
  startAddon,
  endAddon,
  groupProps,
  registration,
  type = "text",
  disabled,
  ...inputProps
}: BaseInputGroupProps) {
  const invalid =
    inputProps["aria-invalid"] === true || inputProps["aria-invalid"] === "true";

  return (
    <Flex
      w="full"
      align="stretch"
      bg="bg.panel"
      borderWidth="1px"
      borderColor={invalid ? "red.500" : "border"}
      borderRadius="md"
      overflow="hidden"
      transition="border-color 0.15s, box-shadow 0.15s"
      opacity={disabled ? 0.5 : 1}
      cursor={disabled ? "not-allowed" : undefined}
      _focusWithin={{
        borderColor: invalid ? "red.500" : "primary.500",
        boxShadow: invalid
          ? "0 0 0 1px var(--chakra-colors-red-500)"
          : "0 0 0 1px var(--chakra-colors-primary-500)",
      }}
      {...groupProps}
    >
      {startAddon && <Addon side="start">{startAddon}</Addon>}

      <Input
        id={name}
        name={name}
        type={type}
        disabled={disabled}
        variant="outline"
        border="none"
        borderRadius="0"
        flex="1"
        minW="0"
        bg="transparent"
        _focus={{ outline: "none", boxShadow: "none" }}
        _focusVisible={{ outline: "none", boxShadow: "none" }}
        {...registration}
        {...inputProps}
      />

      {endAddon && <Addon side="end">{endAddon}</Addon>}
    </Flex>
  );
}

export default BaseInputGroup;
