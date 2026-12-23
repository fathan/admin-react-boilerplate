import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { COMMANDS } from "../src/pages/cms/Documentation/components/ModuleGenerator/examples";
import { makeModule, parseFields, parseName, toSingular } from "./make-module.mjs";

const REGISTRIES = [
  "src/routes/private/index.tsx",
  "src/mocks/handlers.ts",
  "src/components/layouts/Sidebar/menu.ts",
  "src/config/permissions.ts",
];

let root;
const read = (file) => readFileSync(join(root, file), "utf8");
const count = (text, part) => text.split(part).length - 1;

describe("names", () => {
  it.each([
    ["tags", "tag"],
    ["categories", "category"],
    ["addresses", "address"],
    ["boxes", "box"],
    ["houses", "house"],
    ["media", "media"],
  ])("turns %s into %s", (plural, singular) => {
    expect(toSingular(plural)).toBe(singular);
  });

  it("builds every spelling, with an optional singular", () => {
    expect(parseName("blog-posts")).toMatchObject({
      singular: "blog-post",
      Plural: "BlogPosts",
      camelSingular: "blogPost",
      singularLabel: "Blog post",
    });
    expect(parseName("news/news-item").Singular).toBe("NewsItem");
  });

  it.each(["", "Tags", "blog posts", "../tags", "a/b/c", "1tags"])("refuses %j", (name) => {
    expect(() => parseName(name)).toThrow(/tidak valid/);
  });
});

describe("fields", () => {
  it("reads type, options, and rules", () => {
    expect(parseFields(["title", "level:select:low/very-high:optional"])).toMatchObject([
      { name: "title", type: "text", isOptional: false },
      { type: "select", isOptional: true, options: [{ value: "low", label: "Low" }, { value: "very-high", label: "Very high" }] },
    ]);
  });

  it.each([
    [["publishedAt"], /snake_case/],
    [["id"], /otomatis/],
    [["title", "price:money"], /tipe harus/],
    [["title", "level:select"], /pilihannya/],
    [["title", "level:select:low/low"], /kembar/],
    [["title:text:required"], /tidak dikenal/],
    [["title", "price:number:unique"], /unique hanya/],
    [["price:number"], /Field pertama/],
    [["title:text:optional"], /Field pertama/],
    [["title", "title:number"], /kembar/],
  ])("explains what is wrong with %j", (fields, message) => {
    expect(() => parseFields(fields)).toThrow(message);
  });
});

describe("makeModule", () => {
  // Folder sementara berisi salinan file pendaftaran yang asli, supaya penandanya ikut diperiksa.
  // Batas waktunya longgar, karena disk bisa sibuk saat semua test berjalan bersamaan.
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "make-module-"));
    REGISTRIES.forEach((file) => {
      mkdirSync(dirname(join(root, file)), { recursive: true });
      cpSync(file, join(root, file));
    });
  }, 30_000);

  afterEach(() => rmSync(root, { recursive: true, force: true }), 30_000);

  it.each(Object.values(COMMANDS))("can run the documented example: %s", (command) => {
    const args = command.replace("npm run make:module ", "").split(" ");

    expect(Object.keys(makeModule(root, args).files).length).toBeGreaterThan(12);
  });

  it("creates the module and registers it once", () => {
    const { files } = makeModule(root, ["products", "title", "price:number"]);

    expect(Object.keys(files).every((file) => existsSync(join(root, file)))).toBe(true);
    expect(read("src/types/product.types.ts")).toContain("price: number;");
    const [routes, handlers, menu, permissions] = REGISTRIES.map(read);
    expect(count(routes, "productsRoutes")).toBe(2);
    expect(count(handlers, "productsMock")).toBe(2);
    expect(count(menu, "path: '/products'")).toBe(1);
    expect(menu).toContain("permission: 'products.view'");
    expect(count(permissions, 'key: "products"')).toBe(1);
    // Harus sebelum penampung terakhir, karena handler dicocokkan dari atas
    expect(handlers.indexOf("...productsMock.handlers")).toBeLessThan(handlers.indexOf("http.all("));
  });

  it("can add several modules, and keeps the line endings", () => {
    const menuFile = REGISTRIES[2];
    writeFileSync(join(root, menuFile), read(menuFile).replace(/\r?\n/g, "\r\n"));
    makeModule(root, ["products"]);
    makeModule(root, ["brands"]);

    expect(read(menuFile)).toContain("path: '/brands'");
    expect(read(menuFile)).not.toMatch(/[^\r]\n/);
  });

  it("does not touch anything when the module already exists", () => {
    makeModule(root, ["products"]);
    const page = "src/pages/cms/Products/List/index.tsx";
    writeFileSync(join(root, page), "// diubah sendiri");
    const before = REGISTRIES.map(read);

    expect(() => makeModule(root, ["products"])).toThrow(/sudah ada/);
    // Belum tersimpan di git, jadi tetap ditolak walau diminta menimpa
    expect(() => makeModule(root, ["products"], { isOverwrite: true })).toThrow(/belum di-commit/);
    expect(read(page)).toBe("// diubah sendiri");
    expect(REGISTRIES.map(read)).toEqual(before);
  });

  it("writes nothing when a marker is missing", () => {
    writeFileSync(join(root, REGISTRIES[1]), "export const handlers = [];");

    expect(() => makeModule(root, ["products"])).toThrow(/Penanda/);
    expect(existsSync(join(root, "src/types/product.types.ts"))).toBe(false);
  });
});
