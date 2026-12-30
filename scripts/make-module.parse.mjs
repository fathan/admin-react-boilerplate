// Pemeriksaan nama modul dan field. Tidak memakai modul Node, karena dipakai juga oleh halaman Penyusun Perintah di browser.
import { FIELD_TYPES, FIELD_WIDTHS, getRelationName, UNIQUE_TYPES } from "./make-module.fields.mjs";

const RESERVED_FIELDS = ["id", "created_at"];
export const DEFAULT_FIELDS = ["name:text:unique", "description:textarea:optional", "is_active:switch"];

/** Kesalahan pemakaian. Pesannya ditampilkan tanpa stack trace. */
export class UsageError extends Error {}

const words = (text) => text.split(/[-_]/).filter(Boolean);
const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);
const toPascal = (text) => words(text).map(capitalize).join("");
export const toCamel = (text) => {
  const pascal = toPascal(text);
  return pascal.charAt(0).toLowerCase() + pascal.slice(1);
};
/** `blog-posts` menjadi "Blog posts". */
const toLabel = (text) => capitalize(words(text).join(" "));

export const toSingular = (plural) => {
  if (/[^aeiou]ies$/.test(plural)) return plural.replace(/ies$/, "y");
  if (/(ss|sh|ch|x|z)es$/.test(plural)) return plural.replace(/es$/, "");
  if (/[^s]s$/.test(plural)) return plural.replace(/s$/, "");
  return plural;
};

export const parseName = (input = "") => {
  const [plural = "", singular = toSingular(plural), ...rest] = input.split("/");
  if (rest.length || ![plural, singular].every((name) => /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name))) {
    throw new UsageError(`Nama modul "${input}" tidak valid. Pakai huruf kecil dan tanda hubung, mis. blog-posts.`);
  }

  return {
    plural,
    singular,
    Plural: toPascal(plural),
    Singular: toPascal(singular),
    camelPlural: toCamel(plural),
    camelSingular: toCamel(singular),
    pluralLabel: toLabel(plural),
    singularLabel: toLabel(singular),
  };
};

/** `categories` atau `posts/title` menjadi modul dan field yang ditampilkan. */
const parseRelation = (name, text = "", fail) => {
  const [module, labelKey = "name", ...rest] = text.split("/");
  if (!/^[a-z][a-z0-9_]*_id$/.test(name)) fail("nama field relation harus berakhiran _id, mis. category_id.");
  if (rest.length || !/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(module) || !/^[a-z][a-z0-9_]*$/.test(labelKey)) {
    fail(`tulis nama modulnya, mis. ${name}:relation:categories.`);
  }
  return { module, labelKey };
};

const SECTION = "section=";
/** Judul untuk field sebelum bagian pertama. */
export const FIRST_SECTION = "general";

/** Pisahkan `section=...` dari field-nya, dan catat bagian setiap field. */
const readSections = (inputs) => {
  const names = inputs.filter((input) => input.startsWith(SECTION)).map((input) => input.slice(SECTION.length));
  if (!names.length) return inputs.map((input) => ({ input }));

  const wrong = names.find((name) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name));
  if (wrong !== undefined) {
    throw new UsageError(`Nama bagian "${wrong}" tidak valid. Pakai huruf kecil dan tanda hubung, mis. section=contact-info.`);
  }

  let section = FIRST_SECTION;
  const fields = [];
  inputs.forEach((input) => {
    if (input.startsWith(SECTION)) section = input.slice(SECTION.length);
    else fields.push({ input, section: toLabel(section) });
  });

  const used = inputs[0].startsWith(SECTION) ? names : [FIRST_SECTION, ...names];
  const twin = used.find((name, index) => used.indexOf(name) !== index);
  if (twin) throw new UsageError(`Bagian "${twin}" ditulis dua kali. Kumpulkan field-nya di satu tempat.`);
  const empty = used.find((name) => !fields.some((field) => field.section === toLabel(name)));
  if (empty) throw new UsageError(`Bagian "${empty}" belum punya field. Tulis field-nya setelah section=${empty}.`);
  return fields;
};

