import { useFieldContext } from "@chakra-ui/react";

/**
 * `id` untuk input. Di dalam `UIFormField` memakai id dari Field, supaya label terhubung
 * ke input. Di luar itu memakai `fallback`.
 */
export const useFieldControlId = (fallback: string) =>
  useFieldContext()?.ids.control ?? fallback;
