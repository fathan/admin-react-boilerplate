// Menambahkan field ke modul hasil make:module. Cara pakai: npm run add:field
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { parseArgs, parseName, RECORD_FILE, renderModule, UsageError } from "./make-module.mjs";
import { insertFields } from "./make-module.parse.mjs";

export const HELP = `
Tambahkan field ke modul yang sudah dibuat dengan make:module. Perubahan yang Anda buat sendiri tetap dipertahankan.

  npm run add:field <nama-jamak> <field ...>
  npm run add:field products weight:number                          setelah field terakhir di luar daftar
  npm run add:field products weight:number -- --after=price         setelah field price
  npm run add:field invoices discount:rupiah -- --after=items.qty   di dalam daftar items
  npm run add:field products section=shipping weight:number         di bagian baru, paling bawah

Ganti tampilan halaman detailnya, dengan atau tanpa field baru:
  npm run add:field products -- --detail=tabs                      atau --detail=stacked

Penulisan field-nya sama dengan make:module.

Jika ada baris yang sudah Anda ubah di tempat yang sama, tidak ada yang ditulis, dan tempatnya ditunjukkan.
  -- --partial   tulis yang bisa digabungkan, lalu tambahkan sisanya sendiri
`;

/** Cari catatan modul lewat route-nya, karena foldernya bisa sedalam apa pun. */
const readRecord = (root, plural) => {
  const { Plural } = parseName(plural);
  const routeFile = join(root, `src/routes/private/${plural}.routes.tsx`);
  if (!existsSync(routeFile)) throw new UsageError(`Modul ${plural} tidak ditemukan.`);

  const pagesPath = readFileSync(routeFile, "utf8").match(
    new RegExp(`import\\(["']@/(pages/cms/(?:[\\w-]+/)*${Plural})(?:/List)?["']\\)`)
  )?.[1];
  const file = `src/${pagesPath ?? `pages/cms/${Plural}`}/${RECORD_FILE}`;
  if (!existsSync(join(root, file))) {
    throw new UsageError(
      `Modul ${plural} belum punya catatan perintah pembuatnya. Tulis perintahnya dulu di ${file}, mis.:\n\n` +
        `  { "command": "npm run make:module ${plural} name:text price:number" }\n\n` +
        "Isinya harus sama dengan saat modulnya dibuat, termasuk urutan field dan pilihannya."
    );
  }

  let command;
  try {
    command = JSON.parse(readFileSync(join(root, file), "utf8")).command;
  } catch {
    // Ditangani bersama isi yang salah, di bawah
  }
  const words = typeof command === "string" ? command.trim().split(/\s+/) : [];
  const start = words.indexOf("make:module");
  if (start < 0) throw new UsageError(`Isi ${file} tidak dikenali. Contoh: { "command": "npm run make:module ${plural} name:text" }`);

  const { args, ...options } = parseArgs(words.slice(start + 1).filter((word) => word !== "--"));
  const [name = "", ...fields] = args;
  if (name.split("/")[0] !== plural) throw new UsageError(`Perintah di ${file} untuk modul "${name}", bukan ${plural}.`);
  return { name, fields, options };
};

const CONFLICT = /^<{7} .*\n([\s\S]*?)^\|{7} .*\n([\s\S]*?)^={7}\n([\s\S]*?)^>{7} .*\n?/gm;

const toLines = (text) => text.split("\n").slice(0, -1);
const isSame = (a, b) => a.length === b.length && a.every((line, index) => line === b[index]);

/**
 * Git menganggap bentrok jika baris di sebelah sisipan ikut diubah pengguna. Selama yang baru hanya sisipan, letaknya tetap
 * jelas: di antara baris yang sama, atau setelah baris yang juga disisipkan pengguna. Selain itu hasilnya `undefined`.
 */
const insertBeside = (ours, before, after) => {
  const size = after.length - before.length;
  if (size <= 0 || (before.length > 0 && ours.length !== before.length)) return undefined;
  const position = [...before.keys(), before.length].find((index) =>
    isSame([...after.slice(0, index), ...after.slice(index + size)], before)
  );
  if (position === undefined) return undefined;
  const added = after.slice(position, position + size);
  return before.length ? [...ours.slice(0, position), ...added, ...ours.slice(position)] : [...ours, ...added];
};

/** Baris di `lines` yang tidak ada di `others`. Yang hanya berbeda indentasi tidak dihitung. */
const without = (lines, others) => {
  const known = new Set(others.map((line) => line.trim()));
  return lines.filter((line) => line.trim() && !known.has(line.trim()));
};

const getIndent = (line) => line.length - line.trimStart().length;

