import { describe, expect, it } from "vitest";

import { COMMANDS } from "../examples";
import {
  buildAddCommand,
  buildCommand,
  createField,
  EMPTY_STATE,
  FIELD_TYPES,
  getAddErrors,
  getErrors,
  getPlaces,
  getResult,
  groupFields,
  hasErrors,
  mergeFields,
  parseCommand,
  readModules,
  toSlug,
  type BuilderState,
} from "./command";

const build = (changes: Partial<BuilderState>) => buildCommand({ ...EMPTY_STATE, name: "products", ...changes });
const title = () => createField({ name: "title" });

describe("buildCommand", () => {
  it.each(Object.values(COMMANDS))("writes the documented command back: %s", (command) => {
    const state = parseCommand(command);

    expect(hasErrors(getErrors(state))).toBe(false);
    // Tipe text boleh tidak ditulis di contoh, tetapi selalu ditulis di sini
    expect(buildCommand(state)).toBe(command);
  });

  it("leaves out what does not belong to the type", () => {
    const leftovers = { options: "a, b", module: "tags", isOptional: true, isUnique: true };

    expect(build({ fields: [title(), createField({ name: "is_active", type: "switch", ...leftovers })] })).toBe(
      "npm run make:module products title:text is_active:switch"
    );
    expect(build({ fields: [createField({ name: "price", type: "number", ...leftovers })] })).toContain("price:number:optional");
  });

  it("turns loosely typed options into valid ones", () => {
    const field = createField({ name: "status", type: "select", options: "Draft,  In Review , done," });
    expect(build({ fields: [title(), field] })).toContain("status:select:draft/in-review/done");
  });

  it("writes the form layout only when it differs from the default", () => {
    const wide = createField({ name: "address", width: "full" });
    expect(build({ columns: 3, fields: [title(), wide, createField({ name: "is_active", type: "switch", width: "wide" })] })).toBe(
      "npm run make:module products title:text address:text:full is_active:switch:wide -- --columns=3"
    );
    expect(build({ columns: 2, fields: [title()] })).toBe("npm run make:module products title:text");
  });

  it("starts sections before their first field, and only mentions tabs when there are sections", () => {
    const fields = [title(), createField({ name: "email", type: "email", section: " Contact Info " }), createField({ name: "city" })];

    expect(build({ fields, isTabbed: true })).toBe(
      "npm run make:module products title:text section=contact-info email:email city:text -- --tabs"
    );
    expect(groupFields(fields)[0]!.groups.map((group) => [group.title, group.fields.length])).toEqual([
      ["General", 1],
      ["Contact info", 2],
    ]);
    expect(build({ fields: [title()], isTabbed: true })).toBe("npm run make:module products title:text");
    expect(groupFields([title()])).toMatchObject([{ title: undefined, groups: [{ title: undefined }] }]);
  });

  it("puts sections and lists inside tabs, without the tabs option", () => {
    const fields = [
      title(),
      createField({ name: "email", type: "email", tab: "Contact", section: "Office" }),
      createField({ name: "city", list: "Order Items", isListOptional: true }),
      createField({ name: "qty", type: "number" }),
    ];

    expect(build({ fields, isTabbed: true })).toBe(
      "npm run make:module products title:text tab=contact section=office email:email list=order-items:optional city:text qty:number"
    );
    const layout = groupFields(fields, true).map((tab) => [tab.title, ...tab.groups.map((group) => [group.title, group.isList])]);
    expect(layout).toEqual([
      ["General", [undefined, false]],
      ["Contact", ["Office", false], ["Order items", true]],
    ]);
  });

  it("previews one tab per section or list when asked to", () => {
    const fields = [title(), createField({ name: "qty", list: "items" })];
    expect(groupFields(fields, true).map((tab) => tab.title)).toEqual(["General", "Items"]);
    expect(groupFields(fields)).toHaveLength(1);
  });

  it("ignores options that a module inside another module does not use", () => {
    expect(build({ parent: "projects", group: "Sales", isHidden: true, isClientTable: true, idType: "uuid" })).toBe(
      "npm run make:module products -- --parent=projects --table=client --id=uuid"
    );
  });
});

