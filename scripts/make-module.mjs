// Membuat satu modul CRUD lengkap. Cara pakai: npm run make:module
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { getTemplates } from "./make-module.templates.mjs";

const TYPES = ["text", "textarea", "number", "switch", "date", "select"];
const RESERVED_FIELDS = ["id", "created_at"];
const DEFAULT_FIELDS = ["name:text:unique", "description:textarea:optional", "is_active:switch"];

export const HELP = `
Buat modul CRUD lengkap: tipe, service, hook, API tiruan, halaman, route, menu, izin, dan test.

  npm run make:module <nama-jamak> [field ...]

Contoh:
  npm run make:module products
  npm run make:module products name:text:unique price:number level:select:low/high notes:textarea:optional
  npm run make:module news/news-item          (nama jamak/tunggal, jika bentuk tunggalnya tidak lazim)

Field:  nama_field:tipe:aturan
  tipe    ${TYPES.join(", ")}. Default: text
  select  pilihannya wajib diisi, dipisah garis miring: level:select:low/high
  aturan  optional = boleh kosong, unique = tidak boleh kembar

  Field pertama menjadi judul data, jadi harus text dan wajib diisi.
  Tanpa field: ${DEFAULT_FIELDS.join(" ")}

Tambahkan "-- --overwrite" di akhir untuk mengganti modul yang sudah ada.
`;

/** Kesalahan pemakaian. Pesannya ditampilkan tanpa stack trace. */
export class UsageError extends Error {}

