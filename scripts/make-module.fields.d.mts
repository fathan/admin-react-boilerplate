/** Bagian yang dipakai aplikasi. Isinya di `make-module.fields.mjs`. */
export interface FieldTypeInfo {
  group: string;
  about: string;
  takes?: "options" | "relation";
  canBeUnique?: boolean;
  hasNoRules?: boolean;
  isWide?: boolean;
}

export const FIELD_TYPES: Record<string, FieldTypeInfo>;

export type FieldWidth = "single" | "wide" | "full";
export const DEFAULT_FORM_COLUMNS: number;
export const FORM_COLUMNS: number[];
export const getFieldWidth: (field: { type: string; width?: string }) => FieldWidth;
