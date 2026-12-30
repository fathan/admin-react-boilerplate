// Membuat satu modul CRUD lengkap. Cara pakai: npm run make:module
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { DEFAULT_ID_TYPE } from "./make-module.config.mjs";
import { DEFAULT_FORM_COLUMNS, describeTypes, FORM_COLUMNS, getRelationName, OPTION_TYPES, UNIQUE_TYPES } from "./make-module.fields.mjs";
import { DEFAULT_FIELDS, flattenFields, parseFields, parseGroup, parseName, toCamel, UsageError } from "./make-module.parse.mjs";
import { detailLayoutFile, getTemplates } from "./make-module.templates.mjs";

export { parseFields, parseGroup, parseName, toSingular, UsageError } from "./make-module.parse.mjs";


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
  bagian  tulis section=judul sebelum field pertamanya: name:text section=contact email:email phone:phone
  tab     tulis tab=judul. Boleh berisi beberapa bagian: tab=contact section=office phone:phone section=home city:text
  daftar  tulis list=nama sebelum isi barisnya, sampai penanda berikutnya. Barisnya bisa ditambah dan dihapus:
          number:text list=items product:text qty:number      (minimal satu baris, kecuali list=items:optional)
  lebar   full = selebar form, wide = dua kolom, single = satu kolom. Ditulis seperti aturan: notes:text:full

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
  -- --no-menu              tidak tampil di sidebar dan pencarian. Izinnya tetap berlaku.
  -- --parent=projects      jadikan tab di halaman detail projects. Otomatis tanpa menu.
  -- --id=uuid              id berupa UUID. Bawaannya ${DEFAULT_ID_TYPE}, diatur di scripts/make-module.config.mjs.
  -- --table=client         ambil semua data sekaligus, lalu cari, saring, dan urutkan di browser. Bawaannya server.
  -- --columns=3            jumlah kolom form: 1, 2, atau 3. Bawaannya ${DEFAULT_FORM_COLUMNS}. Di ponsel selalu satu kolom.
  -- --tabs                 tampilkan tiap bagian (section=...) di dalam tab, bukan berurutan.
  -- --detail=tabs          halaman detail memakai tab yang bisa diklik. Bawaannya stacked, berurutan ke bawah.
  -- --overwrite            ganti modul yang sudah ada.