/** Pasangkan baris yang isinya sama di dua teks, tanpa melihat indentasi: `Map` dari nomor baris `a` ke nomor baris `b`. */
const matchLines = (a, b) => {
  const score = (one, other) => {
    if (one.trim() !== other.trim()) return 0;
    // Baris yang juga sama indentasinya diutamakan, supaya penutup seperti `</div>` tidak tertukar
    return one === other ? 3 : 2;
  };
  const best = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i -= 1) {
    for (let j = b.length - 1; j >= 0; j -= 1) {
      const points = score(a[i], b[j]);
      best[i][j] = Math.max(best[i + 1][j], best[i][j + 1], points && points + best[i + 1][j + 1]);
    }
  }

  const pairs = new Map();
  for (let i = 0, j = 0; i < a.length && j < b.length; ) {
    const points = score(a[i], b[j]);
    if (points && best[i][j] === points + best[i + 1][j + 1]) pairs.set(i++, j++);
    else if (best[i][j] === best[i + 1][j]) i += 1;
    else j += 1;
  }
  return pairs;
};

/**
 * Bagian atau tab pertama membungkus seluruh form, jadi indentasinya bergeser. Geseran itu diterapkan dulu ke `base` dan
 * `current`, supaya yang tersisa hanya perubahan isinya.
 */
const applyIndent = (current, base, next) => {
  const [currentLines, baseLines, nextLines] = [current, base, next].map((text) => text.split("\n"));
  const inNext = matchLines(baseLines, nextLines);
  const shifts = baseLines.map((line, index) =>
    inNext.has(index) && line.trim() ? getIndent(nextLines[inNext.get(index)]) - getIndent(line) : undefined
  );
  const shift = (line, size) => (!line.trim() || !size ? line : size > 0 ? " ".repeat(size) + line : line.slice(Math.min(-size, getIndent(line))));

  const inBase = matchLines(currentLines, baseLines);
  let last = 0;
  return [
    // Baris buatan pengguna mengikuti geseran baris di atasnya
    currentLines.map((line, index) => shift(line, (last = shifts[inBase.get(index)] ?? last))).join("\n"),
    baseLines.map((line, index) => shift(line, shifts[index])).join("\n"),
  ];
};

/** Gabungkan selisih `base` ke `next` ke dalam `current`, yang mungkin sudah diubah pengguna. */
const merge = (current, base, next) => {
  const result = mergeText(current, base, next);
  if (!result.conflicts.length) return result;
  const shifted = mergeText(...applyIndent(current, base, next), next);
  return shifted.conflicts.length < result.conflicts.length ? shifted : result;
};