describe("getErrors", () => {
  const check = (changes: Partial<BuilderState>) => getErrors({ ...EMPTY_STATE, name: "products", ...changes });
  const fieldError = (values: Parameters<typeof createField>[0]) => {
    const field = createField(values);
    return check({ fields: [title(), field] }).fields[field.id];
  };

  it("accepts every type once its extra input is filled in", () => {
    Object.entries(FIELD_TYPES).forEach(([type, { takes }]) => {
      const name = takes === "relation" ? "tag_id" : "value";
      expect(fieldError({ name, type, options: "a, b", module: "tags" }), type).toBeUndefined();
    });
  });

  it.each([
    [{ name: "" }, /Isi nama/],
    [{ name: "id" }, /^Nama ini sudah dibuat otomatis/],
    [{ name: "status", type: "select" }, /^Isi pilihannya/],
    [{ name: "status", type: "select", options: "a, a" }, /kembar/],
    [{ name: "tag", type: "relation", module: "tags" }, /_id/],
    [{ name: "tag_id", type: "relation" }, /nama modulnya/],
  ])("explains what is wrong with %j", (values, message) => {
    expect(fieldError(values)).toMatch(message);
  });

  it("checks the module, its parent, and fields against each other", () => {
    expect(check({ name: "" }).name).toMatch(/Isi nama/);
    expect(check({ name: "1x" }).name).toMatch(/tidak valid/);
    expect(check({ parent: "products" }).parent).toMatch(/dirinya sendiri/);
    expect(check({ group: "../x" }).group).toMatch(/tidak valid/);
    expect(check({ fields: [title(), title()] }).general).toMatch(/kembar/);
    const [first, untitled] = [title(), createField({ name: "city", section: " " })];
    expect(check({ fields: [first, untitled] }).fields[untitled.id]).toMatch(/judul bagiannya/);
    const unnamed = [createField({ name: "a", list: "" }), createField({ name: "b", tab: "" })];
    const messages = check({ fields: [title(), ...unnamed] }).fields;
    expect(unnamed.map(({ id }) => messages[id])).toEqual(["Isi nama daftarnya.", "Isi nama tab-nya."]);
    const twins = ["a", "b"].map((name) => createField({ name, section: "Contact" }));
    expect(check({ fields: twins }).general).toMatch(/dua kali/);

    const parentField = createField({ name: "project_id", type: "number" });
    expect(check({ parent: "projects", fields: [title(), parentField] }).fields[parentField.id]).toMatch(/induknya/);
  });
});

it("cleans up names while typing", () => {
  expect(toSlug("Blog Posts!")).toBe("blog-posts");
  expect(toSlug("Published At", "_")).toBe("published_at");
  expect(toSlug("blog-")).toBe("blog-");
});

it("shows where the module ends up", () => {
  expect(getResult({ ...EMPTY_STATE, name: "blog-posts", group: "Sales" })).toMatchObject({
    folder: "src/pages/cms/Sales/BlogPosts",
    address: "/blog-posts",
  });
  expect(getResult({ ...EMPTY_STATE, name: "tasks", parent: "projects" })).toMatchObject({
    address: "/projects/detail/:id/tasks",
    endpoint: "/cms/projects/:id/tasks",
  });
});

describe("add:field", () => {
  const read = (command: string) => readModules({ "module.json": JSON.stringify({ command }) })[0]!;
  const invoices = read("npm run make:module invoices number:text price:rupiah list=items product:text qty:number -- --id=number --columns=3");
  const weight = createField({ name: "weight", type: "number" });

  it("reads the recorded modules, and skips broken files", () => {
    expect(invoices).toMatchObject({ name: "invoices", columns: 3 });
    expect(readModules({ a: "{", b: "{}", c: '{ "command": "rm -rf /" }' })).toEqual([]);
    expect(getPlaces(invoices).map(({ path }) => path)).toEqual(["number", "price", "items.product", "items.qty"]);
  });

  it.each([
    ["", "npm run add:field invoices weight:number", ["number", "price", "weight", "product", "qty"]],
    ["items.product", "npm run add:field invoices weight:number -- --after=items.product", ["number", "price", "product", "weight", "qty"]],
  ])("places the field after %j", (after, command, order) => {
    expect(buildAddCommand(invoices, [weight], after)).toBe(command);
    expect(mergeFields(invoices, [weight], after).map(({ name }) => name)).toEqual(order);
    expect(hasErrors(getAddErrors(invoices, [weight], after))).toBe(false);
  });

  it("ignores the place for a new section, which always goes last", () => {
    const inSection = { ...weight, section: "Shipping" };
    expect(buildAddCommand(invoices, [inSection], "price")).toBe("npm run add:field invoices section=shipping weight:number");
    expect(mergeFields(invoices, [inSection], "price")[4]).toBe(inSection);
  });

  it("only mentions the detail page when it changes", () => {
    expect(buildAddCommand(invoices, [], "", true)).toBe("npm run add:field invoices -- --detail=tabs");
    expect(buildAddCommand({ ...invoices, isDetailTabbed: true }, [weight], "price", false)).toBe(
      "npm run add:field invoices weight:number -- --after=price --detail=stacked"
    );
  });

  it("checks the new fields together with the existing ones", () => {
    const twin = createField({ name: "price", type: "number" });
    expect(getAddErrors(invoices, [twin], "").general).toMatch(/kembar/);
    // Nama yang sama boleh di dalam daftar
    expect(getAddErrors(invoices, [twin], "items.qty").general).toBeUndefined();
    const parentId = createField({ name: "project_id", type: "number" });
    expect(getAddErrors({ ...invoices, parent: "projects" }, [parentId], "").fields[parentId.id]).toMatch(/induknya/);
  });
});