`;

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

const ID_TYPES = ["number", "uuid"];
const TABLE_TYPES = ["server", "client"];
const DETAIL_TYPES = ["stacked", "tabs"];
/** Pilihan yang butuh isi, beserta contohnya. */
const VALUE_OPTIONS = { group: "Sales", parent: "projects", id: "uuid", table: "client", columns: "3", detail: "tabs" };

/** Pisahkan nama modul dan field dari pilihannya. */
export const parseArgs = (argv, env = {}) => {
  const options = argv.filter((arg) => arg.startsWith("-"));
  const values = {};
  options.forEach((option) => {
    if (["--overwrite", "--no-menu", "--tabs"].includes(option)) return;
    const [, name, value] = option.match(/^--([a-z]+)(?:=(.*))?$/) ?? [];
    if (!Object.hasOwn(VALUE_OPTIONS, name ?? "")) throw new UsageError(`Pilihan "${option}" tidak dikenal.`);
    if (!value) throw new UsageError(`Tulis isinya setelah tanda sama dengan, mis. --${name}=${VALUE_OPTIONS[name]}.`);
    values[name] = value;
  });

  // Tanpa "--" di depannya, npm menyimpan pilihan ini sebagai konfigurasi. `--no-menu` menjadi `menu` yang kosong.
  return {
    args: argv.filter((arg) => !arg.startsWith("-")),
    group: values.group ?? env.npm_config_group,
    parent: values.parent ?? env.npm_config_parent,
    idType: values.id ?? env.npm_config_id,
    table: values.table ?? env.npm_config_table,
    columns: values.columns ?? env.npm_config_columns,
    detail: values.detail ?? env.npm_config_detail,
    isHidden: options.includes("--no-menu") || env.npm_config_menu === "" || env.npm_config_menu === "false",
    isTabbed: options.includes("--tabs") || env.npm_config_tabs === "true",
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

    if (/^\s*parentKey: /m.test(mock)) {
      fail(`modul ${module} berada di dalam modul lain, jadi pilihannya tidak bisa diambil tanpa induknya.`);
    }

    const types = readFileSync(join(root, `src/${typeFile[2]}.ts`), "utf8");
    const itemType = types.match(new RegExp(`interface ${typeFile[1]} \\{([^}]*)`))?.[1] ?? "";
    relation.idType = /^\s*id: string;/m.test(itemType) ? "uuid" : "number";
    if (!new RegExp(`^\\s*${labelKey}: string;`, "m").test(itemType)) {
      fail(`modul ${module} tidak punya field teks "${labelKey}". Tulis field yang ditampilkan, mis. ${name}:relation:${module}/title.`);
    }
  });
};

const DETAIL_ROUTE = /^([ \t]*)\{ path: "detail\/:id", lazy: lazyPage\(\(\) => import\("(@\/[\w/-]+)\/Detail"\)\) \},$/m;

/** Kumpulkan yang dibutuhkan dari modul induk, dan pastikan bentuknya masih dikenali. */
export const readParent = (root, plural) => {
  const fail = (reason) => {
    throw new UsageError(`Induk "${plural}": ${reason}`);
  };
  const read = (file) => (existsSync(join(root, file)) ? readFileSync(join(root, file), "utf8").replace(/\r\n/g, "\n") : "");

  const { camelPlural } = parseName(plural);
  const routeFile = `src/routes/private/${plural}.routes.tsx`;
  const route = read(routeFile);
  const hooks = read(`src/hooks/api/${plural}/index.ts`);
  const Singular = hooks.match(/useDetail: use(\w+)Detail,/)?.[1];
  const singular = hooks.match(/@\/services\/([\w-]+)\.service"/)?.[1];
  const label = hooks.match(/label: \["([^"]+)"/)?.[1];
  if (/path: "detail\/:id\//.test(route) && /TabRoute = \{/.test(route)) {
    fail("sudah berada di dalam modul lain. Modul bertingkat hanya satu tingkat; hubungkan dengan field relation.");
  }
  if (!route || !Singular || !singular || !label) fail("modulnya belum ada. Buat dulu dengan make:module.");

  const itemType = read(`src/types/${singular}.types.ts`).match(new RegExp(`interface ${Singular} \\{([^}]*)`))?.[1] ?? "";
  const idType = itemType.match(/^\s*id: (number|string);/m)?.[1];
  const titleKey = [...itemType.matchAll(/^\s*(\w+): string;/gm)].map(([, name]) => name).find((name) => name !== "id");
  if (!idType || !titleKey) fail(`isi src/types/${singular}.types.ts tidak dikenali.`);

  const pagesPath = route.match(DETAIL_ROUTE)?.[2] ?? route.match(/import\("(@\/[\w/-]+)\/Detail\/Layout"\)/)?.[1];
  if (!pagesPath) {
    fail(`baris route "detail/:id" di ${routeFile} sudah diubah, jadi tab tidak bisa dipasang. Kembalikan ke bentuk aslinya.`);
  }

  return {
    plural,
    Singular,
    camelSingular: Singular.charAt(0).toLowerCase() + Singular.slice(1),
    label,
    titleKey,
    idType: idType === "string" ? "uuid" : "number",
    key: `${singular.replace(/-/g, "_")}_id`,
    pagesPath: pagesPath.slice(2),
    routeFile,
    routes: route.match(/export const (\w+)/)?.[1] ?? `${camelPlural}Routes`,
  };
};

/** Catatan perintah pembuat modul, disimpan bersama halamannya. Dibaca oleh `add:field`. */
export const RECORD_FILE = "module.json";

const getRecord = (nameInput, fieldInputs, { group, parent, isHidden, idType = DEFAULT_ID_TYPE, table, columns, isTabbed, detail }) => {
  const options = [
    group && `--group=${parseGroup(group)}`,
    parent && `--parent=${parent}`,
    isHidden && "--no-menu",
    // Selalu ditulis, karena bawaannya bisa diganti di make-module.config.mjs
    `--id=${idType}`,
    table && `--table=${table}`,
    columns && `--columns=${columns}`,
    isTabbed && "--tabs",
    detail && `--detail=${detail}`,
  ].filter(Boolean);
  const fields = fieldInputs.length ? fieldInputs : DEFAULT_FIELDS;
  return `${JSON.stringify({ command: ["npm run make:module", nameInput, ...fields, "--", ...options].join(" ") }, null, 2)}\n`;
};

/** Periksa isian dan hitung semua file modul, tanpa pendaftarannya. */
export const renderModule = (root, nameInput, fieldInputs = [], options = {}) => {
  const { idType = DEFAULT_ID_TYPE, table = "server", detail = "stacked" } = options;
  if (!ID_TYPES.includes(idType)) throw new UsageError(`Jenis id "${idType}" tidak dikenal. Pakai ${ID_TYPES.join(" atau ")}.`);
  if (!TABLE_TYPES.includes(table)) throw new UsageError(`Jenis tabel "${table}" tidak dikenal. Pakai ${TABLE_TYPES.join(" atau ")}.`);
  if (!DETAIL_TYPES.includes(detail)) {
    throw new UsageError(`Tampilan detail "${detail}" tidak dikenal. Pakai ${DETAIL_TYPES.join(" atau ")}.`);
  }
  const columns = Number(options.columns ?? DEFAULT_FORM_COLUMNS);
  if (!FORM_COLUMNS.includes(columns)) {
    throw new UsageError(`Jumlah kolom "${options.columns}" tidak dikenal. Pakai ${FORM_COLUMNS.join(", ")}.`);
  }
  if (options.parent && options.group) {
    throw new UsageError("Pilih salah satu: modul dengan --parent selalu disimpan di folder induknya, jadi --group tidak dipakai.");
  }
  const names = parseName(nameInput);
  const fields = parseFields(fieldInputs);
  if (options.isTabbed && fields.some(({ tab }) => tab)) {
    throw new UsageError("--tabs tidak perlu ditulis, karena tab-nya sudah ditentukan dengan tab=judul.");
  }
  if (options.isTabbed && !fields.some(({ section, type }) => section || type === "list")) {
    throw new UsageError("--tabs butuh bagian. Tulis section=judul sebelum field pertama tiap tab, mis. section=contact.");
  }
  if (detail === "tabs" && !fields.some(({ tab, section, type }) => tab || section || type === "list")) {
    throw new UsageError("--detail=tabs butuh tab, bagian, atau daftar. Tulis tab=judul atau section=judul di antara field-nya.");
  }
  checkRelations(root, names.plural, flattenFields(fields));
  const parent = options.parent ? readParent(root, options.parent) : undefined;
  if (parent?.plural === names.plural) throw new UsageError("Modul tidak bisa menjadi induk dirinya sendiri.");
  const parentClash = parent && fields.find((field) => [field.name, field.relation && getRelationName(field)].includes(parent.key));
  if (parentClash) throw new UsageError(`Field "${parentClash.name}" tidak perlu ditulis, karena induknya sudah diketahui dari alamatnya.`);
  const pagesPath = parent
    ? `${parent.pagesPath}/Detail/tabs/${names.Plural}`
    : ["pages/cms", parseGroup(options.group), names.Plural].filter(Boolean).join("/");

  checkFolderCase(root, pagesPath);

  const routeFile = `src/routes/private/${names.plural}.routes.tsx`;
  // Route lama bisa memakai nama lain, mis. `mediasRoutes`; pertahankan supaya pendaftarannya tetap cocok
  const routes =
    (existsSync(join(root, routeFile)) && readFileSync(join(root, routeFile), "utf8").match(/export const (\w+)/)?.[1]) ||
    `${names.camelPlural}Routes`;
  const mock = `${names.camelPlural}Mock`;

  const files = {
    ...getTemplates({ ...names, fields, routes, mock, routeFile, pagesPath, idType, parent, isClientTable: table === "client", columns, isTabbed: !!options.isTabbed, isDetailTabbed: detail === "tabs" }),
    [`src/${pagesPath}/${RECORD_FILE}`]: getRecord(nameInput, fieldInputs, options),
  };
  return { names, fields, files, routeFile, routes, mock, pagesPath, parent };
};

/** Hitung semua perubahan tanpa menulis apa pun. */
export const planModule = (root, nameInput, fieldInputs = [], options = {}) => {
  const { names, files, routeFile, routes, mock, pagesPath, parent } = renderModule(root, nameInput, fieldInputs, options);
  const { isHidden = false } = options;
  const read = (file) => readFileSync(join(root, file), "utf8");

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

  if (existsSync(join(root, routeFile)) && read(routeFile).includes('/Detail/Layout"')) {
    throw new UsageError(
      `Modul ${names.plural} punya modul lain sebagai tab, jadi tidak bisa dibuat ulang: tab-nya akan terlepas dari route.\n` +
        "Ubah filenya langsung."
    );
  }

  const edits = {};
  const edit = (file, isRegistered, change) => {
    const source = read(file);
    const lineBreak = source.includes("\r\n") ? "\r\n" : "\n";
    const text = source.replace(/\r\n/g, "\n");
    if (!isRegistered(text)) edits[file] = change(text).replace(/\n/g, lineBreak);
  };

  if (parent) {
    const tabRoute = routes.replace(/Routes$/, "TabRoute");
    edit(
      parent.routeFile,
      (text) => new RegExp(`\\b${routes}\\b`).test(text),
      (text) => {
        // Tab pertama: halaman detail dipindah ke dalam layout, tanpa mengubah halamannya
        const withLayout = text.replace(
          DETAIL_ROUTE,
          (_, space, path) =>
            `${space}{
${space}  path: "detail/:id",
${space}  lazy: lazyPage(() => import("${path}/Detail/Layout")),
${space}  children: [
${space}    { index: true, lazy: lazyPage(() => import("${path}/Detail")) },
${space}    // make:module menambahkan tab di atas baris ini
${space}  ],
${space}},
${space}// make:module menambahkan halaman dari tab di atas baris ini`
        );
        const withTab = insertAtMarker(withLayout, parent.routeFile, `${tabRoute},`);
        const withPages = insertAtMarker(withTab, parent.routeFile, `${routes},`, 1);
        return withPages.replace(/^import .* from "\.\.\/lazyPage";\n(?:import .* from "\.\/.*\n)*/m, (imports) => `${imports}import { ${routes}, ${tabRoute} } from "./${names.plural}.routes";\n`);
      }
    );

    const layout = `src/${parent.pagesPath}/Detail/Layout.tsx`;
    const tab = `{ label: "${names.pluralLabel}", path: "${names.plural}", permission: "${names.plural}.view" },`;
    if (existsSync(join(root, layout))) {
      edit(layout, (text) => text.includes(`path: "${names.plural}"`), (text) => insertAtMarker(text, layout, tab));
    } else {
      edits[layout] = insertAtMarker(detailLayoutFile(parent), layout, tab);
    }
  } else {
    const routesIndex = "src/routes/private/index.tsx";
    edit(
      routesIndex,
      (text) => new RegExp(`\\b${routes}\\b`).test(text),
      (text) => {
        const imported = insertAtMarker(text, routesIndex, `import { ${routes} } from "./${names.plural}.routes";`);
        return insertAtMarker(imported, routesIndex, `${routes},`, 1);
      }
    );
  }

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
  const menuPath = parent ? `/${parent.plural}/detail/:id/${names.plural}` : `/${names.plural}`;
  edit(
    menu,
    (text) => text.includes(`path: '${menuPath}'`),
    (text) =>
      insertAtMarker(
        text,
        menu,
        `{\n  icon: Folder,\n  label: '${names.pluralLabel}',\n  path: '${menuPath}',\n  permission: '${names.plural}.view',\n${isHidden || parent ? "  isHidden: true,\n" : ""}},`
      )
  );

  const permissions = "src/config/permissions.ts";
  edit(
    permissions,
    (text) => text.includes(`key: "${names.plural}"`),
    (text) => insertAtMarker(text, permissions, `{ key: "${names.plural}", label: "${names.pluralLabel}", actions: CRUD },`)
  );

  return { names, pagesPath, parent, files, edits, existing: Object.keys(files).filter((file) => existsSync(join(root, file))) };
};

