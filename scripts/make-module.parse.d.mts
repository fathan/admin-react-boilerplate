/** Bagian yang dipakai aplikasi. Isinya di `make-module.parse.mjs`. */
export class UsageError extends Error {}

export const DEFAULT_FIELDS: string[];
export const FIRST_SECTION: string;
export const toSingular: (plural: string) => string;
export const parseName: (input?: string) => { plural: string; singular: string; Plural: string; Singular: string };
export const parseFields: (inputs: string[]) => { name: string; type: string; label: string; section?: string }[];
export const parseGroup: (group?: string) => string;
export const listPlaces: (inputs: string[]) => { index: number; isInList: boolean; path: string }[];
export const getInsertPosition: (current: string[], added: string[], after?: string) => number;
export const insertFields: (current: string[], added: string[], after?: string) => string[];
