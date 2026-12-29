// Membuat satu modul CRUD lengkap. Cara pakai: npm run make:module
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describeTypes, FIELD_TYPES, getRelationName, OPTION_TYPES, UNIQUE_TYPES } from "./make-module.fields.mjs";
import { getTemplates } from "./make-module.templates.mjs";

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
  aturan  optional = boleh kosong
          unique   = tidak boleh kembar, untuk ${UNIQUE_TYPES.join(", ")}

Tipe. Tanpa tipe berarti text.
${describeTypes()}

  ${OPTION_TYPES.join(", ")} butuh daftar pilihan: level:select:low/high
  relation butuh nama modulnya: category_id:relation:categories
  Jika yang ditampilkan bukan field name: post_id:relation:posts/title

  Field pertama menjadi judul data, jadi harus text dan wajib diisi.
  Tanpa field: ${DEFAULT_FIELDS.join(" ")}

Pilihan, ditulis di akhir setelah "--":
  -- --group=Sales          simpan halamannya di src/pages/cms/Sales. Alamat dan menunya tidak berubah.
  -- --group=Sales/Retail   kedalamannya bebas.
  -- --overwrite            ganti modul yang sudah ada.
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

/** `categories` atau `posts/title` menjadi modul dan field yang ditampilkan. */
const parseRelation = (name, text = "", fail) => {
  const [module, labelKey = "name", ...rest] = text.split("/");
  if (!/^[a-z][a-z0-9_]*_id$/.test(name)) fail("nama field relation harus berakhiran _id, mis. category_id.");
  if (rest.length || !/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(module) || !/^[a-z][a-z0-9_]*$/.test(labelKey)) {
    fail(`tulis nama modulnya, mis. ${name}:relation:categories.`);
  }
  return { module, labelKey };
};