const words = (text) => text.split(/[-_]/).filter(Boolean);
const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);
const toPascal = (text) => words(text).map(capitalize).join("");
const toCamel = (text) => {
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

export const parseFields = (inputs) => {
  const fields = (inputs.length ? inputs : DEFAULT_FIELDS).map((input) => {
    const [name, type = "text", ...rules] = input.split(":");
    const fail = (reason) => {
      throw new UsageError(`Field "${input}": ${reason}`);
    };

    if (!/^[a-z][a-z0-9]*(_[a-z0-9]+)*$/.test(name)) fail("nama harus snake_case, mis. published_at.");
    if (RESERVED_FIELDS.includes(name)) fail("nama ini sudah dibuat otomatis.");
    if (!TYPES.includes(type)) fail(`tipe harus salah satu dari ${TYPES.join(", ")}.`);

    const options = type === "select" ? (rules.shift() ?? "").split("/") : [];
    if (type === "select" && !options.every((option) => /^[a-z0-9]+([-_][a-z0-9]+)*$/.test(option))) {
      fail("isi pilihannya dengan huruf kecil, mis. level:select:low/high.");
    }
    if (new Set(options).size !== options.length) fail("ada pilihan yang kembar.");

    const unknown = rules.find((rule) => !["optional", "unique"].includes(rule));
    if (unknown !== undefined) fail(`aturan "${unknown}" tidak dikenal.`);
    if (type === "switch" && rules.length) fail("switch tidak memakai aturan.");
    if (rules.includes("unique") && type !== "text") fail("unique hanya untuk text.");

    return {
      name,
      type,
      label: toLabel(name.replace(/^is_/, "")),
      isOptional: rules.includes("optional"),
      isUnique: rules.includes("unique"),
      options: options.map((value) => ({ value, label: toLabel(value) })),
    };
  });

  if (fields[0].type !== "text" || fields[0].isOptional) {
    throw new UsageError("Field pertama harus text dan wajib diisi, karena menjadi judul data.");
  }
  const duplicate = fields.find(({ label }, index) => fields.findIndex((field) => field.label === label) !== index);
  if (duplicate) throw new UsageError(`Field "${duplicate.name}" kembar dengan field lain.`);

  return fields;
};

/** Sisipkan `text` di atas penanda `// make:module ...` ke-`position`, dengan indentasi yang sama. */
const insertAtMarker = (source, file, text, position = 0) => {
  const marker = [...source.matchAll(/^([ \t]*)\/\/ make:module .*$/gm)][position];
  if (!marker) throw new UsageError(`Penanda "// make:module" tidak ditemukan di ${file}. Kembalikan dulu penandanya.`);

  const block = text
    .split("\n")
    .map((line) => (line ? marker[1] + line : line))
    .join("\n");
  return `${source.slice(0, marker.index)}${block}\n${source.slice(marker.index)}`;
};

/** Hitung semua perubahan tanpa menulis apa pun. */
export const planModule = (root, nameInput, fieldInputs = []) => {
  const names = parseName(nameInput);
  const fields = parseFields(fieldInputs);
  const read = (file) => readFileSync(join(root, file), "utf8");

  const routeFile = `src/routes/private/${names.plural}.routes.tsx`;
  // Route lama bisa memakai nama lain, mis. `mediasRoutes`; pertahankan supaya pendaftarannya tetap cocok
  const routes =
    (existsSync(join(root, routeFile)) && read(routeFile).match(/export const (\w+)/)?.[1]) ||
    `${names.camelPlural}Routes`;

  const edits = {};
  const edit = (file, isRegistered, change) => {
    const source = read(file);
    const lineBreak = source.includes("\r\n") ? "\r\n" : "\n";
    const text = source.replace(/\r\n/g, "\n");
    if (!isRegistered(text)) edits[file] = change(text).replace(/\n/g, lineBreak);
  };

  const routesIndex = "src/routes/private/index.tsx";
  edit(
    routesIndex,
    (text) => new RegExp(`\\b${routes}\\b`).test(text),
    (text) => {
      const imported = insertAtMarker(text, routesIndex, `import { ${routes} } from "./${names.plural}.routes";`);
      return insertAtMarker(imported, routesIndex, `${routes},`, 1);
    }
  );

  const mock = `${names.camelPlural}Mock`;
  const mockHandlers = "src/mocks/handlers.ts";
  edit(
    mockHandlers,
    (text) => new RegExp(`\\b${mock}\\b`).test(text),
    (text) => {
      const imported = insertAtMarker(text, mockHandlers, `import { ${mock} } from "./${names.plural}";`);
      return insertAtMarker(imported, mockHandlers, `...${mock}.handlers,`, 1);
    }
  );

  const menu = "src/components/layouts/Sidebar/menu.ts";
  edit(
    menu,
    (text) => text.includes(`path: '/${names.plural}'`),
    (text) =>
      insertAtMarker(
        text,
        menu,
        `{\n  icon: Folder,\n  label: '${names.pluralLabel}',\n  path: '/${names.plural}',\n  permission: '${names.plural}.view',\n},`
      )
  );

  const permissions = "src/config/permissions.ts";
  edit(
    permissions,
    (text) => text.includes(`key: "${names.plural}"`),
    (text) => insertAtMarker(text, permissions, `{ key: "${names.plural}", label: "${names.pluralLabel}", actions: CRUD },`)
  );

  const files = getTemplates({ ...names, fields, routes, mock, routeFile });
  return { names, files, edits, existing: Object.keys(files).filter((file) => existsSync(join(root, file))) };
};

/** File yang isinya belum tersimpan di git, jadi tidak bisa dikembalikan kalau tertimpa. */
const getUnsavedFiles = (root, files) => {
  try {
    const run = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    const tracked = run("ls-files", "--", ...files).split("\n");
    const changed = run("diff", "HEAD", "--name-only", "--relative", "--", ...files).split("\n");
    return files.filter((file) => !tracked.includes(file) || changed.includes(file));
  } catch {
    return files;
  }
};

export const makeModule = (root, args, { isOverwrite = false } = {}) => {
  const [name, ...fields] = args;
  const plan = planModule(root, name, fields);

  if (plan.existing.length) {
    const list = (files) => files.map((file) => `  ${file}`).join("\n");
    if (!isOverwrite) {
      throw new UsageError(
        `File ini sudah ada, jadi tidak ada yang diubah:\n${list(plan.existing)}\n\n` +
          'Tambahkan "-- --overwrite" di akhir perintah untuk menggantinya.'
      );
    }
    const unsaved = getUnsavedFiles(root, plan.existing);
    if (unsaved.length) {
      throw new UsageError(
        `File ini belum di-commit dan akan hilang jika ditimpa, jadi tidak ada yang diubah:\n${list(unsaved)}\n\n` +
          "Commit atau hapus dulu filenya."
      );
    }
  }

  for (const [file, content] of Object.entries({ ...plan.files, ...plan.edits })) {
    const target = join(root, file);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
  return plan;
};

const main = () => {
  const args = process.argv.slice(2);
  const names = args.filter((arg) => !arg.startsWith("-"));
  if (!names.length || args.includes("--help")) {
    console.log(HELP);
    return;
  }

  const unknown = args.find((arg) => arg.startsWith("-") && arg !== "--overwrite");
  if (unknown) throw new UsageError(`Pilihan "${unknown}" tidak dikenal.`);

  // Tanpa "--" di depannya, npm menyimpan --overwrite sebagai konfigurasi
  const isOverwrite = args.includes("--overwrite") || process.env.npm_config_overwrite === "true";
  const { names: result, files, edits, existing } = makeModule(join(dirname(fileURLToPath(import.meta.url)), ".."), names, {
    isOverwrite,
  });

  Object.keys(files).forEach((file) => console.log(`${existing.includes(file) ? "ganti " : "buat  "} ${file}`));
  Object.keys(edits).forEach((file) => console.log(`daftar ${file}`));
  console.log(`
Modul ${result.pluralLabel} siap di http://localhost:5175/${result.plural}
Endpoint: /cms/${result.plural} (ubah di src/services/${result.singular}.service.ts)
Test:     npx vitest run src/pages/cms/${result.Plural}`);
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (error) {
    if (!(error instanceof UsageError)) throw error;
    console.error(`\n${error.message}\n`);
    process.exitCode = 1;
  }
}
