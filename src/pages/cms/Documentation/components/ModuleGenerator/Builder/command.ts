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
  getInsertPosition,
  insertFields,
  listPlaces,
  parseFields,
  parseGroup,
  parseName,
  toSingular,
} from "../../../../../../../scripts/make-module.parse.mjs";

export { DEFAULT_FIELDS, DEFAULT_FORM_COLUMNS, FIELD_TYPES, FORM_COLUMNS, getFieldWidth };

const PREFIX = "npm run make:module";
const ADD_PREFIX = "npm run add:field";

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
  /** Nama tab yang dimulai di field ini. */
  tab: string | null;
  /** Nama daftar yang dimulai di field ini. Tidak dipakai bersama `section`. */
  list: string | null;
  /** Daftarnya boleh kosong. */
  isListOptional: boolean;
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
  /** Setiap bagian menjadi tab sendiri. Tidak berlaku jika tab-nya sudah ditentukan di field. */
  isTabbed: boolean;
  /** Halaman detail memakai tab yang bisa diklik. */
  isDetailTabbed: boolean;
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
  isDetailTabbed: false,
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
  tab: null,
  list: null,
  isListOptional: false,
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

export const hasSections = ({ fields }: Pick<BuilderState, "fields">) =>
  fields.some(({ section, list }) => section !== null || list !== null);
export const hasOwnTabs = ({ fields }: Pick<BuilderState, "fields">) => fields.some(({ tab }) => tab !== null);

const toFieldTexts = (fields: BuilderField[]) =>
  fields.flatMap((field) => {
    const { tab, section, list, isListOptional } = field;
    return [
      tab !== null && `tab=${toSlug(tab.trim())}`,
      section !== null && `section=${toSlug(section.trim())}`,
      list !== null && `list=${toSlug(list.trim())}${isListOptional ? ":optional" : ""}`,
      toFieldText(field),
    ].filter((text): text is string => text !== false);
  });

export interface FieldGroup {
  title?: string;
  isList: boolean;
  fields: BuilderField[];
}

/** Field per tab dan per bagian untuk pratinjau, dengan judul yang sama seperti hasilnya. */
export const groupFields = (fields: BuilderField[], isTabbed = false) => {
  const toTitle = (name: string) => {
    const text = toSlug(name.trim()).replace(/-/g, " ");
    return text.charAt(0).toUpperCase() + text.slice(1);
  };
  const usesTabs = hasOwnTabs({ fields });
  const usesSections = fields.some(({ section }) => section !== null);
  const tabs: { title?: string; groups: FieldGroup[] }[] = [];

  fields.forEach((field) => {
    if (!tabs.length || field.tab !== null) {
      tabs.push({ title: usesTabs ? toTitle(field.tab ?? FIRST_SECTION) : undefined, groups: [] });
    }
    const { groups } = tabs[tabs.length - 1]!;
    const isList = field.list !== null;
    if (groups.length && field.section === null && !isList) {
      groups[groups.length - 1]!.fields.push(field);
      return;
    }
    const name = field.list ?? field.section ?? (usesSections && !usesTabs ? FIRST_SECTION : undefined);
    groups.push({ title: name === undefined ? undefined : toTitle(name), isList, fields: [field] });
  });

  if (usesTabs || !isTabbed || !hasSections({ fields })) return tabs;
  return tabs[0]!.groups.map((group) => ({
    title: group.title ?? toTitle(FIRST_SECTION),
    groups: [group.isList ? group : { ...group, title: undefined }],
  }));
};

const getModuleText = ({ name, singular }: BuilderState) =>
  singular && singular !== toSingular(name) ? `${name}/${singular}` : name;