export const parseFields = (inputs) => {
  const fields = readSections(inputs.length ? inputs : DEFAULT_FIELDS).map(({ input, section }) => {
    const [name, type = "text", ...rest] = input.split(":");
    let rules = rest;
    const fail = (reason) => {
      throw new UsageError(`Field "${input}": ${reason}`);
    };

    if (!/^[a-z][a-z0-9]*(_[a-z0-9]+)*$/.test(name)) fail("nama harus snake_case, mis. published_at.");
    if (RESERVED_FIELDS.includes(name)) fail("nama ini sudah dibuat otomatis.");
    if (!Object.hasOwn(FIELD_TYPES, type)) fail(`tipe harus salah satu dari ${Object.keys(FIELD_TYPES).join(", ")}.`);
    const { takes, hasNoRules } = FIELD_TYPES[type];

    const options = takes === "options" ? (rules.shift() ?? "").split("/") : [];
    if (takes === "options" && !options.every((option) => /^[a-z0-9]+([-_][a-z0-9]+)*$/.test(option))) {
      fail(`isi pilihannya dengan huruf kecil, mis. ${name}:${type}:low/high.`);
    }
    if (new Set(options).size !== options.length) fail("ada pilihan yang kembar.");

    const relation = takes === "relation" ? parseRelation(name, rules.shift(), fail) : undefined;

    // Lebar bukan aturan isinya, jadi berlaku untuk semua tipe
    const widths = rules.filter((rule) => FIELD_WIDTHS.includes(rule));
    if (widths.length > 1) fail(`pilih satu lebar saja: ${FIELD_WIDTHS.join(", ")}.`);
    rules = rules.filter((rule) => !FIELD_WIDTHS.includes(rule));

    const unknown = rules.find((rule) => !["optional", "unique"].includes(rule));
    if (unknown !== undefined) fail(`aturan "${unknown}" tidak dikenal.`);
    if (hasNoRules && rules.length) fail(`${type} tidak memakai aturan.`);
    if (rules.includes("unique") && !UNIQUE_TYPES.includes(type)) fail(`unique hanya untuk ${UNIQUE_TYPES.join(", ")}.`);

    return {
      name,
      type,
      label: toLabel(relation ? getRelationName({ name }) : name.replace(/^is_/, "")),
      isOptional: rules.includes("optional"),
      isUnique: rules.includes("unique"),
      options: options.map((value) => ({ value, label: toLabel(value) })),
      ...(relation && { relation }),
      ...(widths[0] && { width: widths[0] }),
      ...(section && { section }),
    };
  });

  if (fields[0].type !== "text" || fields[0].isOptional) {
    throw new UsageError("Field pertama harus text dan wajib diisi, karena menjadi judul data.");
  }
  const duplicate = fields.find(({ label }, index) => fields.findIndex((field) => field.label === label) !== index);
  if (duplicate) throw new UsageError(`Field "${duplicate.name}" kembar dengan field lain.`);
  const clash = fields.find((field) => field.relation && fields.some(({ name }) => name === getRelationName(field)));
  if (clash) throw new UsageError(`Field "${getRelationName(clash)}" bertabrakan dengan data yang dibawa "${clash.name}".`);

  return fields;
};

/** Folder di dalam `src/pages/cms`, sedalam apa pun, mis. `Sales/Retail`. Kosong berarti tanpa grup. */
export const parseGroup = (group = "") => {
  const path = group.replace(/\\/g, "/").replace(/\/$/, "");
  if (path && !path.split("/").every((name) => /^[A-Za-z][A-Za-z0-9_-]*$/.test(name))) {
    throw new UsageError(
      `Grup "${group}" tidak valid. Pakai nama folder tanpa spasi, dipisah garis miring, mis. --group=Sales/Retail.`
    );
  }
  return path;
};
