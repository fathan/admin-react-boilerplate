import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { COMMANDS } from "../src/pages/cms/Documentation/components/ModuleGenerator/examples";
import { FIELD_TYPES } from "./make-module.fields.mjs";
import { makeModule, parseArgs, parseFields, parseName, toSingular } from "./make-module.mjs";

const REGISTRIES = [
  "src/routes/private/index.tsx",
  "src/mocks/handlers.ts",
  "src/components/layouts/Sidebar/menu.ts",
  "src/config/permissions.ts",
];

/** Modul tujuan untuk field `relation`. */
const RELATED = ["src/mocks/tags.ts", "src/types/tag.types.ts"];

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
    [["title", "size:radio"], /pilihannya/],
    [["title", "notes:text:full:wide"], /satu lebar/],
    [["title", "section=Contact", "email:email"], /Nama bagian/],
    [["title", "section=contact", "section=address", "city"], /belum punya field/],
    [["section=a", "title", "section=b", "x", "section=a", "y"], /dua kali/],
    [["title", "tab=a", "x", "tab=a", "y"], /dua kali/],
    [["title", "tab=a", "tab=b", "x"], /belum punya field/],
    [["title", "list=items"], /belum punya field/],
    [["title", "list=2nd", "x"], /Nama daftar/],
    [["title", "list=items:unique", "x"], /hanya bisa memakai aturan optional/],
    [["title", "list=items", "code:text:unique"], /unique belum didukung/],
    [["title", "list=items", "x", "list=items", "y"], /kembar/],
    [["title", "items", "list=items", "x"], /kembar/],
    [["title", "level:select:a/b", "list=items", "level:radio:c/d"], /dipakai dua kali/],
    [["list=items", "title"], /Field pertama/],
    [["title", "volume:slider:optional"], /tidak memakai aturan/],
    [["title", "tag:relation:tags"], /_id/],
    [["title", "tag_id:relation"], /nama modulnya/],
    [["title", "tag", "tag_id:relation:tags"], /kembar|bertabrakan/],
  ])("explains what is wrong with %j", (fields, message) => {
    expect(() => parseFields(fields)).toThrow(message);
  });
});

describe("options", () => {
  it("separates the options from the fields", () => {
    expect(parseArgs(["products", "title", "--group=Sales", "--overwrite"])).toEqual({
      args: ["products", "title"],
      group: "Sales",
      isHidden: false,
      isTabbed: false,
      isOverwrite: true,
    });
    expect(parseArgs(["products", "--no-menu", "--parent=projects", "--id=uuid"])).toMatchObject({
      parent: "projects",
      idType: "uuid",
      isHidden: true,
    });
  });

  it("still works when npm takes the options because the -- is missing", () => {
    expect(parseArgs(["products"], { npm_config_group: "Sales", npm_config_overwrite: "true", npm_config_menu: "" })).toMatchObject({
      group: "Sales",
      isHidden: true,
      isOverwrite: true,
    });
  });

  it.each([
    [["products", "--group", "Sales"], /--group=Sales/],
    [["products", "--group="], /--group=Sales/],
    [["products", "--grup=Sales"], /tidak dikenal/],
    [["products", "--parent"], /--parent=projects/],
    [["products", "--menu"], /tidak dikenal/],
    [["products", "--table"], /--table=client/],
    [["products", "--columns"], /--columns=3/],
  ])("explains what is wrong with %j", (argv, message) => {
    expect(() => parseArgs(argv)).toThrow(message);
  });
});

