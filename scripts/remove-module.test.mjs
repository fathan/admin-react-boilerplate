import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { makeModule } from "./make-module.mjs";
import { planRemoval, removeModule } from "./remove-module.mjs";

const COPIED = [
  "src/routes/private/index.tsx",
  "src/mocks/handlers.ts",
  "src/components/layouts/Sidebar/menu.ts",
  "src/config/permissions.ts",
  "src/mocks/tags.ts",
  "src/types/tag.types.ts",
];
const MENU = COPIED[2];

let root;
const read = (file) => readFileSync(join(root, file), "utf8");
const write = (file, text) => writeFileSync(join(root, file), text);

/** Isi semua file di folder sementara, untuk dibandingkan sebelum dan sesudah. */
const snapshot = (folder = "src") =>
  Object.assign(
    {},
    ...readdirSync(join(root, folder), { withFileTypes: true }).map((entry) => {
      const path = `${folder}/${entry.name}`;
      return entry.isDirectory() ? { [path]: "folder", ...snapshot(path) } : { [path]: read(path) };
    })
  );

describe("removeModule", () => {
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "remove-module-"));
    COPIED.forEach((file) => {
      mkdirSync(dirname(join(root, file)), { recursive: true });
      cpSync(file, join(root, file));
    });
    mkdirSync(join(root, "src/pages/cms"), { recursive: true });
    // Folder yang selalu ada di proyek
    ["src/services", "src/hooks/api"].forEach((folder) => mkdirSync(join(root, folder), { recursive: true }));
  }, 30_000);

  afterEach(() => rmSync(root, { recursive: true, force: true }), 30_000);

  // Folder sementara bukan repositori git, jadi semua file dianggap belum tersimpan
  const remove = (name) => removeModule(root, name, { isForced: true });

  it.each([
    [["zebras"], {}],
    [["zebras", "title", "level:select:low/high", "tag_id:relation:tags"], { group: "Zoo/Animals" }],
    [["zebra-crossings/zebra-crossing", "title"], { isHidden: true, idType: "uuid" }],
  ])("leaves everything as it was before %j with %j", (args, options) => {
    const before = snapshot();
    makeModule(root, args, options);
    remove(args[0].split("/")[0]);

    expect(snapshot()).toEqual(before);
  });

  it("detaches tabs one by one, and restores the parent after the last one", () => {
    makeModule(root, ["zebras", "name"]);
    const withoutTabs = snapshot();
    makeModule(root, ["stripes", "title"], { parent: "zebras" });
    const withOneTab = snapshot();
    makeModule(root, ["hooves", "title"], { parent: "zebras" });

    remove("hooves");
    expect(snapshot()).toEqual(withOneTab);
    remove("stripes");
    expect(snapshot()).toEqual(withoutTabs);
  });

  it("keeps a layout that was changed by hand", () => {
    const layout = "src/pages/cms/Zebras/Detail/Layout.tsx";
    makeModule(root, ["zebras", "name"]);
    makeModule(root, ["stripes", "title"], { parent: "zebras" });
    write(layout, read(layout).replace('label: "Overview"', 'label: "Ringkasan"'));
    remove("stripes");

    expect(read(layout)).toContain("Ringkasan");
    expect(read(layout)).not.toContain("stripes");
    expect(read("src/routes/private/zebras.routes.tsx")).toContain("/Detail/Layout");
    expect(read("src/routes/private/zebras.routes.tsx")).not.toContain("stripes");
  });

  it("keeps the Windows line endings", () => {
    write(MENU, read(MENU).replace(/\r?\n/g, "\r\n"));
    const before = read(MENU);
    makeModule(root, ["zebras"]);
    remove("zebras");

    expect(read(MENU)).toBe(before);
  });

  it("finds a menu that was moved and got its own icon, and cleans up the icon", () => {
    const before = read(MENU).replace(/\r\n/g, "\n");
    makeModule(root, ["zebras"]);
    const item = `{ icon: Rabbit, label: 'Zebra', path: '/zebras', permission: 'zebras.view' },`;
    const moved = read(MENU)
      .replace(/\r\n/g, "\n")
      .replace(/^ {6}\{\n {8}icon: Folder,\n {8}label: 'Zebras',[\s\S]*?\n {6}\},\n/m, "")
      .replace(/items: \[\n/, (start) => `${start}      ${item}\n`)
      .replace(/import \{\n/, (start) => `${start}  Rabbit,\n`);
    expect(moved).toContain(item);
    write(MENU, moved);
    remove("zebras");

    expect(read(MENU).replace(/\r\n/g, "\n")).toBe(before);
  });

  describe("refuses, and changes nothing", () => {
    const expectRefusal = (name, message, options = { isForced: true }) => {
      const before = snapshot();
      expect(() => removeModule(root, name, options)).toThrow(message);
      expect(snapshot()).toEqual(before);
    };

    it("when files are not saved in git", () => {
      makeModule(root, ["zebras"]);
      expectRefusal("zebras", /belum tersimpan di git/, {});
    });

    it("when another module points to it", () => {
      makeModule(root, ["zebras", "name"]);
      makeModule(root, ["riders", "name", "zebra_id:relation:zebras"]);
      expectRefusal("zebras", /masih dipakai[\s\S]*src\/mocks\/riders\.ts/);
    });

    it("when it has tabs, or another module lives in its folder", () => {
      makeModule(root, ["zebras", "name"]);
      makeModule(root, ["stripes", "title"], { parent: "zebras" });
      expectRefusal("zebras", /dulu:\n {2}stripes/);
      remove("stripes");
      makeModule(root, ["foals", "name"], { group: "Zebras/components" });
      expectRefusal("zebras", /dulu:\n {2}foals/);
    });

    it("when its permission is used elsewhere", () => {
      makeModule(root, ["zebras"]);
      write("src/pages/cms/Lain.tsx", 'export const allowed = "zebras.create";');
      expectRefusal("zebras", /src\/pages\/cms\/Lain\.tsx/);
    });

    it("when its menu has a submenu", () => {
      makeModule(root, ["zebras"]);
      write(MENU, read(MENU).replace("path: '/zebras',", "path: '/zebras', children: [{ label: 'A', path: '/a' }],"));
      expectRefusal("zebras", /submenu/);
    });

    it.each([
      ["lions", /tidak ditemukan/],
      ["news/news-item", /nama jamaknya saja/],
      ["../src", /nama jamaknya saja/],
      ["", /tidak valid/],
    ])("for the name %j", (name, message) => expectRefusal(name, message));

    it("when the module was not made by the generator", () => {
      write("src/routes/private/zebras.routes.tsx", 'export const zebrasRoutes = { path: "zebras" };');
      expectRefusal("zebras", /bukan hasil make:module/);
    });
  });

  it("points out other places that mention its address", () => {
    makeModule(root, ["zebras"]);
    write("src/pages/cms/Lain.tsx", 'export const link = "/zebras/create";');

    expect(planRemoval(root, "zebras").mentions).toEqual(["src/pages/cms/Lain.tsx"]);
    expect(existsSync(join(root, "src/pages/cms/Zebras"))).toBe(true);
  });
});
