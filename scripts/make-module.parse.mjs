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

/** Judul untuk field sebelum bagian atau tab pertama. */
export const FIRST_SECTION = "general";
const MARKERS = { tab: "tab", section: "bagian", list: "daftar" };
const EXAMPLES = { tab: "tab=contact", section: "section=contact-info", list: "list=items" };

/**
 * Pisahkan penanda dari field-nya:
 *
 *   tab=...      membuka tab. Boleh berisi beberapa bagian dan daftar
 *   section=...  membuka bagian berjudul
 *   list=...     field di belakangnya menjadi isi satu baris, sampai penanda berikutnya
 */
const readLayout = (inputs) => {
  const marks = inputs.map((input) => input.match(/^(tab|section|list)=(.*)$/)?.slice(1));
  const has = (kind) => marks.some((mark) => mark?.[0] === kind);

  const place = {
    tab: has("tab") ? toLabel(FIRST_SECTION) : undefined,
    section: has("section") && !has("tab") ? toLabel(FIRST_SECTION) : undefined,
    list: undefined,
  };
  const entries = [];
  // Penanda yang sudah dibuka. Bagian boleh bernama sama selama tab-nya berbeda.
  const opened = new Set(marks[0] ? [] : [`tab|${place.tab}`, `section|${place.tab}|${place.section}`]);
  let waiting = [];
  const refuseEmpty = (kinds) => {
    const empty = waiting.find(([kind]) => kinds.includes(kind));
    if (empty) {
      const [kind, name] = empty;
      throw new UsageError(`${capitalize(MARKERS[kind])} "${name}" belum punya field. Tulis field-nya setelah ${kind}=${name}.`);
    }
  };

  inputs.forEach((input, index) => {
    if (!marks[index]) {
      waiting = [];
      if (place.list) place.list.inputs.push(input);
      else entries.push({ input, tab: place.tab, section: place.section });
      return;
    }

    const [kind, text] = marks[index];
    const [name, ...rules] = kind === "list" ? text.split(":") : [text];
    // Nama daftar menjadi nama field, jadi tidak boleh diawali angka
    if (!(kind === "list" ? /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/ : /^[a-z0-9]+(-[a-z0-9]+)*$/).test(name)) {
      throw new UsageError(`Nama ${MARKERS[kind]} "${name}" tidak valid. Pakai huruf kecil dan tanda hubung, mis. ${EXAMPLES[kind]}.`);
    }
    if (rules.length && rules.join(":") !== "optional") {
      throw new UsageError(`Daftar "${name}": hanya bisa memakai aturan optional, mis. list=${name}:optional.`);
    }
    // Tab yang langsung diikuti bagian atau daftar tidak kosong
    refuseEmpty(kind === "tab" ? ["tab", "section", "list"] : ["section", "list"]);

    const label = toLabel(name);
    if (kind === "tab") Object.assign(place, { tab: label, section: undefined, list: undefined });
    if (kind === "section") Object.assign(place, { section: label, list: undefined });
    if (kind === "list") {
      place.list = { name, isOptional: rules.length > 0, inputs: [], tab: place.tab };
      entries.push({ list: place.list });
    } else {
      const key = kind === "tab" ? `tab|${label}` : `section|${place.tab}|${label}`;
      if (opened.has(key)) {
        throw new UsageError(`${capitalize(MARKERS[kind])} "${name}" ditulis dua kali. Kumpulkan field-nya di satu tempat.`);
      }
      opened.add(key);
    }
    waiting.push([kind, name]);
  });
  refuseEmpty(["tab", "section", "list"]);
  return entries;
};

const parseField = ({ input, tab, section }) => {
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
    ...(tab && { tab }),
  };
};

const refuseDuplicate = (fields) => {
  const duplicate = fields.find(({ label }, index) => fields.findIndex((field) => field.label === label) !== index);
  if (duplicate) throw new UsageError(`Field "${duplicate.name}" kembar dengan field lain.`);
  const clash = fields.find((field) => field.relation && fields.some(({ name }) => name === getRelationName(field)));
  if (clash) throw new UsageError(`Field "${getRelationName(clash)}" bertabrakan dengan data yang dibawa "${clash.name}".`);
};

/** Daftar menjadi satu field bertipe `list`, dengan `items` berisi field untuk setiap barisnya. */
const parseList = ({ name: slug, isOptional, inputs, tab }) => {
  const name = slug.replace(/-/g, "_");
  if (RESERVED_FIELDS.includes(name)) throw new UsageError(`Daftar "${slug}": nama ini sudah dibuat otomatis.`);
  const items = inputs.map((input) => parseField({ input }));
  refuseDuplicate(items);
  const unique = items.find(({ isUnique }) => isUnique);
  if (unique) throw new UsageError(`Field "${unique.name}": unique belum didukung di dalam daftar.`);

  const item = toSingular(slug);
  return {
    name,
    type: "list",
    label: toLabel(slug),
    isOptional,
    isUnique: false,
    options: [],
    items,
    itemName: toCamel(item),
    itemLabel: toLabel(item),
    ...(tab && { tab }),
  };
};

/** Semua field, termasuk yang ada di dalam daftar. */
export const flattenFields = (fields) => fields.flatMap((field) => (field.type === "list" ? field.items : [field]));

export const parseFields = (inputs) => {
  const fields = readLayout(inputs.length ? inputs : DEFAULT_FIELDS).map((entry) =>
    entry.list ? parseList(entry.list) : parseField(entry)
  );

  if (fields[0].type !== "text" || fields[0].isOptional) {
    throw new UsageError("Field pertama harus text dan wajib diisi, karena menjadi judul data.");
  }
  refuseDuplicate(fields);

  // Pilihannya disimpan di satu file dengan nama dari field-nya, mis. STATUS_OPTIONS
  const choices = flattenFields(fields).filter(({ options }) => options.length > 0);
  const twin = choices.find(({ name }, index) => choices.findIndex((field) => field.name === name) !== index);
  if (twin) throw new UsageError(`Field "${twin.name}" dengan pilihan dipakai dua kali. Bedakan namanya, mis. item_${twin.name}.`);

  return fields;
};

const MARKER = /^(tab|section|list)=([^:]*)/;

/** Letak setiap field di dalam perintah. Isi daftar ditulis `items.qty`. */
export const listPlaces = (inputs) => {
  let list = "";
  return inputs.flatMap((input, index) => {
    const [, kind, name] = input.match(MARKER) ?? [];
    if (kind) {
      list = kind === "list" ? `${name.replace(/-/g, "_")}.` : "";
      return [];
    }
    return [{ index, isInList: !!list, path: `${list}${input.split(":")[0]}` }];
  });
};

/** Letak field tambahan di susunan yang lama. */
export const getInsertPosition = (current, added, after) => {
  const places = listPlaces(current);
  if (after) {
    if (added.some((input) => MARKER.test(input))) {
      throw new UsageError("--after tidak bisa dipakai bersama section=, tab=, atau list=, yang selalu ditambahkan paling bawah.");
    }
    const place = places.find(({ path }) => path === after);
    if (!place) throw new UsageError(`Field "${after}" tidak ditemukan. Yang ada: ${places.map(({ path }) => path).join(", ")}.`);
    return place.index + 1;
  }
  if (added[0] && MARKER.test(added[0])) return current.length;
  return places.filter(({ isInList }) => !isInList).pop().index + 1;
};

/** Sisipkan field tambahan ke susunan yang lama. */
export const insertFields = (current, added, after) => {
  const position = getInsertPosition(current, added, after);
  return [...current.slice(0, position), ...added, ...current.slice(position)];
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
