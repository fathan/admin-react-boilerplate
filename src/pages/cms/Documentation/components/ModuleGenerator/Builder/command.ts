import {
  DEFAULT_FORM_COLUMNS,
  FIELD_TYPES,
  FORM_COLUMNS,
  getFieldWidth,
  type FieldWidth,
} from "../../../../../../../scripts/make-module.fields.mjs";
import {
  DEFAULT_FIELDS,
  FIRST_SECTION,
  parseFields,
  parseGroup,
  parseName,
  toSingular,
} from "../../../../../../../scripts/make-module.parse.mjs";

export { DEFAULT_FIELDS, DEFAULT_FORM_COLUMNS, FIELD_TYPES, FORM_COLUMNS, getFieldWidth };

const PREFIX = "npm run make:module";

export interface BuilderField {
  /** Hanya untuk `key` di daftar, tidak ikut ke perintahnya. */
  id: number;
  name: string;
  type: string;
  /** Pilihan dipisah koma, untuk tipe seperti `select`. */
  options: string;
  /** Modul tujuan `relation`, dan field yang ditampilkan jika bukan `name`. */
  module: string;
  labelKey: string;
  isOptional: boolean;
  isUnique: boolean;
  /** Lebar di form. Kosong berarti mengikuti tipenya. */
  width: "" | FieldWidth;
  /** Judul bagian yang dimulai di field ini. `null` berarti melanjutkan bagian sebelumnya. */
  section: string | null;
}

export interface BuilderState {
  name: string;
  /** Kosong berarti ditebak dari nama jamaknya. */
  singular: string;
  fields: BuilderField[];
  group: string;
  parent: string;
  isHidden: boolean;
  idType: "" | "number" | "uuid";
  isClientTable: boolean;
  /** Jumlah kolom form. */
  columns: number;
  /** Tampilkan bagian di dalam tab. */
  isTabbed: boolean;
}

export const EMPTY_STATE: BuilderState = {
  name: "",
  singular: "",
  fields: [],
  group: "",
  parent: "",
  isHidden: false,
  idType: "",
  isClientTable: false,
  columns: DEFAULT_FORM_COLUMNS,
  isTabbed: false,
};

let lastId = 0;
export const createField = (values: Partial<BuilderField> = {}): BuilderField => ({
  name: "",
  type: "text",
  options: "",
  module: "",
  labelKey: "",
  isOptional: false,
  isUnique: false,
  width: "",
  section: null,
  ...values,
  id: (lastId += 1),
});

/** "Blog Posts" menjadi `blog-posts`. Tanda hubung di ujung dibiarkan, karena mungkin masih diketik. */
export const toSlug = (text: string, separator: "-" | "_" = "-") =>
  text
    .toLowerCase()
    .replace(/[\s_-]+/g, separator)
    .replace(separator === "-" ? /[^a-z0-9-]/g : /[^a-z0-9_]/g, "");

const splitOptions = (options: string) =>
  options
    .split(/[,/]/)
    .map((option) => toSlug(option.trim()))
    .filter(Boolean);

/** Yang tidak berlaku untuk tipenya tidak ditulis, mis. sisa isian dari tipe sebelumnya. */
export const toFieldText = ({ name, type, options, module, labelKey, isOptional, isUnique, width }: BuilderField) => {
  const { takes, canBeUnique, hasNoRules } = FIELD_TYPES[type]!;
  return [
    name,
    type,
    takes === "options" && splitOptions(options).join("/"),
    takes === "relation" && [module, labelKey].filter(Boolean).join("/"),
    !hasNoRules && isOptional && "optional",
    canBeUnique && isUnique && "unique",
    width || undefined,
  ]
    // Teks kosong dipertahankan, supaya pilihan atau modul yang belum diisi ketahuan saat diperiksa
    .filter((part) => typeof part === "string")
    .join(":");
};

export const hasSections = ({ fields }: Pick<BuilderState, "fields">) => fields.some(({ section }) => section !== null);

const toFieldTexts = (fields: BuilderField[]) =>
  fields.flatMap((field) => [...(field.section === null ? [] : [`section=${toSlug(field.section.trim())}`]), toFieldText(field)]);

/** Field per bagian untuk pratinjau, dengan judul yang sama seperti hasilnya. */
export const groupFields = (fields: BuilderField[]) => {
  const groups: { title?: string; fields: BuilderField[] }[] = [];
  const toTitle = (name: string) => name.charAt(0).toUpperCase() + name.slice(1).replace(/-/g, " ");
  fields.forEach((field) => {
    const last = groups[groups.length - 1];
    if (last && field.section === null) last.fields.push(field);
    else groups.push({ title: hasSections({ fields }) ? toTitle(toSlug((field.section ?? FIRST_SECTION).trim())) : undefined, fields: [field] });
  });
  return groups;
};

const getModuleText = ({ name, singular }: BuilderState) =>
  singular && singular !== toSingular(name) ? `${name}/${singular}` : name;

const getOptionTexts = ({ group, parent, isHidden, idType, isClientTable, columns, isTabbed, fields }: BuilderState) =>
  [
    parent ? `--parent=${parent}` : group && `--group=${group}`,
    // Modul di dalam modul lain memang tidak punya menu
    isHidden && !parent && "--no-menu",
    isClientTable && "--table=client",
    columns !== DEFAULT_FORM_COLUMNS && `--columns=${columns}`,
    isTabbed && hasSections({ fields }) && "--tabs",
    idType && `--id=${idType}`,
  ].filter((text): text is string => !!text);