describe("makeModule", () => {
  // Folder sementara berisi salinan file pendaftaran yang asli, supaya penandanya ikut diperiksa.
  // Batas waktunya longgar, karena disk bisa sibuk saat semua test berjalan bersamaan.
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "make-module-"));
    [...REGISTRIES, ...RELATED].forEach((file) => {
      mkdirSync(dirname(join(root, file)), { recursive: true });
      cpSync(file, join(root, file));
    });
  }, 30_000);

  afterEach(() => rmSync(root, { recursive: true, force: true }), 30_000);

  it.each(Object.values(COMMANDS))("can run the documented example: %s", (command) => {
    const argv = command.replace("npm run make:module ", "").split(" ").filter((arg) => arg !== "--");
    const { args, ...options } = parseArgs(argv);

    expect(Object.keys(makeModule(root, args, options).files).length).toBeGreaterThan(12);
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

  it("puts only the pages in the group folder", () => {
    const { files } = makeModule(root, ["products", "title", "level:select:low/high"], { group: "Sales" });
    const pages = Object.keys(files).filter((file) => file.startsWith("src/pages/"));

    expect(pages.length).toBeGreaterThan(7);
    expect(pages.every((file) => file.startsWith("src/pages/cms/Sales/Products/"))).toBe(true);
    // Tidak ada yang masih menunjuk ke lokasi tanpa grup
    expect(Object.values(files).join("\n")).not.toContain("pages/cms/Products");
    expect(read("src/routes/private/products.routes.tsx")).toContain('import("@/pages/cms/Sales/Products/List")');
    expect(read("src/routes/private/products.routes.tsx")).toContain('path: "products"');
    expect(read(REGISTRIES[2])).toContain("path: '/products'");
  });

  it.each([
    ["HumanResource/components/Test1/components", "HumanResource/components/Test1/components"],
    ["Sales/Retail/", "Sales/Retail"],
    ["Sales\\Retail", "Sales/Retail"],
  ])("accepts the group %j, as deep as needed", (group, folder) => {
    const { files } = makeModule(root, ["products"], { group });

    expect(files).toHaveProperty([`src/pages/cms/${folder}/Products/List/index.tsx`]);
    expect(read("src/routes/private/products.routes.tsx")).toContain(`import("@/pages/cms/${folder}/Products/List")`);
    expect(() => makeModule(root, ["products"], { isOverwrite: true })).toThrow(`sudah ada di src/pages/cms/${folder}/`);
  });

  it.each(["../Sales", "Sales/../..", "/Sales", "Sales//Retail", "Sales Team", "C:/Sales"])("refuses the group %j", (group) => {
    expect(() => makeModule(root, ["products"], { group })).toThrow(/tidak valid/);
  });

  it("can put a module inside another module", () => {
    makeModule(root, ["products"]);
    makeModule(root, ["brands"], { group: "Products/components" });

    expect(existsSync(join(root, "src/pages/cms/Products/components/Brands/index.tsx"))).toBe(true);
    expect(existsSync(join(root, "src/pages/cms/Products/index.tsx"))).toBe(true);
  });

  it("refuses a folder that only differs in letter case", () => {
    makeModule(root, ["products"], { group: "Sales/Retail" });

    expect(() => makeModule(root, ["brands"], { group: "Sales/retail" })).toThrow('Tulis "Retail", bukan "retail"');
  });

  it.each([
    [undefined, "Sales", "src/pages/cms/Products"],
    ["Sales", undefined, "src/pages/cms/Sales/Products"],
    ["Sales", "Content", "src/pages/cms/Sales/Products"],
    ["Sales/Retail", "Sales", "src/pages/cms/Sales/Retail/Products"],
  ])("does not leave old pages behind when moving from %s to %s", (from, to, location) => {
    makeModule(root, ["products"], { group: from });

    expect(() => makeModule(root, ["products"], { group: to, isOverwrite: true })).toThrow(`sudah ada di ${location},`);
  });

  it("writes email, phone, rupiah, and datetime fields", () => {
    makeModule(root, ["events", "title", "email:email:unique", "phone:phone:optional", "price:rupiah", "publish_at:datetime"]);
    const pages = "src/pages/cms/Events";
    const form = read(`${pages}/components/EventForm/index.tsx`);
    const schema = read(`${pages}/components/EventForm/formSchema.ts`);

    expect(read("src/types/event.types.ts")).toContain("price: number;");
    expect(read("src/types/event.types.ts")).toContain("phone: string | null;");
    expect(read("src/mocks/events.ts")).toContain('searchIn: ["title", "email", "phone"]');
    expect(form).toContain('type="email"');
    expect(form).toContain("<BasePhoneInput inputRef={field.ref}");
    expect(form).toContain("<BaseRupiahInput inputRef={field.ref}");
    expect(form).toContain("publish_at: fromDateTimeInput(values.publish_at),");
    expect(schema).toContain('.email("Email is not valid")');
    // Garis miring terbaliknya tidak boleh hilang di template
    expect(schema).toContain(String.raw`/^(\+628\d{8,11})?$/`);
    expect(read(`${pages}/List/index.tsx`)).toContain('formatRupiah(value) || "-"');
    expect(read(`${pages}/Detail/index.tsx`)).toContain("formatDateTime(event.publish_at)");
  });

  it("documents every field type", () => {
    const page = readFileSync("src/pages/cms/Documentation/components/ModuleGenerator/InputTypeExamples.tsx", "utf8");
    const examples = [...page.matchAll(/^\s+field: "([^"]+)",/gm)].map(([, field]) => field);

    expect(examples.map((field) => field.split(":")[1]).sort()).toEqual(Object.keys(FIELD_TYPES).sort());
    // Tabel komponennya harus sama dengan yang dipasang generator
    const documented = [...page.matchAll(/^\s+field: "[^:"]+:(\w+)[^"]*",\r?\n\s+component: "(\w+)",\r?\n\s+path: "([^"]+)",/gm)];
    expect(documented).toHaveLength(examples.length);
    documented.forEach(([, type, component, path]) => {
      expect(FIELD_TYPES[type].imports.form.map(([name, from]) => `${name} ${from}`), type).toContain(`${component} @/${path}`);
      expect(existsSync(`src/${path}/index.tsx`), path).toBe(true);
    });
    examples.forEach((field) => expect(() => makeModule(root, ["samples", "name", field], { isOverwrite: true })).not.toThrow(/Field/));
  });

  it("connects a relation to its module", () => {
    makeModule(root, ["articles", "title", "tag_id:relation:tags:optional"]);

    expect(read("src/types/article.types.ts")).toContain("tag?: { id: number; name: string } | null;");
    expect(read("src/types/article.types.ts")).toContain('Omit<Article, "id" | "created_at" | "tag">');
    expect(read("src/mocks/articles.ts")).toContain('import { tagsMock } from "./tags";');
    expect(read("src/pages/cms/Articles/components/ArticleForm/index.tsx")).toContain('endpoint="/cms/tags"');
  });

  it.each([
    ["x_id:relation:nothing", /modul nothing belum ada/],
    ["tag_id:relation:tags/title", /tidak punya field teks "title"/],
    ["article_id:relation:articles", /modulnya sendiri/],
  ])("refuses the relation %s and writes nothing", (field, message) => {
    expect(() => makeModule(root, ["articles", "title", field])).toThrow(message);
    expect(existsSync(join(root, "src/types/article.types.ts"))).toBe(false);
  });

  it("holds the save button while a file is uploading", () => {
    makeModule(root, ["galleries", "title", "photo:image"]);

    expect(read("src/pages/cms/Galleries/components/GalleryForm/index.tsx")).toContain("isDisabled: isUploading");
  });

  it("keeps a module without a menu protected by its permission", () => {
    makeModule(root, ["audit-logs", "title"], { isHidden: true });

    expect(read(REGISTRIES[2]).replace(/\r\n/g, "\n")).toMatch(/path: '\/audit-logs',\n\s+permission: 'audit-logs.view',\n\s+isHidden: true,/);
    expect(read(REGISTRIES[3])).toContain('key: "audit-logs"');
  });

  it("uses text ids everywhere when they are UUIDs, also towards the related module", () => {
    makeModule(root, ["clients", "name"], { idType: "uuid" });
    makeModule(root, ["invoices", "title", "client_id:relation:clients", "tag_id:relation:tags"], { idType: "uuid" });
    const types = read("src/types/invoice.types.ts");

    expect(types).toContain("  id: string;");
    expect(types).toContain("client_id: string;");
    expect(types).toContain("tag_id: number;");
    expect(read("src/mocks/invoices.ts")).toContain("client_id: toSampleUuid((number % 3) + 1),");
    expect(read("src/pages/cms/Invoices/components/InvoiceForm/formSchema.ts")).toContain("client_id: z.string().nullable()");
  });

  it("loads everything at once for a client-side table, also inside another module", () => {
    makeModule(root, ["projects", "name"]);
    makeModule(root, ["branches", "name"], { table: "client" });
    makeModule(root, ["tasks", "title"], { table: "client", parent: "projects" });
    const page = read("src/pages/cms/Branches/List/index.tsx");

    expect(read("src/hooks/api/projects/index.ts")).toContain("useList: useProjects,");
    expect(read("src/hooks/api/branches/index.ts")).toContain("useAll: useBranches,");
    expect(page).toContain("= useBranches();");
    expect(page).not.toMatch(/serverSide|totalRows|ServerSideParams/);
    expect(read("src/pages/cms/Projects/Detail/tabs/Tasks/List/index.tsx")).toContain("= useTasks(projectId);");
  });

  it("lays out the form in the chosen columns and widths", () => {
    const fields = ["title", "address:text:full", "notes:textarea:single", "area:text:wide", "tag_id:relation:tags:full", "is_active:switch"];
    const getForm = (columns) => {
      const name = ["ones", "twos", "threes"][columns - 1];
      const { files } = makeModule(root, [name, ...fields], { columns });
      return Object.entries(files).find(([file]) => file.endsWith("Form/index.tsx"))[1];
    };
    const [one, two, three] = [1, 2, 3].map(getForm);

    expect(one).toContain('<div className="grid grid-cols-1">');
    expect(one).not.toContain("col-span");
    expect(count(two, 'className="md:col-span-2"')).toBe(3);
    expect(three).toContain("md:grid-cols-2 xl:grid-cols-3");
    expect(three).toMatch(/label="Address" isRequired error=\{errors\.address\?\.message\} className="md:col-span-full"/);
    expect(three).toMatch(/label="Area" isRequired error=\{errors\.area\?\.message\} className="md:col-span-2"/);
    // Yang membawa labelnya sendiri dibungkus, karena tidak punya UIFormField
    expect(three).toMatch(/<div className="md:col-span-full">\n\s+<Controller\n\s+name="tag_id"/);
    expect(three).toMatch(/label="Notes" isRequired error=\{errors\.notes\?\.message\}>/);
  });

  it("groups the form into titled sections, or into tabs", () => {
    const fields = ["title", "section=contact-info", "email:email", "phone:phone", "section=address", "city"];
    makeModule(root, ["suppliers", ...fields]);
    makeModule(root, ["vendors", ...fields], { isTabbed: true });
    const stacked = read("src/pages/cms/Suppliers/components/SupplierForm/index.tsx");
    const tabbed = read("src/pages/cms/Vendors/components/VendorForm/index.tsx");

    expect([...stacked.matchAll(/<CrudFormSection title="([^"]+)"/g)].map(([, name]) => name)).toEqual([
      "General",
      "Contact info",
      "Address",
    ]);
    expect(stacked).not.toContain("submitCount");
    expect(tabbed).toContain('fields: ["email", "phone"],');
    expect(tabbed).toContain("formState: { errors, isDirty, submitCount },");
    // Bagian yang hanya berisi judul data tidak perlu tampil di detail
    const detail = read("src/pages/cms/Suppliers/Detail/index.tsx");
    expect([...detail.matchAll(/<h2[^>]*>([^<]+)</g)].map(([, name]) => name)).toEqual(["Contact info", "Address"]);
  });

  it("puts several sections and lists in one tab", () => {
    makeModule(root, ["vendors", ..."title tab=contact section=office email:email section=home city list=items:optional name qty:number".split(" ")]);
    const form = read("src/pages/cms/Vendors/components/VendorForm/index.tsx");

    expect([...form.matchAll(/ label: "([^"]+)",\n\s+fields/g)].map(([, name]) => name)).toEqual(["General", "Contact"]);
    expect(form).toContain('fields: ["email", "city", "items"],');
    expect([...form.matchAll(/<CrudForm(?:Section|List)\s+title="([^"]+)"/g)].map(([, name]) => name)).toEqual(["Office", "Home", "Items"]);
  });

  it("makes a list of rows, required unless told otherwise", () => {
    makeModule(root, ["vendors", ..."title list=order-items product:text qty:number list=notes:optional body:textarea".split(" ")]);
    const form = read("src/pages/cms/Vendors/components/VendorForm/index.tsx");
    const schema = read("src/pages/cms/Vendors/components/VendorForm/formSchema.ts");

    expect(read("src/types/vendor.types.ts")).toContain("order_items: VendorOrderItem[];");
    expect(form).toContain('useFieldArray({ control, name: "order_items" })');
    expect(form).toContain("order_items: [EMPTY_ORDER_ITEM],");
    expect(form).toContain("notes: [],");
    expect(form).toContain("register(`order_items.${index}.product`)");
    expect(form).toContain("errors.order_items?.[index]?.product?.message");
    expect(schema.match(/Add at least one [a-z ]+/g)).toEqual(["Add at least one order item"]);
  });

  it("refuses the tabs option when the tabs are already named", () => {
    expect(() => makeModule(root, ["vendors", "title", "tab=a", "x"], { isTabbed: true })).toThrow(/tidak perlu/);
  });

  it("shows the detail in tabs when asked to", () => {
    const fields = "title tab=contact section=office email:email list=branches city tab=work list=items qty:number".split(" ");
    makeModule(root, ["vendors", ...fields], { detail: "tabs" });
    const detail = read("src/pages/cms/Vendors/Detail/index.tsx");

    // Tab General hanya berisi judul data, yang sudah tampil di atas
    expect([...detail.matchAll(/ label: "([^"]+)",/g)].map(([, name]) => name)).toEqual(["Contact", "Work"]);
    expect([...detail.matchAll(/<h2[^>]*>([^<]+)</g)].map(([, name]) => name)).toEqual(["Office", "Branches", "Items"]);
    expect(count(detail, 'label="Created"')).toBe(1);

    makeModule(root, ["suppliers", "title", "section=contact", "email:email"], { detail: "tabs" });
    expect(read("src/pages/cms/Suppliers/Detail/index.tsx")).toContain('label: "Contact"');
    expect(() => makeModule(root, ["plains", "title"], { detail: "tabs" })).toThrow(/butuh tab/);
    expect(() => makeModule(root, ["plains", "title"], { detail: "grid" })).toThrow(/tidak dikenal/);
  });

  it("refuses tabs without sections", () => {
    expect(() => makeModule(root, ["vendors", "title"], { isTabbed: true })).toThrow(/butuh bagian/);
  });

  it("refuses an unknown number of columns", () => {
    expect(() => makeModule(root, ["branches"], { columns: "4" })).toThrow(/1, 2, 3/);
  });

  it("refuses an unknown kind of table", () => {
    expect(() => makeModule(root, ["branches"], { table: "static" })).toThrow(/server atau client/);
  });

  it("refuses an unknown kind of id", () => {
    expect(() => makeModule(root, ["clients"], { idType: "ulid" })).toThrow(/tidak dikenal/);
  });

  describe("inside another module", () => {
    const layout = "src/pages/cms/Sales/Projects/Detail/Layout.tsx";
    const route = "src/routes/private/projects.routes.tsx";
    beforeEach(() => {
      makeModule(root, ["projects", "name"], { group: "Sales" });
    });

    it("adds tabs to the detail page of the parent without changing that page", () => {
      const detail = "src/pages/cms/Sales/Projects/Detail/index.tsx";
      writeFileSync(join(root, detail), "// diubah sendiri");
      const { files } = makeModule(root, ["tasks", "title"], { parent: "projects" });
      makeModule(root, ["project-notes", "title"], { parent: "projects" });

      expect(read(detail)).toBe("// diubah sendiri");
      expect(files).toHaveProperty(["src/pages/cms/Sales/Projects/Detail/tabs/Tasks/List/index.tsx"]);
      expect(count(read(route), "/Projects/Detail/Layout")).toBe(1);
      expect(read(route)).toMatch(/tasksTabRoute,\n\s+projectNotesTabRoute,/);
      expect(read(route)).toMatch(/tasksRoutes,\n\s+projectNotesRoutes,/);
      expect(read(layout)).toContain('{ label: "Tasks", path: "tasks", permission: "tasks.view" }');
      expect(read(layout)).toContain('{ label: "Project notes", path: "project-notes", permission: "project-notes.view" }');
      expect(read(REGISTRIES[0])).not.toContain("tasksRoutes");
    });

    it("sends the parent through the address, and never in the payload", () => {
      makeModule(root, ["tasks", "title"], { parent: "projects" });

      expect(read("src/types/task.types.ts")).toContain('Omit<Task, "id" | "created_at" | "project_id">');
      expect(read("src/services/task.service.ts")).toContain("`/cms/projects/${projectId}/tasks`");
      expect(read("src/mocks/tasks.ts")).toContain('path: "/cms/projects/:parentId/tasks"');
      expect(read(REGISTRIES[2]).replace(/\r\n/g, "\n")).toMatch(/path: '\/projects\/detail\/:id\/tasks',\n.*\n\s+isHidden: true,/);
    });

    it.each([
      [["x", "title"], { parent: "nothing" }, /belum ada/],
      [["x", "title"], { parent: "tasks" }, /hanya satu tingkat/],
      [["x", "title"], { parent: "projects", group: "Sales" }, /Pilih salah satu/],
      [["x", "title", "project_id:relation:projects"], { parent: "projects" }, /tidak perlu ditulis/],
      [["x", "title", "task_id:relation:tasks/title"], {}, /di dalam modul lain/],
      [["projects", "name"], { group: "Sales", isOverwrite: true }, /sebagai tab/],
    ])("refuses %j with %j and writes nothing", (args, options, message) => {
      makeModule(root, ["tasks", "title"], { parent: "projects" });
      const before = [...REGISTRIES, route, layout].map(read);

      expect(() => makeModule(root, args, options)).toThrow(message);
      expect([...REGISTRIES, route, layout].map(read)).toEqual(before);
    });

    it("explains when the route of the parent was rewritten", () => {
      writeFileSync(join(root, route), read(route).replace('path: "detail/:id"', 'path: "detail/:projectId"'));

      expect(() => makeModule(root, ["tasks"], { parent: "projects" })).toThrow(/sudah diubah/);
    });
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
