import { describe, expect, it } from "vitest";

import { COMMANDS } from "../examples";
import {
  buildCommand,
  createField,
  EMPTY_STATE,
  FIELD_TYPES,
  getErrors,
  getResult,
  groupFields,
  hasErrors,
  parseCommand,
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
    expect(groupFields(fields).map((group) => [group.title, group.fields.length])).toEqual([
      ["General", 1],
      ["Contact info", 2],
    ]);
    expect(build({ fields: [title()], isTabbed: true })).toBe("npm run make:module products title:text");
    expect(groupFields([title()])[0]!.title).toBeUndefined();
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