export const parseFields = (inputs) => {
  const fields = (inputs.length ? inputs : DEFAULT_FIELDS).map((input) => {
    const [name, type = "text", ...rules] = input.split(":");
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

/**
 * Tolak folder yang hanya berbeda huruf besar kecil dari yang sudah ada. Windows dan macOS menganggapnya sama, tetapi
 * impornya gagal saat di-build di Linux.
 */
const checkFolderCase = (root, pagesPath) => {
  let folder = "src";
  for (const name of pagesPath.split("/")) {
    if (!existsSync(join(root, folder))) return;
    const names = readdirSync(join(root, folder));
    const similar = names.find((other) => other.toLowerCase() === name.toLowerCase());
    if (similar && !names.includes(name)) {
      throw new UsageError(`Folder ${folder}/${similar} sudah ada. Tulis "${similar}", bukan "${name}".`);
    }
    folder += `/${name}`;
  }
};

/** Pisahkan nama modul dan field dari pilihannya. */
export const parseArgs = (argv, env = {}) => {
  const options = argv.filter((arg) => arg.startsWith("-"));
  if (options.includes("--group") || options.includes("--group=")) {
    throw new UsageError("Tulis nama grupnya setelah tanda sama dengan, mis. --group=Sales.");
  }
  const unknown = options.find((arg) => arg !== "--overwrite" && !arg.startsWith("--group="));
  if (unknown) throw new UsageError(`Pilihan "${unknown}" tidak dikenal.`);

  // Tanpa "--" di depannya, npm menyimpan pilihan ini sebagai konfigurasi
  return {
    args: argv.filter((arg) => !arg.startsWith("-")),
    group: options.find((arg) => arg.startsWith("--group="))?.slice("--group=".length) ?? env.npm_config_group,
    isOverwrite: options.includes("--overwrite") || env.npm_config_overwrite === "true",
  };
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

/** Modul yang dituju field `relation` harus sudah ada, karena namanya diambil dari sana. */
const checkRelations = (root, plural, fields) => {
  fields.forEach(({ name, relation }) => {
    if (!relation) return;
    const { module, labelKey } = relation;
    const fail = (reason) => {
      throw new UsageError(`Field "${name}": ${reason}`);
    };

    if (module === plural) fail("relasi ke modulnya sendiri belum didukung.");
    const mockFile = join(root, `src/mocks/${module}.ts`);
    const mock = existsSync(mockFile) ? readFileSync(mockFile, "utf8") : "";
    const typeFile = mock.match(/import type \{ (\w+) \} from "@\/(types\/[\w.-]+)"/);
    if (!typeFile || !mock.includes(`export const ${toCamel(module)}Mock = createMockCrud`)) {
      fail(`modul ${module} belum ada. Buat dulu dengan make:module.`);
    }

    const types = readFileSync(join(root, `src/${typeFile[2]}.ts`), "utf8");
    const itemType = types.match(new RegExp(`interface ${typeFile[1]} \\{([^}]*)`))?.[1] ?? "";
    if (!new RegExp(`^\\s*${labelKey}: string;`, "m").test(itemType)) {
      fail(`modul ${module} tidak punya field teks "${labelKey}". Tulis field yang ditampilkan, mis. ${name}:relation:${module}/title.`);
    }
  });
};

/** Hitung semua perubahan tanpa menulis apa pun. */
export const planModule = (root, nameInput, fieldInputs = [], groupInput) => {
  const names = parseName(nameInput);
  const fields = parseFields(fieldInputs);
  checkRelations(root, names.plural, fields);
  const group = parseGroup(groupInput);
  const pagesPath = ["pages/cms", group, names.Plural].filter(Boolean).join("/");
  const read = (file) => readFileSync(join(root, file), "utf8");

  checkFolderCase(root, pagesPath);

  const routeFile = `src/routes/private/${names.plural}.routes.tsx`;
  // Route lama bisa memakai nama lain, mis. `mediasRoutes`; pertahankan supaya pendaftarannya tetap cocok
  const routes =
    (existsSync(join(root, routeFile)) && read(routeFile).match(/export const (\w+)/)?.[1]) ||
    `${names.camelPlural}Routes`;

  // Mengganti modul di lokasi lain akan meninggalkan halaman lamanya tanpa route
  const currentPath =
    existsSync(join(root, routeFile)) &&
    read(routeFile).match(new RegExp(`@/(pages/cms/(?:[\\w-]+/)*${names.Plural})["\']`))?.[1];
  if (currentPath && currentPath !== pagesPath) {
    throw new UsageError(
      `Modul ${names.plural} sudah ada di src/${currentPath}, jadi tidak ada yang diubah.\n` +
        "Pakai grup yang sama, atau pindahkan dulu foldernya dan ubah alamat impornya di route dan test."
    );
  }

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

  const files = getTemplates({ ...names, fields, routes, mock, routeFile, pagesPath });
  return { names, pagesPath, files, edits, existing: Object.keys(files).filter((file) => existsSync(join(root, file))) };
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

export const makeModule = (root, args, { isOverwrite = false, group } = {}) => {
  const [name, ...fields] = args;
  const plan = planModule(root, name, fields, group);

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
  const argv = process.argv.slice(2);
  if (argv.includes("--help") || !argv.some((arg) => !arg.startsWith("-"))) {
    console.log(HELP);
    return;
  }

  const { args, ...options } = parseArgs(argv, process.env);
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const { names: result, pagesPath, files, edits, existing } = makeModule(root, args, options);

  Object.keys(files).forEach((file) => console.log(`${existing.includes(file) ? "ganti " : "buat  "} ${file}`));
  Object.keys(edits).forEach((file) => console.log(`daftar ${file}`));
  console.log(`
Modul ${result.pluralLabel} siap di http://localhost:5175/${result.plural}
Endpoint: /cms/${result.plural} (ubah di src/services/${result.singular}.service.ts)
Test:     npx vitest run src/${pagesPath}`);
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