/** File yang isinya belum tersimpan di git, jadi tidak bisa dikembalikan kalau tertimpa. */
export const getUnsavedFiles = (root, files) => {
  try {
    const run = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    const tracked = run("ls-files", "--", ...files).split("\n");
    const changed = run("diff", "HEAD", "--name-only", "--relative", "--", ...files).split("\n");
    return files.filter((file) => !tracked.includes(file) || changed.includes(file));
  } catch {
    return files;
  }
};

export const makeModule = (root, args, { isOverwrite = false, ...options } = {}) => {
  const [name, ...fields] = args;
  const plan = planModule(root, name, fields, options);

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
  const { names: result, pagesPath, parent, files, edits, existing } = makeModule(root, args, options);

  Object.keys(files).forEach((file) => console.log(`${existing.includes(file) ? "ganti " : "buat  "} ${file}`));
  Object.keys(edits).forEach((file) => console.log(`daftar ${file}`));
  const address = parent ? `${parent.plural}/detail/1/${result.plural}` : result.plural;
  const endpoint = parent ? `/cms/${parent.plural}/:id/${result.plural}` : `/cms/${result.plural}`;
  console.log(`
Modul ${result.pluralLabel} siap di http://localhost:5175/${parent?.idType === "uuid" ? address.replace("/1/", "/:id/") : address}
Endpoint: ${endpoint} (ubah di src/services/${result.singular}.service.ts)
Test:     npx vitest run src/${pagesPath}
Tambah field nanti: npm run add:field ${result.plural} nama:tipe`);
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
