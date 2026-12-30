import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { addFields } from "./add-field.mjs";
import { makeModule } from "./make-module.mjs";
import { insertFields } from "./make-module.parse.mjs";

const COPIED = [
  "src/routes/private/index.tsx",
  "src/mocks/handlers.ts",
  "src/components/layouts/Sidebar/menu.ts",
  "src/config/permissions.ts",
  "src/mocks/tags.ts",
  "src/types/tag.types.ts",
];

let root;
const read = (file) => readFileSync(join(root, file), "utf8");
const edit = (file, from, to) => {
  const text = read(file);
  expect(text).toContain(from);
  writeFileSync(join(root, file), text.replace(from, to));
};
const snapshot = (folder = "src") =>
  Object.assign(
    {},
    ...readdirSync(join(root, folder), { withFileTypes: true }).map((entry) => {
      const path = `${folder}/${entry.name}`;
      return entry.isDirectory() ? snapshot(path) : { [path]: read(path) };
    })
  );
const prepare = () => {
  root = mkdtempSync(join(tmpdir(), "add-field-test-"));
  COPIED.forEach((file) => {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    cpSync(file, join(root, file));
  });
};
const words = (text) => text.split(" ");

const TYPES = "src/types/product.types.ts";
const FORM = "src/pages/cms/Products/components/ProductForm/index.tsx";
const LIST = "src/pages/cms/Products/List/index.tsx";

describe("insertFields", () => {
  const current = words("name:text section=cost price:rupiah list=items qty:number note:text");

  it.each([
    ["after the last field outside a list", "weight:number", undefined, "name:text section=cost price:rupiah weight:number list=items qty:number note:text"],
    ["after a field", "weight:number", "name", "name:text weight:number section=cost price:rupiah list=items qty:number note:text"],
    ["inside a list", "unit:text", "items.qty", "name:text section=cost price:rupiah list=items qty:number unit:text note:text"],
    ["in a new section at the end", "section=x weight:number", undefined, "name:text section=cost price:rupiah list=items qty:number note:text section=x weight:number"],
  ])("inserts %s", (_, added, after, expected) => {
    expect(insertFields(current, words(added), after).join(" ")).toBe(expected);
  });

  it("explains an unknown place", () => {
    expect(() => insertFields(current, ["x"], "qty")).toThrow(/Yang ada: name, price, items\.qty, items\.note/);
    expect(() => insertFields(current, ["list=a", "x"], "name")).toThrow(/--after tidak bisa/);
  });
});