const getOptionTexts = ({ group, parent, isHidden, idType, isClientTable, columns, isTabbed, isDetailTabbed, fields }: BuilderState) =>
  [
    parent ? `--parent=${parent}` : group && `--group=${group}`,
    // Modul di dalam modul lain memang tidak punya menu
    isHidden && !parent && "--no-menu",
    isClientTable && "--table=client",
    columns !== DEFAULT_FORM_COLUMNS && `--columns=${columns}`,
    isTabbed && hasSections({ fields }) && !hasOwnTabs({ fields }) && "--tabs",
    isDetailTabbed && (hasSections({ fields }) || hasOwnTabs({ fields })) && "--detail=tabs",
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
  /** Penanda yang belum bertemu field-nya. */
  let marks: Partial<Pick<BuilderField, "tab" | "section" | "list" | "isListOptional">> = {};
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
    isDetailTabbed: getOption("detail") === "tabs",
    fields: parts
      .slice(1)
      .filter((part) => !part.startsWith("--"))
      .flatMap((part) => {
        const [, kind, text = ""] = part.match(/^(tab|section|list)=(.*)$/) ?? [];
        if (kind) {
          const [title = "", rule] = text.split(":");
          marks = { ...marks, [kind]: title.replace(/-/g, " "), ...(kind === "list" && { isListOptional: rule === "optional" }) };
          return [];
        }
        const started = marks;
        marks = {};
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
          ...started,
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

/** Masalah di setiap field, tanpa melihat field lain. */
const getFieldErrors = (all: BuilderField[], parent: string) => {
  const fields: Record<number, string> = {};
  all.forEach((field) => {
    const error = field.name
      ? // Field pertama punya syarat sendiri, jadi field lain diperiksa di belakang field contoh
        getError(() => parseFields(["contoh_judul", toFieldText(field)]))
      : "Isi nama field-nya.";
    if (error) fields[field.id] = error;
    const isBlank = (text: string | null) => text !== null && !toSlug(text.trim());
    if (isBlank(field.section)) fields[field.id] = "Isi judul bagiannya.";
    if (isBlank(field.list)) fields[field.id] = "Isi nama daftarnya.";
    if (isBlank(field.tab)) fields[field.id] = "Isi nama tab-nya.";
  });

  const parentKey = parent && `${toSingular(parent).replace(/-/g, "_")}_id`;
  const parentField = all.find(({ name }) => name && name === parentKey);
  if (parentField) fields[parentField.id] = "Tidak perlu ditulis, karena induknya sudah diketahui dari alamatnya.";
  return fields;
};

/** Diperiksa oleh kode yang sama dengan `make:module`. Keberadaan modul lain baru diperiksa saat perintahnya dijalankan. */
export const getErrors = (state: BuilderState): BuilderErrors => {
  const fields = getFieldErrors(state.fields, state.parent);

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

// ─── Tambah field ─────────────────────────────────────────────────────────────

/** Tab, bagian, dan daftar baru selalu paling bawah, jadi letaknya tidak bisa dipilih. */
export const hasMarks = (fields: BuilderField[]) =>
  fields.some(({ tab, section, list }) => tab !== null || section !== null || list !== null);

/** Letak yang bisa dipilih untuk `--after`. */
export const getPlaces = (state: BuilderState) => listPlaces(toFieldTexts(state.fields));

const getAfter = (added: BuilderField[], after: string) => (hasMarks(added) ? undefined : after || undefined);

export const buildAddCommand = (
  state: BuilderState,
  added: BuilderField[],
  after: string,
  isDetailTabbed = state.isDetailTabbed
) => {
  const place = added.length ? getAfter(added, after) : undefined;
  const options = [
    place && `--after=${place}`,
    isDetailTabbed !== state.isDetailTabbed && `--detail=${isDetailTabbed ? "tabs" : "stacked"}`,
  ].filter(Boolean);
  return [ADD_PREFIX, state.name, ...toFieldTexts(added), ...(options.length ? ["--", ...options] : [])].join(" ");
};

/** Diperiksa bersama field yang sudah ada, seperti di `add:field`. */
export const getAddErrors = (state: BuilderState, added: BuilderField[], after: string): Pick<BuilderErrors, "fields" | "general"> => {
  const fields = getFieldErrors(added, state.parent);
  return {
    fields,
    general:
      Object.keys(fields).length === 0 && added.length > 0
        ? getError(() => parseFields(insertFields(toFieldTexts(state.fields), toFieldTexts(added), getAfter(added, after))))
        : undefined,
  };
};

/** Susunan modul setelah ditambah, dengan field yang sudah ada tetap di tempatnya. */
export const mergeFields = (state: BuilderState, added: BuilderField[], after: string): BuilderField[] => {
  const current = toFieldTexts(state.fields);
  const position = getInsertPosition(current, toFieldTexts(added), getAfter(added, after));
  const before = listPlaces(current).filter(({ index }) => index < position).length;
  return [...state.fields.slice(0, before), ...added, ...state.fields.slice(before)];
};

/** Baca isi semua `module.json`. Yang rusak dilewati; `add:field` yang menjelaskan masalahnya. */
export const readModules = (files: Record<string, string>): BuilderState[] =>
  Object.values(files)
    .flatMap((text) => {
      try {
        const { command } = JSON.parse(text) as { command?: unknown };
        return typeof command === "string" && command.startsWith(PREFIX) ? [parseCommand(command)] : [];
      } catch {
        return [];
      }
    })
    .filter(({ name, fields }) => name && fields.length > 0)
    .sort((a, b) => a.name.localeCompare(b.name));
