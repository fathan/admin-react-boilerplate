// Menghapus modul hasil make:module. Cara pakai: npm run remove:module
import { existsSync, readdirSync, readFileSync, rmdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { getUnsavedFiles, parseName, readParent, UsageError } from "./make-module.mjs";
import { detailLayoutFile } from "./make-module.templates.mjs";

export const HELP = `
Hapus modul yang dibuat dengan make:module: semua filenya, route, menu, izin, dan API tiruannya.

  npm run remove:module <nama-jamak>                    tampilkan dulu yang akan dihapus
  npm run remove:module <nama-jamak> -- --yes           hapus
  npm run remove:module <nama-jamak> -- --yes --force   hapus juga file yang belum tersimpan di git

Ditolak jika modulnya masih dipakai kode lain, mis. sebagai tujuan field relation atau induk modul lain.
`;

const ROUTES = "src/routes/private";
const ROUTES_INDEX = `${ROUTES}/index.tsx`;
const HANDLERS = "src/mocks/handlers.ts";
const MENU = "src/components/layouts/Sidebar/menu.ts";
const PERMISSIONS = "src/config/permissions.ts";

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
const list = (items) => items.map((item) => `  ${item}`).join("\n");

const listFiles = (root, path) =>
  readdirSync(join(root, path), { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? listFiles(root, `${path}/${entry.name}`) : [`${path}/${entry.name}`]
  );

/** Hapus baris yang cocok. Baris lain, termasuk indentasinya, tidak berubah. */
const removeLines = (text, pattern) =>
  text
    .split("\n")
    .filter((line) => !pattern.test(line))
    .join("\n");

/** Hapus satu objek menu, di grup atau submenu mana pun, beserta impor ikonnya jika tidak dipakai lagi. */
const removeMenu = (text, menuPath) => {
  const found = text.match(new RegExp(`^[ \\t]*(?:\\{[^\\n]*)?path: ["']${escape(menuPath)}["']`, "m"));
  if (!found) return text;

  const position = found.index + found[0].length;
  let start = position;
  for (let depth = 0; start >= 0; start -= 1) {
    if (text[start] === "}") depth += 1;
    if (text[start] === "{" && depth-- === 0) break;
  }
  let end = start;
  for (let depth = 0; end < text.length; end += 1) {
    if (text[end] === "{") depth += 1;
    if (text[end] === "}" && --depth === 0) break;
  }
  const item = text.slice(start, end + 1);
  if (/\bchildren:/.test(item)) {
    throw new UsageError(`Menu "${menuPath}" di ${MENU} punya submenu. Pindahkan dulu submenunya, lalu jalankan lagi.`);
  }

  const lineStart = text.lastIndexOf("\n", start) + 1;
  const rest = text.slice(end + 1).replace(/^,?[ \t]*\n/, "");
  const without = text.slice(0, lineStart) + rest;

  const icon = item.match(/\bicon: (\w+)/)?.[1];
  if (!icon || (without.match(new RegExp(`\\b${icon}\\b`, "g")) ?? []).length !== 1) return without;
  return without.replace(new RegExp(`^[ \\t]*${icon},?[ \\t]*\\n|\\b${icon}, |, ${icon}\\b`, "m"), "");
};

/** Kembalikan route induk ke bentuk sebelum punya tab, jika tab terakhirnya sudah dilepas. */
const removeEmptyLayout = (route) =>
  route.replace(
    /^([ \t]*)\{\n[ \t]*path: "detail\/:id",\n[ \t]*lazy: lazyPage\(\(\) => import\("(@\/[\w/-]+)\/Detail\/Layout"\)\),\n[ \t]*children: \[\n[ \t]*\{ index: true, [^\n]*\n[ \t]*\/\/ make:module [^\n]*\n[ \t]*\],\n[ \t]*\},\n[ \t]*\/\/ make:module [^\n]*\n/m,
    (_, space, path) => `${space}{ path: "detail/:id", lazy: lazyPage(() => import("${path}/Detail")) },\n`
  );

/** Hitung semua yang akan dihapus dan diubah, tanpa mengubah apa pun. */
export const planRemoval = (root, nameInput) => {
  if (nameInput?.includes("/")) throw new UsageError("Tulis nama jamaknya saja, mis. news, bukan news/news-item.");
  const { plural, Plural, camelPlural } = parseName(nameInput);
  const read = (file) => (existsSync(join(root, file)) ? readFileSync(join(root, file), "utf8").replace(/\r\n/g, "\n") : "");

  const routeFile = `${ROUTES}/${plural}.routes.tsx`;
  const route = read(routeFile);
  const hooks = read(`src/hooks/api/${plural}/index.ts`);
  const singular = hooks.match(/@\/services\/([\w-]+)\.service"/)?.[1];
  const pagesPath = route.match(new RegExp(`import\\("@/(pages/cms/(?:[\\w-]+/)*${Plural})(?:/List)?"\\)`))?.[1];
  if (!route && !hooks) throw new UsageError(`Modul ${plural} tidak ditemukan.`);
  if (!pagesPath || !singular || !/createMockCrud</.test(read(`src/mocks/${plural}.ts`))) {
    throw new UsageError(`Modul ${plural} bukan hasil make:module, atau bentuknya sudah jauh berubah. Hapus manual.`);
  }

  const files = [
    `src/types/${singular}.types.ts`,
    `src/services/${singular}.service.ts`,
    `src/mocks/${plural}.ts`,
    routeFile,
    ...listFiles(root, `src/hooks/api/${plural}`),
    ...listFiles(root, `src/${pagesPath}`),
  ].filter((file) => existsSync(join(root, file)));

  // Modul lain di dalam folder ini akan ikut terhapus
  const routeFiles = readdirSync(join(root, ROUTES)).filter((file) => file.endsWith(".routes.tsx"));
  const inside = routeFiles
    .filter((file) => file !== `${plural}.routes.tsx` && read(`${ROUTES}/${file}`).includes(`import("@/${pagesPath}/`))
    .map((file) => file.replace(".routes.tsx", ""));
  if (inside.length) {
    throw new UsageError(`Modul ini ada di dalam folder ${plural}. Hapus atau pindahkan dulu:\n${list(inside)}`);
  }

  // ── Pendaftaran
  const edits = {};
  const edit = (file, change) => {
    const text = read(file);
    const changed = change(text);
    if (changed !== text) edits[file] = changed;
  };

  const routes = route.match(/export const (\w+Routes)\b/)?.[1] ?? `${camelPlural}Routes`;
  const tabRoute = route.match(/export const (\w+TabRoute)\b/)?.[1];
  const names = [routes, tabRoute].filter(Boolean);
  const routeLine = new RegExp(`^\\s*(?:${names.join("|")}),\\s*$|^import .* from ["']\\./${plural}\\.routes["'];?\\s*$`);
  const parentPlural = tabRoute
    ? routeFiles.find((file) => read(`${ROUTES}/${file}`).includes(`"./${plural}.routes"`))?.replace(".routes.tsx", "")
    : undefined;

  if (parentPlural) {
    const parent = readParent(root, parentPlural);
    const layout = `src/${parent.pagesPath}/Detail/Layout.tsx`;
    edit(layout, (text) => removeLines(text, new RegExp(`^\\s*\\{.*path: ["']${plural}["'].*\\},\\s*$`)));
    // Layout yang sudah diubah sendiri dibiarkan, walau tab-nya tinggal satu
    const isUntouched = (edits[layout] ?? read(layout)) === detailLayoutFile(parent);
    edit(parent.routeFile, (text) => {
      const without = removeLines(text, routeLine);
      const restored = isUntouched ? removeEmptyLayout(without) : without;
      if (restored !== without) {
        delete edits[layout];
        files.push(layout);
      }
      return restored;
    });
  } else {
    edit(ROUTES_INDEX, (text) => removeLines(text, routeLine));
  }

  const mock = `${camelPlural}Mock`;
  edit(HANDLERS, (text) =>
    removeLines(text, new RegExp(`^\\s*\\.\\.\\.${mock}\\.handlers,\\s*$|^import .* from ["']\\./${plural}["'];?\\s*$`))
  );
  edit(MENU, (text) => removeMenu(text, parentPlural ? `/${parentPlural}/detail/:id/${plural}` : `/${plural}`));
  edit(PERMISSIONS, (text) => removeLines(text, new RegExp(`^\\s*\\{ key: ["']${plural}["'],.*\\},\\s*$`)));

  // ── Pemakaian di tempat lain
  const slug = escape(plural);
  const usage = new RegExp(
    [
      `["'](?:@/|(?:\\.{1,2}/)+)(?:types/${escape(singular)}\\.types|services/${escape(singular)}\\.service|hooks/api/${slug}|mocks/${slug})["']`,
      `["']@/${escape(pagesPath)}(?:/[^"']*)?["']`,
      `["'](?:@/routes/private|\\.)/${slug}\\.routes["']`,
      `endpoint=["']/cms/${slug}["']`,
      `["']${slug}\\.(?:view|create|update|delete)["']`,
      `\\b(?:${[...names, mock].join("|")})\\b`,
    ].join("|")
  );
  const mention = new RegExp(`["'\`]/${slug}(?:/[^"'\`]*)?["'\`]`);
  const removed = new Set(files);
  const others = listFiles(root, "src").filter((file) => /\.(tsx?|mjs)$/.test(file) && !removed.has(file));
  const contents = others.map((file) => [file, edits[file] ?? read(file)]);
  const users = contents.filter(([, text]) => usage.test(text)).map(([file]) => file);
  if (users.length) {
    throw new UsageError(`Modul ${plural} masih dipakai, jadi tidak ada yang dihapus:\n${list(users)}\n\nLepaskan dulu pemakaiannya di file itu.`);
  }

  return { plural, files, edits, mentions: contents.filter(([, text]) => mention.test(text)).map(([file]) => file) };
};

/** Hapus folder yang menjadi kosong, sampai sebelum `src/pages/cms` atau folder bersama lainnya. */
const removeEmptyFolders = (root, files) => {
  const keep = ["src/pages/cms", "src/hooks/api", "src/types", "src/services", "src/mocks", ROUTES];
  new Set(files.map((file) => dirname(file))).forEach((start) => {
    for (let folder = start; folder.startsWith("src/") && !keep.includes(folder); folder = dirname(folder)) {
      if (!existsSync(join(root, folder))) continue;
      if (readdirSync(join(root, folder)).length) break;
      rmdirSync(join(root, folder));
    }
  });
};

export const removeModule = (root, name, { isForced = false } = {}) => {
  const plan = planRemoval(root, name);
  const unsaved = getUnsavedFiles(root, plan.files);
  if (unsaved.length && !isForced) {
    throw new UsageError(
      `File ini belum tersimpan di git dan tidak bisa dikembalikan, jadi tidak ada yang dihapus:\n${list(unsaved)}\n\n` +
        "Commit dulu, atau tambahkan --force jika memang tidak dibutuhkan."
    );
  }

  // Pendaftaran dilepas lebih dulu: jika gagal di tengah, tidak ada yang mengimpor file yang sudah hilang
  Object.entries(plan.edits).forEach(([file, text]) => {
    const target = join(root, file);
    const lineBreak = readFileSync(target, "utf8").includes("\r\n") ? "\r\n" : "\n";
    writeFileSync(target, text.replace(/\n/g, lineBreak));
  });
  plan.files.forEach((file) => rmSync(join(root, file)));
  removeEmptyFolders(root, plan.files);
  return plan;
};

const main = () => {
  const argv = process.argv.slice(2);
  const names = argv.filter((arg) => !arg.startsWith("-"));
  if (argv.includes("--help") || !names.length) {
    console.log(HELP);
    return;
  }
  const unknown = argv.find((arg) => arg.startsWith("-") && !["--yes", "--force"].includes(arg));
  if (unknown) throw new UsageError(`Pilihan "${unknown}" tidak dikenal.`);
  if (names.length > 1) throw new UsageError("Hapus satu modul dalam sekali jalan.");

  // Tanpa "--" di depannya, npm menyimpan pilihan ini sebagai konfigurasi
  const has = (option) => argv.includes(`--${option}`) || process.env[`npm_config_${option}`] === "true";
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const [name] = names;
  const isConfirmed = has("yes");
  const { plural, files, edits, mentions } = isConfirmed
    ? removeModule(root, name, { isForced: has("force") })
    : planRemoval(root, name);

  const unsaved = isConfirmed ? [] : getUnsavedFiles(root, files);
  files.forEach((file) => console.log(`hapus  ${file}${unsaved.includes(file) ? "  (belum tersimpan di git)" : ""}`));
  Object.keys(edits).forEach((file) => console.log(`lepas  ${file}`));
  if (mentions.length) console.log(`\nAlamat /${plural} juga ditulis di sini. Periksa sendiri:\n${list(mentions)}`);

  console.log(
    isConfirmed
      ? `\nModul ${plural} dihapus. Jalankan npm run typecheck untuk memastikan tidak ada yang tertinggal.`
      : `\nBelum ada yang dihapus. Untuk menghapus:\n  npm run remove:module ${plural} -- --yes${unsaved.length ? " --force" : ""}` +
          (unsaved.length ? `\n\nPerhatian: ${unsaved.length} file belum tersimpan di git, jadi tidak bisa dikembalikan.` : "")
  );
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