describe("addFields", () => {
  beforeEach(prepare, 30_000);
  afterEach(() => rmSync(root, { recursive: true, force: true }), 30_000);

  it.each([
    ["a plain field", "name:text:unique price:rupiah", "weight:number", {}, "name:text:unique price:rupiah weight:number"],
    ["the first choice, which needs a new file", "name:text", "level:select:a/b tag_id:relation:tags", {}, "name:text level:select:a/b tag_id:relation:tags"],
    ["the first list", "name:text", "list=items product:text qty:number", {}, "name:text list=items product:text qty:number"],
    ["a field inside a list", "name:text list=items product:text", "qty:number", { after: "items.product" }, "name:text list=items product:text qty:number"],
    ["the first section", "name:text price:rupiah", "section=shipping weight:number", {}, "name:text price:rupiah section=shipping weight:number"],
  ])("adds %s, as if the module was made with it", (_, before, added, options, complete) => {
    const settings = { group: "Shop", idType: "uuid", columns: "3", table: "client" };
    makeModule(root, ["products", ...words(before)], settings);
    addFields(root, ["products", ...words(added)], options);
    const result = snapshot();

    rmSync(root, { recursive: true, force: true });
    prepare();
    makeModule(root, ["products", ...words(complete)], settings);
    expect(result).toEqual(snapshot());
  }, 30_000);

  it("works for a module inside another module, and for the parent afterwards", () => {
    makeModule(root, ["projects", "name:text"]);
    makeModule(root, ["tasks", "title:text"], { parent: "projects" });
    addFields(root, ["tasks", "due_at:date"]);
    addFields(root, ["projects", "budget:rupiah"]);

    expect(read("src/types/task.types.ts")).toContain("due_at: string;");
    expect(read("src/types/project.types.ts")).toContain("budget: number;");
    expect(read("src/routes/private/projects.routes.tsx")).toContain("tasksTabRoute,");
  });

  it("keeps changes made by hand, and can be repeated", () => {
    makeModule(root, ["products", "name:text", "price:rupiah"]);
    edit(TYPES, "  created_at: string;", "  created_at: string;\n  /** Buatan sendiri */\n  sold: number;");
    edit(LIST, "const CmsProductsList", "const LIMIT = 5;\n\nconst CmsProductsList");
    edit(FORM, 'label="Name"', 'label="Product name"');
    writeFileSync(join(root, FORM), read(FORM).replace(/\n/g, "\r\n"));

    addFields(root, ["products", "weight:number"]);
    addFields(root, ["products", "color:color"]);

    expect(read(TYPES)).toMatch(/weight: number;\n {2}color: string;\n {2}created_at: string;\n {2}\/\*\* Buatan sendiri \*\/\n {2}sold: number;/);
    expect(read(LIST)).toContain("const LIMIT = 5;");
    expect(read(FORM)).toContain('label="Product name"');
    expect(read(FORM)).toContain('label="Weight"');
    expect(read(FORM).replace(/\r\n/g, "")).not.toContain("\n");
  });

  it("adds the field beside lines that were changed or added by hand", () => {
    makeModule(root, ["products", "name:text", "price:rupiah"]);
    edit(LIST, 'header: "Price"', 'header: "Total price"');
    edit(TYPES, "  price: number;\n", "  price: number;\n  sold: number;\n");
    addFields(root, ["products", "weight:number"]);

    expect(read(LIST)).toMatch(/price: \{ header: "Total price",.*\n {2}weight: \{ header: "Weight"/);
    expect(read(TYPES)).toContain("  price: number;\n  sold: number;\n  weight: number;\n");
  });

  it.each([
    ["section", "section=shipping weight:number", "<CrudFormSection"],
    ["tab", "tab=shipping weight:number", "<CrudFormTabs"],
  ])("wraps a customized form in its first %s", (_, added, component) => {
    makeModule(root, ["products", "name:text", "price:rupiah", "note:textarea"]);
    edit(FORM, 'label="Price"', 'label="Selling price"');
    edit(FORM, "</UIFormField>\n\n", "</UIFormField>\n\n        <p>Buatan sendiri</p>\n\n");
    addFields(root, ["products", ...words(added)]);
    const custom = read(FORM);

    rmSync(root, { recursive: true, force: true });
    prepare();
    makeModule(root, ["products", "name:text", "price:rupiah", "note:textarea", ...words(added)]);
    const indent = custom.match(/^( *)<p>Buatan sendiri/m)[1];
    expect(custom).toContain(component);
    expect(custom.replace(`${indent}<p>Buatan sendiri</p>\n\n`, "").replace("Selling price", "Price")).toBe(read(FORM));
    expect(custom).toMatch(new RegExp(`^${indent}<UIFormField label="Selling price"`, "m"));
  }, 30_000);

  it("switches the detail page to tabs and back, touching nothing else", () => {
    makeModule(root, ["products", ...words("name:text section=cost price:rupiah")]);
    const before = snapshot();
    const { files } = addFields(root, ["products"], { detail: "tabs" });
    expect(Object.keys(files).sort()).toEqual(["src/pages/cms/Products/Detail/index.tsx", "src/pages/cms/Products/module.json"]);
    expect(read("src/pages/cms/Products/Detail/index.tsx")).toContain("<CrudDetailSections");

    addFields(root, ["products"], { detail: "stacked" });
    expect(read("src/pages/cms/Products/Detail/index.tsx")).toBe(before["src/pages/cms/Products/Detail/index.tsx"]);
  });

  it("refuses a field that was already written by hand", () => {
    makeModule(root, ["products", "name:text", "price:rupiah"]);
    edit(TYPES, "  created_at: string;", "  weight?: string;\n  created_at: string;");
    expect(() => addFields(root, ["products", "weight:number"])).toThrow(/"weight" sudah ada di/);
  });

  it("changes nothing when a place was changed by hand, and points to it", () => {
    makeModule(root, ["products", "name:text", "price:rupiah"]);
    edit(TYPES, "  price: number;", "  /** Dalam rupiah */\n  price: string;");
    const before = snapshot();
    const line = read(TYPES).split("\n").indexOf("  /** Dalam rupiah */") + 1;

    let message = "";
    try {
      addFields(root, ["products", "weight:number"]);
    } catch (error) {
      message = error.message;
    }
    expect(message).toMatch(/Tidak ada yang diubah/);
    expect(message).toContain(`${TYPES}:${line}`);
    expect(message).toContain("+   weight: number;");
    expect(message).not.toContain(FORM);
    expect(snapshot()).toEqual(before);
  });

  it("writes the rest when asked to, without conflict markers", () => {
    makeModule(root, ["products", "name:text", "price:rupiah"]);
    edit(TYPES, "  price: number;", "  /** Dalam rupiah */\n  price: string;");
    rmSync(join(root, LIST));

    const { conflicts } = addFields(root, ["products", "weight:number"], { isPartial: true });

    expect(Object.keys(conflicts).sort()).toEqual([LIST, TYPES].sort());
    expect(read(TYPES)).toContain("  price: string;");
    expect(read(FORM)).toContain('label="Weight"');
    expect(existsSync(join(root, LIST))).toBe(false);
    expect(Object.values(snapshot()).join("\n")).not.toMatch(/^(<{7}|>{7}|\|{7})/m);
  });

  it.each([
    [["orders", "x"], /tidak ditemukan/],
    [["products"], /Tulis field/],
    [["products", "price:number"], /kembar/],
    [["products", "weight:kilo"], /tipe harus/],
    [["products/product", "x"], /nama jamaknya saja/],
  ])("refuses %j", (args, message) => {
    makeModule(root, ["products", "name:text", "price:rupiah"]);
    const before = snapshot();
    expect(() => addFields(root, args)).toThrow(message);
    expect(snapshot()).toEqual(before);
  });

  it("explains how to record the command of an older module", () => {
    makeModule(root, ["products", "name:text", "price:rupiah"]);
    const record = "src/pages/cms/Products/module.json";
    rmSync(join(root, record));
    expect(() => addFields(root, ["products", "x"])).toThrow(/belum punya catatan/);

    writeFileSync(join(root, record), '{ "command": "npm run make:module products name:text price:rupiah" }');
    addFields(root, ["products", "weight:number"]);
    expect(read(record)).toContain("name:text price:rupiah weight:number -- --id=");

    writeFileSync(join(root, record), "{");
    expect(() => addFields(root, ["products", "x"])).toThrow(/tidak dikenali/);
  });
});