export const buildCommand = (state: BuilderState) => {
  const options = getOptionTexts(state);
  return [PREFIX, getModuleText(state), ...toFieldTexts(state.fields), ...(options.length ? ["--", ...options] : [])].join(" ");
};

/** Kebalikan `buildCommand`, untuk memulai dari contoh. */
export const parseCommand = (command: string): BuilderState => {
  const parts = command.replace(PREFIX, "").trim().split(/\s+/);
  const [name = "", singular = ""] = (parts[0] ?? "").split("/");
  let nextSection: string | null = null;
  const getOption = (option: string) =>
    parts.find((part) => part.startsWith(`--${option}=`))?.slice(option.length + 3) ?? "";

  return {
    name,
    singular,
    group: getOption("group"),
    parent: getOption("parent"),
    isHidden: parts.includes("--no-menu"),
    idType: getOption("id") as BuilderState["idType"],
    isClientTable: getOption("table") === "client",
    columns: Number(getOption("columns") || DEFAULT_FORM_COLUMNS),
    isTabbed: parts.includes("--tabs"),
    fields: parts
      .slice(1)
      .filter((part) => !part.startsWith("--"))
      .flatMap((part) => {
        if (part.startsWith("section=")) {
          nextSection = part.slice("section=".length).replace(/-/g, " ");
          return [];
        }
        const section = nextSection;
        nextSection = null;
        const [fieldName = "", type = "text", ...rules] = part.split(":");
        const { takes } = FIELD_TYPES[type]!;
        const value = takes ? rules.shift() ?? "" : "";
        const [module = "", labelKey = ""] = takes === "relation" ? value.split("/") : [];
        return createField({
          name: fieldName,
          type,
          options: takes === "options" ? value.split("/").join(", ") : "",
          module,
          labelKey,
          isOptional: rules.includes("optional"),
          isUnique: rules.includes("unique"),
          width: (["single", "wide", "full"] as const).find((width) => rules.includes(width)) ?? "",
          section,
        });
      }),
  };
};

const getError = (check: () => unknown) => {
  try {
    check();
    return undefined;
  } catch (error) {
    // Awalan `Field "...":` tidak diperlukan, karena pesannya sudah tampil di field-nya
    const message = (error as Error).message.replace(/^Field "[^"]*": /, "");
    return message.charAt(0).toUpperCase() + message.slice(1);
  }
};

export interface BuilderErrors {
  name?: string;
  parent?: string;
  group?: string;
  /** Per `id` field. */
  fields: Record<number, string>;
  /** Masalah antar field, mis. nama yang kembar. */
  general?: string;
}

/** Diperiksa oleh kode yang sama dengan `make:module`. Keberadaan modul lain baru diperiksa saat perintahnya dijalankan. */
export const getErrors = (state: BuilderState): BuilderErrors => {
  const fields: Record<number, string> = {};
  state.fields.forEach((field) => {
    const error = field.name
      ? // Field pertama punya syarat sendiri, jadi field lain diperiksa di belakang field contoh
        getError(() => parseFields(["contoh_judul", toFieldText(field)]))
      : "Isi nama field-nya.";
    if (error) fields[field.id] = error;
    if (field.section !== null && !toSlug(field.section.trim())) fields[field.id] = "Isi judul bagiannya.";
  });

  const parentKey = state.parent && `${toSingular(state.parent).replace(/-/g, "_")}_id`;
  const parentField = state.fields.find(({ name }) => name && name === parentKey);
  if (parentField) fields[parentField.id] = "Tidak perlu ditulis, karena induknya sudah diketahui dari alamatnya.";

  return {
    name: state.name ? getError(() => parseName(getModuleText(state))) : "Isi nama modulnya.",
    parent:
      state.parent && state.parent === state.name
        ? "Modul tidak bisa menjadi induk dirinya sendiri."
        : state.parent
          ? getError(() => parseName(state.parent))
          : undefined,
    group: getError(() => parseGroup(state.group)),
    fields,
    general:
      Object.keys(fields).length === 0 && state.fields.length > 0
        ? getError(() => parseFields(toFieldTexts(state.fields)))
        : undefined,
  };
};

export const hasErrors = ({ fields, ...others }: BuilderErrors) =>
  Object.keys(fields).length > 0 || Object.values(others).some(Boolean);

/** Letak hasilnya, seperti yang akan dibuat generator. */
export const getResult = (state: BuilderState) => {
  const { plural, singular, Plural } = parseName(getModuleText(state));
  const { parent, group } = state;
  return {
    folder: parent
      ? `src/pages/cms/.../${parseName(parent).Plural}/Detail/tabs/${Plural}`
      : ["src/pages/cms", parseGroup(group), Plural].filter(Boolean).join("/"),
    address: parent ? `/${parent}/detail/:id/${plural}` : `/${plural}`,
    endpoint: parent ? `/cms/${parent}/:id/${plural}` : `/cms/${plural}`,
    service: `src/services/${singular}.service.ts`,
  };
};