const mergeText = (current, base, next) => {
  const folder = mkdtempSync(join(tmpdir(), "add-field-"));
  let marked;
  try {
    const files = Object.entries({ current, base, next }).map(([name, text]) => {
      writeFileSync(join(folder, name), text);
      return join(folder, name);
    });
    marked = execFileSync("git", ["merge-file", "-p", "--diff3", ...files], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  } catch (error) {
    // Kode keluar 1 sampai 127 adalah jumlah bentrokan, dan hasilnya tetap ditulis
    if (!(error.status > 0 && error.status < 128)) {
      throw new UsageError(`Penggabungan gagal, jadi tidak ada yang diubah. Pastikan git terpasang.\n${error.stderr || error.message}`);
    }
    marked = error.stdout;
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }

  const conflicts = [];
  let cursor = 0;
  const text = marked.replace(CONFLICT, (_, oursText, beforeText, afterText, offset) => {
    const [ours, before, after] = [oursText, beforeText, afterText].map(toLines);
    const merged = insertBeside(ours, before, after);
    if (merged) return merged.map((line) => `${line}\n`).join("");

    // Nomor baris di file pengguna: dicari lewat isinya, atau baris di atasnya jika isinya sudah dihapus
    const nearby = oursText || `${marked.slice(0, offset).split("\n").at(-2) ?? ""}\n`;
    cursor = Math.max(current.indexOf(nearby, cursor), cursor);
    conflicts.push({
      line: current.slice(0, cursor).split("\n").length,
      removed: without(before, after),
      added: without(after, before),
    });
    return oursText;
  });
  return { text, conflicts };
};

/** Hitung semua perubahan tanpa menulis apa pun. */
export const planFields = (root, args, { after, detail } = {}) => {
  const [plural = "", ...added] = args;
  if (plural.includes("/")) throw new UsageError("Tulis nama jamaknya saja, mis. news, bukan news/news-item.");
  parseName(plural);
  if (!added.length && !detail) throw new UsageError(`Tulis field yang ditambahkan, mis. npm run add:field ${plural} weight:number.`);

  const record = readRecord(root, plural);
  const before = renderModule(root, record.name, record.fields, record.options);
  const fields = added.length ? insertFields(record.fields, added, after) : record.fields;
  const next = renderModule(root, record.name, fields, { ...record.options, ...(detail && { detail }) });

  // Field yang ditulis sendiri belum tercatat, jadi akan menjadi kembar
  const typeFile = `src/types/${next.names.singular}.types.ts`;
  const types = existsSync(join(root, typeFile)) ? readFileSync(join(root, typeFile), "utf8") : "";
  const has = (fields, name) => fields.some((field) => field.name === name);
  const written = next.fields.find(
    ({ name }) =>
      !has(before.fields, name) &&
      new RegExp(`interface ${next.names.Singular} \\{[^}]*^\\s*${name}\\??:`, "m").test(types)
  );
  if (written) {
    throw new UsageError(
      `Field "${written.name}" sudah ada di ${typeFile}. Jika Anda menulisnya sendiri, cukup tambahkan ke perintah di ` +
        `src/${next.pagesPath}/${RECORD_FILE}.`
    );
  }

  const files = {};
  const conflicts = {};
  Object.entries(next.files).forEach(([file, text]) => {
    const base = before.files[file];
    if (base === text) return;
    const target = join(root, file);
    const source = existsSync(target) ? readFileSync(target, "utf8") : undefined;
    const lineBreak = source?.includes("\r\n") ? "\r\n" : "\n";
    const current = source?.replace(/\r\n/g, "\n");

    if (file.endsWith(`/${RECORD_FILE}`) || (base === undefined && current === undefined)) {
      files[file] = text;
    } else if (current === undefined) {
      const old = base.split("\n");
      conflicts[file] = [{ isMissing: true, line: 1, removed: [], added: text.split("\n").filter((line) => line && !old.includes(line)) }];
    } else {
      // File yang baru dibutuhkan sekarang tetapi sudah ada: seluruh isinya dianggap tambahan
      const result = merge(current, base ?? "", text);
      if (result.conflicts.length) conflicts[file] = result.conflicts;
      if (result.text !== current) files[file] = result.text.replace(/\n/g, lineBreak);
    }
  });
  return { names: next.names, pagesPath: next.pagesPath, files, conflicts };
};

const describeConflicts = (conflicts) =>
  Object.entries(conflicts)
    .map(([file, places]) =>
      places
        .map(({ isMissing, line, removed, added }) =>
          [
            isMissing ? `${file} (filenya tidak ada)` : `${file}:${line}`,
            ...removed.map((text) => `  - ${text}`),
            ...added.map((text) => `  + ${text}`),
          ].join("\n")
        )
        .join("\n\n")
    )
    .join("\n\n");

export const addFields = (root, args, { isPartial = false, ...options } = {}) => {
  const plan = planFields(root, args, options);
  if (Object.keys(plan.conflicts).length && !isPartial) {
    throw new UsageError(
      "Tidak ada yang diubah, karena baris di tempat ini sudah Anda ubah sendiri:\n\n" +
        `${describeConflicts(plan.conflicts)}\n\n` +
        'Tambahkan "-- --partial" di akhir perintah untuk menulis yang lain, lalu tambahkan baris di atas sendiri.'
    );
  }

  for (const [file, content] of Object.entries(plan.files)) {
    const target = join(root, file);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
  return plan;
};

const main = () => {
  const argv = process.argv.slice(2);
  const args = argv.filter((arg) => !arg.startsWith("-"));
  if (argv.includes("--help") || !args.length) {
    console.log(HELP);
    return;
  }
  const unknown = argv.find((arg) => arg.startsWith("-") && arg !== "--partial" && !/^--(after|detail)=./.test(arg));
  if (unknown) throw new UsageError(`Pilihan "${unknown}" tidak dikenal. Yang ada: --after=nama_field, --detail=tabs, dan --partial.`);

  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const getOption = (name) => argv.find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3);
  // Tanpa "--" di depannya, npm menyimpan pilihan ini sebagai konfigurasi
  const { names, pagesPath, files, conflicts } = addFields(root, args, {
    after: getOption("after") ?? process.env.npm_config_after,
    detail: getOption("detail") ?? process.env.npm_config_detail,
    isPartial: argv.includes("--partial") || process.env.npm_config_partial === "true",
  });

  Object.keys(files).forEach((file) => console.log(`ubah  ${file}`));
  if (Object.keys(conflicts).length) console.log(`\nTambahkan sendiri di tempat ini:\n\n${describeConflicts(conflicts)}`);
  console.log(`
Modul ${names.pluralLabel} diperbarui. Periksa dengan:
  npm run typecheck
  npx vitest run src/${pagesPath}`);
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
