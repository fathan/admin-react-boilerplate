// Isi file yang dibuat `npm run make:module`. Ubah di sini jika pola modulnya berubah.
// Yang berbeda per tipe field ada di `make-module.fields.mjs`.
import { FIELD_TYPES, getFieldWidth, sampleId, tsId, uuidImport } from "./make-module.fields.mjs";

const join = (lines) => lines.filter((line) => line !== false && line !== undefined).join("\n");
const indent = (text, size) =>
  text
    .split("\n")
    .map((line) => (line ? " ".repeat(size) + line : line))
    .join("\n");
const block = (items, size) => indent(join(items), size);

const typeOf = (field) => FIELD_TYPES[field.type];
const optionsName = ({ name }) => `${name.toUpperCase()}_OPTIONS`;
const withOptions = (fields) => fields.filter((field) => typeOf(field).takes === "options");

const getTsType = (field) => {
  const { ts, isNeverNull } = typeOf(field);
  return field.isOptional && !isNeverNull ? `${ts(field)} | null` : ts(field);
};

/** Impor yang dibutuhkan semua field untuk satu file: `form`, `list`, `detail`, `mock`, atau `test`. */
const getFieldImports = (fields, file, optionsPath) =>
  fields.flatMap((field) => {
    const imports = typeOf(field).imports[file] ?? [];
    return (typeof imports === "function" ? imports(field) : imports).map(([name, from, kind]) => [
      name === "*options" ? optionsName(field) : name,
      from === "OPTIONS" ? optionsPath : from,
      kind,
    ]);
  });

const compare = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/** Gabungkan impor dari asal yang sama, lalu urutkan: paket, `@/...`, kemudian file di dekatnya. */
const renderImports = (entries) => {
  const sources = new Map();
  entries.forEach(([name, from, kind = "default"]) => {
    const key = `${from}|${kind === "type"}`;
    if (!sources.has(key)) sources.set(key, { from, isType: kind === "type", names: new Set() });
    const source = sources.get(key);
    if (kind === "default") source.defaultName = name;
    else source.names.add(name);
  });

  const lines = [...sources.values()].map(({ from, isType, defaultName, names }) => {
    const named = names.size > 0 && `{ ${[...names].sort(compare).join(", ")} }`;
    return { from, text: `import ${isType ? "type " : ""}${[defaultName, named].filter(Boolean).join(", ")} from "${from}";` };
  });
  const isLocal = ({ from }) => /^(@\/|\.)/.test(from);
  const rank = ({ from }) => (from.startsWith("@/") ? 0 : 3 - from.lastIndexOf("../") / 10);
  const local = lines
    .filter(isLocal)
    .sort((a, b) => rank(a) - rank(b) || compare(a.from.toLowerCase(), b.from.toLowerCase()));

  return [...lines.filter((line) => !isLocal(line)), local.length < lines.length && { text: "" }, ...local]
    .filter(Boolean)
    .map(({ text }) => text)
    .join("\n");
};

// ─── Induk ────────────────────────────────────────────────────────────────────
// Modul dengan `parent` tampil sebagai tab di halaman detail induknya. Navigasinya memakai alamat relatif, karena id
// induknya ikut di alamat.

/** Awalan alamat halaman modul ini, dari halaman daftar atau dari halaman lainnya. */
const fromList = ({ parent, plural }) => (parent ? "" : `/${plural}/`);
const fromPage = ({ parent, plural }) => (parent ? "../" : `/${plural}/`);
const listPath = ({ parent, plural }) => (parent ? ".." : `/${plural}/list`);
/** Nama id induk di kode dan di data, mis. `projectId` dan `project_id`. */
const parentId = ({ parent }) => `${parent.camelSingular}Id`;
const parentArg = (context) => (context.parent ? parentId(context) : "");
const readParentId = (context) => (context.parent ? `  const { id: ${parentId(context)} = "" } = useParams();\n` : "");
/** Id data nomor sekian, sebagai teks di alamat dan sebagai nilai di kode. */
const idText = (idType, number) => (idType === "uuid" ? `00000000-0000-4000-8000-${String(number).padStart(12, "0")}` : String(number));
const idValue = (idType, number) => (idType === "uuid" ? `"${idText(idType, number)}"` : String(number));

// ─── Data ─────────────────────────────────────────────────────────────────────

const typesFile = ({ Singular, fields, idType, parent }) => `export interface ${Singular} {
  id: ${tsId(idType)};
${parent ? `  /** Induknya. Diisi server dari alamatnya, jadi tidak ikut dikirim. */\n  ${parent.key}: ${tsId(parent.idType)};\n` : ""}${block(fields.map((field) => `${field.name}: ${getTsType(field)};`), 2)}
${fields
  .filter((field) => typeOf(field).extraTs)
  .map((field) => `  /** Dikirim server bersama \`${field.name}\`, untuk ditampilkan. */\n  ${typeOf(field).extraTs(field)}\n`)
  .join("")}  created_at: string;
}

export type Create${Singular}Payload = Omit<${Singular}, ${["id", "created_at", ...(parent ? [parent.key] : []), ...fields.map((field) => typeOf(field).extraKey?.(field)).filter(Boolean)]
  .map((name) => `"${name}"`)
  .join(" | ")}>;

export type Update${Singular}Payload = Partial<Create${Singular}Payload>;
`;

const serviceFile = ({ Singular, camelSingular, singular, plural, parent }) => `import type { Create${Singular}Payload, ${Singular}, Update${Singular}Payload } from "@/types/${singular}.types";
import { createCrudService } from "./crud.service";

${
  parent
    ? `/** Data milik satu ${parent.label.toLowerCase()}. */
export const ${camelSingular}Service = (${parent.camelSingular}Id: string) =>
  createCrudService<${Singular}, Create${Singular}Payload, Update${Singular}Payload>(\`/cms/${parent.plural}/\${${parent.camelSingular}Id}/${plural}\`);`
    : `export const ${camelSingular}Service = createCrudService<${Singular}, Create${Singular}Payload, Update${Singular}Payload>("/cms/${plural}");`
}
`;

const hooksFile = ({ Singular, Plural, camelSingular, singular, plural, singularLabel, pluralLabel, parent, isClientTable }) => `import { ${parent ? "createNestedCrudHooks" : "createCrudHooks"} } from "@/hooks/api/${parent ? "createNestedCrudHooks" : "createCrudHooks"}";
import { ${camelSingular}Service } from "@/services/${singular}.service";

${parent ? `/** Semua hook menerima id ${parent.label.toLowerCase()} lebih dulu, mis. \`use${Plural}(${parent.camelSingular}Id${isClientTable ? "" : ", params"})\`. */\n` : ""}export const {
  keys: ${camelSingular}Keys,
  ${isClientTable ? "useAll" : "useList"}: use${Plural},
  useDetail: use${Singular}Detail,
  useCreate: useCreate${Singular},
  useUpdate: useUpdate${Singular},
  useRemove: useDelete${Plural},
} = ${parent ? "createNestedCrudHooks" : "createCrudHooks"}({
  key: "${plural}",
  label: ["${singularLabel}", "${pluralLabel.toLowerCase()}"],
  service: ${camelSingular}Service,
});
`;

const getSample = (field, index, context) =>
  index === 0 ? `\`${context.singularLabel} \${number}\`` : typeOf(field).sample(field, context);

const mockFile = (context) => {
  const { Singular, singular, plural, singularLabel, fields, mock, idType, parent } = context;
  const selects = withOptions(fields);
  const searchable = fields.filter((field) => typeOf(field).isSearchable);
  const relations = fields.filter((field) => typeOf(field).resolve);
  const unique = fields.filter(({ isUnique }) => isUnique);
  const quote = (items) => items.map(({ name }) => `"${name}"`).join(", ");

  return `${renderImports([
    [Singular, `@/types/${singular}.types`, "type"],
    ["createMockCrud", "./createMockCrud", "named"],
    ...getFieldImports(fields, "mock"),
    ...uuidImport(idType),
    ...uuidImport(parent?.idType),
  ])}

${selects
  .map(
    ({ name, options, type }) =>
      `const ${name.toUpperCase()}_VALUES: NonNullable<${Singular}["${name}"]>${FIELD_TYPES[type].isMultiple ? "" : "[]"} = [${options.map(({ value }) => `"${value}"`).join(", ")}];\n`
  )
  .join("")}${selects.length ? "\n" : ""}/** Data karangan untuk development. */
const create${Singular}Samples = (): ${Singular}[] =>
  Array.from({ length: ${parent ? 30 : 24} }, (_, index) => {
    const number = index + 1;

    return {
      ${idType === "uuid" ? `id: ${sampleId(idType, "number")}` : "id: number"},
${parent ? `      // 24 data pertama milik ${parent.label.toLowerCase()} pertama, sisanya milik yang kedua\n      ${parent.key}: ${sampleId(parent.idType, "number <= 24 ? 1 : 2")},\n` : ""}${block(fields.map((field, index) => `${field.name}: ${getSample(field, index, context)},`), 6)}
      created_at: \`2026-\${String((index % 12) + 1).padStart(2, "0")}-10T03:00:00.000Z\`,
    };
  });

export const ${mock} = createMockCrud<${Singular}>({
  path: "/cms/${parent ? `${parent.plural}/:parentId/` : ""}${plural}",
${parent ? `  parentKey: "${parent.key}",\n` : ""}  label: "${singularLabel}",
  createItems: create${Singular}Samples,
  searchIn: [${quote(searchable)}],
${unique.length ? `  unique: [${quote(unique)}],\n` : ""}${
    relations.length
      ? `  resolve: (item) => ({\n    ...item,\n${relations.map((field) => `    ${typeOf(field).resolve(field)},\n`).join("")}  }),\n`
      : ""
  }});
`;
};

const nestedRoutesFile = ({ plural, camelSingular, pagesPath, routes, parent }) => `import { lazyPage } from "../lazyPage";

/** Daftarnya, sebagai tab di halaman detail ${parent.label.toLowerCase()}. */
export const ${routes.replace(/Routes$/, "TabRoute")} = {
  path: "${plural}",
  lazy: lazyPage(() => import("@/${pagesPath}/List")),
};

/** Halaman lainnya, di luar tab. */
export const ${routes} = {
  path: "detail/:id/${plural}",
  lazy: lazyPage(() => import("@/${pagesPath}")),
  children: [
    { path: "create", lazy: lazyPage(() => import("@/${pagesPath}/Create")) },
    { path: "detail/:${camelSingular}Id", lazy: lazyPage(() => import("@/${pagesPath}/Detail")) },
    { path: "update/:${camelSingular}Id", lazy: lazyPage(() => import("@/${pagesPath}/Update")) },
  ],
};
`;

const routesFile = ({ plural, pagesPath, routes }) => `import { redirect } from "react-router-dom";

import { lazyPage } from "../lazyPage";

export const ${routes} = {
  path: "${plural}",
  lazy: lazyPage(() => import("@/${pagesPath}")),
  children: [
    { index: true, loader: () => redirect("list") },
    { path: "list", lazy: lazyPage(() => import("@/${pagesPath}/List")) },
    { path: "create", lazy: lazyPage(() => import("@/${pagesPath}/Create")) },
    { path: "detail/:id", lazy: lazyPage(() => import("@/${pagesPath}/Detail")) },
    { path: "update/:id", lazy: lazyPage(() => import("@/${pagesPath}/Update")) },
  ],
};
`;

// ─── Halaman ──────────────────────────────────────────────────────────────────

/** Layout halaman detail induk, dengan satu tab pertama untuk halaman detailnya sendiri. */
export const detailLayoutFile = ({ Singular, camelSingular, plural, label, titleKey }) => `import { Outlet, useParams } from "react-router-dom";

import CrudDetailTabs, { type CrudDetailTab } from "@/components/fragments/Crud/CrudDetailTabs";
import CrudLoader from "@/components/fragments/Crud/CrudLoader";
import { use${Singular}Detail } from "@/hooks/api/${plural}";

const TABS: CrudDetailTab[] = [
  { label: "Overview", path: "" },
  // make:module menambahkan tab di atas baris ini
];

/** Isi tab tidak dimuat jika datanya tidak ditemukan. */
const Cms${Singular}DetailLayout = () => {
  const { id = "" } = useParams();

  return (
    <CrudLoader query={use${Singular}Detail(id)} label="${label}">
      {(${camelSingular}) => (
        <>
          <CrudDetailTabs title={${camelSingular}.${titleKey}} tabs={TABS} />
          <Outlet />
        </>
      )}
    </CrudLoader>
  );
};

export default Cms${Singular}DetailLayout;
`;

const nestedLayoutPage = ({ Plural, pluralLabel, parent }) => `import { ArrowLeft } from "lucide-react";
import { Link, Outlet, useParams } from "react-router-dom";

import CrudLoader from "@/components/fragments/Crud/CrudLoader";
import { use${parent.Singular}Detail } from "@/hooks/api/${parent.plural}";

/** Halaman di luar tab, dengan tautan kembali ke daftarnya. */
const Cms${parent.Singular}${Plural} = () => {
  const { id = "" } = useParams();

  return (
    <CrudLoader query={use${parent.Singular}Detail(id)} label="${parent.label}">
      {(${parent.camelSingular}) => (
        <>
          <Link
            to="."
            className="mb-4 inline-flex items-center gap-2 text-sm text-gray-600 hover:underline dark:text-gray-400"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            {${parent.camelSingular}.${parent.titleKey}} / ${pluralLabel}
          </Link>
          <Outlet />
        </>
      )}
    </CrudLoader>
  );
};

export default Cms${parent.Singular}${Plural};
`;

const layoutPage = ({ Plural }) => `import { Outlet } from "react-router-dom";

const Cms${Plural} = () => <Outlet />;

export default Cms${Plural};
`;

const getSelectOptions = (options) =>
  `[\n${options.map(({ value, label }) => `  { label: "${label}", value: "${value}" },`).join("\n")}\n]`;

const valuesFile = ({ Singular, singular, fields }) => {
  const selects = withOptions(fields);
  return `import type { ${Singular} } from "@/types/${singular}.types";

${selects
  .map(
    (field) =>
      `export const ${optionsName(field)}: { label: string; value: NonNullable<${Singular}["${field.name}"]>${
        typeOf(field).isMultiple ? "[number]" : ""
      } }[] = ${getSelectOptions(field.options)};\n`
  )
  .join("\n")}
/** Label untuk sebuah pilihan, atau \`null\` jika kosong. */
export const getOptionLabel = (options: { label: string; value: string }[], value: string | null) =>
  options.find((option) => option.value === value)?.label ?? value;
`;
};

const getColumn = (field, context, index) => {
  const { camelSingular } = context;
  const path = `${fromList(context)}detail/`;

  return index === 0
    ? `${field.name}: {
  header: "${field.label}",
  cell: ({ row: { original: ${camelSingular} } }) => (
    <Link to={\`${path}\${${camelSingular}.id}\`} className="font-medium hover:text-digital-blue-500 hover:underline">
      {${camelSingular}.${field.name}}
    </Link>
  ),
},`
    : typeOf(field).column(field, camelSingular);
};

const listPage = (context) => {
  const { Singular, Plural, camelSingular, singular, plural, singularLabel, pluralLabel, fields, idType, parent, isClientTable } = context;
  const searchable = fields.filter((field) => typeOf(field).isSearchable).map(({ label }) => label.toLowerCase());

  return `${renderImports([
    ["useState", "react", "named"],
    ...["Edit", "Plus", "Trash"].map((name) => [name, "lucide-react", "named"]),
    ...["Link", "useNavigate", ...(parent ? ["useParams"] : [])].map((name) => [name, "react-router-dom", "named"]),
    ["CrudDeleteDialog", "@/components/fragments/Crud/CrudDeleteDialog"],
    ["BaseButton", "@/components/shared/atoms/BaseButton"],
    ["UIContentCard", "@/components/shared/molecules/UIContentCard"],
    ["AppDataTable", "@/components/shared/organisms/AppDataTable"],
    ...[`useDelete${Plural}`, `use${Plural}`].map((name) => [name, `@/hooks/api/${plural}`, "named"]),
    ["usePageTitle", "@/hooks/shared/usePageTitle", "named"],
    ["usePermissions", "@/hooks/shared/usePermissions", "named"],
    ["createColumns", "@/types/createColumns", "named"],
    ...["BulkAction", "RowAction", !isClientTable && "ServerSideParams", "TableFilter"].filter(Boolean).map((name) => [name, "@/types/datatable.types", "type"]),
    [Singular, `@/types/${singular}.types`, "type"],
    ["formatDate", "@/utils/date.utils", "named"],
    ...getFieldImports(fields.slice(1), "list", "../options"),
  ])}

const columns = createColumns<${Singular}>({
${idType === "uuid" ? "" : `  id: { header: "ID", size: 44 },\n`}${block(fields.map((field, index) => getColumn(field, context, index)), 2)}
  created_at: { header: "Created", size: 110, format: (value) => formatDate(value) },
});

const filters: TableFilter[] = [
${block([...fields.map((field) => typeOf(field).filter(field)), '{ key: "created_at", label: "Created", type: "dateRange" },'], 2)}
];

const Cms${Plural}List = () => {
  usePageTitle("${pluralLabel}");

${readParentId(context)}  const navigate = useNavigate();
  const { can } = usePermissions();
  const [deletion, setDeletion] = useState<{ items: ${Singular}[]; onDeleted?: () => void }>({ items: [] });
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
${
    isClientTable
      ? `
  const { data, error, isLoading, refetch } = use${Plural}(${parentArg(context)});`
      : `  const [params, setParams] = useState<ServerSideParams>({ page: 1, pageSize: 10, search: "", sorting: [] });

  const { data, error, isFetching, refetch } = use${Plural}(${parent ? `${parentId(context)}, ` : ""}params);`
  }
  const deleteMutation = useDelete${Plural}(${parentArg(context)});

  const askToDelete = (items: ${Singular}[], onDeleted?: () => void) => {
    setDeletion({ items, onDeleted });
    setIsDeleteOpen(true);
  };

  const rowActions: RowAction<${Singular}>[] = [
    {
      label: "Edit",
      icon: <Edit className="h-3.5 w-3.5" />,
      colorPalette: "yellow",
      isHidden: () => !can("${plural}.update"),
      onClick: ({ id }) => navigate(\`${fromList(context)}update/\${id}\`),
    },
    {
      label: "Delete",
      icon: <Trash className="h-3.5 w-3.5" />,
      colorPalette: "red",
      isHidden: () => !can("${plural}.delete"),
      onClick: (${camelSingular}) => askToDelete([${camelSingular}]),
    },
  ];

  const bulkActions: BulkAction<${Singular}>[] = can("${plural}.delete")
    ? [{ label: "Delete", icon: <Trash />, colorPalette: "red", onClick: askToDelete }]
    : [];

  return (
    <UIContentCard>
      <AppDataTable<${Singular}>
${
    isClientTable
      ? `        data={data}
        loading={isLoading}`
      : `        data={data?.data.data ?? []}
        totalRows={data?.data.meta.total ?? 0}
        loading={isFetching}`
  }
        error={error}
        onRetry={() => void refetch()}
        columns={columns}
        rowKey="id"
${isClientTable ? "" : "        serverSide\n        onParamsChange={setParams}\n"}        searchable
        searchPlaceholder="Search${isClientTable ? "" : ` ${searchable.join(" or ")}`}..."
        filters={filters}
        sortable
        pagination
        defaultPageSize={10}
        pageSizeOptions={[10, 25, 50]}
        columnToggle
        exportCsv
        exportPdf
        rowActions={rowActions}
        bulkActions={bulkActions}
        highlightOnHover
        rightToolbarContent={
          can("${plural}.create") && (
            <BaseButton colorPalette="primary" leftIcon={<Plus />} onClick={() => navigate("${fromList(context)}create")}>
              Add ${singularLabel.toLowerCase()}
            </BaseButton>
          )
        }
      />

      <CrudDeleteDialog
        items={deletion.items}
        getName={(${camelSingular}) => ${camelSingular}.${fields[0].name}}
        label={["${singularLabel.toLowerCase()}", "${pluralLabel.toLowerCase()}"]}
        mutation={deleteMutation}
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onDeleted={deletion.onDeleted}
      />
    </UIContentCard>
  );
};

export default Cms${Plural}List;
`;
};

const createPage = (context) => {
  const { Singular, Plural, plural, singularLabel, parent } = context;

  return `import { useNavigate${parent ? ", useParams" : ""} } from "react-router-dom";

import UIContentCard from "@/components/shared/molecules/UIContentCard";
import { useCreate${Singular} } from "@/hooks/api/${plural}";
import { usePageTitle } from "@/hooks/shared/usePageTitle";
import ${Singular}Form from "../components/${Singular}Form";

const Cms${Plural}Create = () => {
  usePageTitle("Add ${singularLabel}");

${readParentId(context)}  const navigate = useNavigate();
  const { mutate, isPending } = useCreate${Singular}(${parentArg(context)});
  const goToList = () => navigate("${listPath(context)}");

  return (
    <UIContentCard>
      <${Singular}Form
        submitLabel="Create ${singularLabel.toLowerCase()}"
        isSubmitting={isPending}
        onSubmit={(payload, onError) => mutate(payload, { onSuccess: goToList, onError })}
        onCancel={goToList}
      />
    </UIContentCard>
  );
};

export default Cms${Plural}Create;
`;
};

const updatePage = (context) => {
  const { Singular, Plural, camelSingular, plural, singularLabel, parent } = context;

  return `import { useNavigate, useParams } from "react-router-dom";

import CrudLoader from "@/components/fragments/Crud/CrudLoader";
import UIContentCard from "@/components/shared/molecules/UIContentCard";
import { use${Singular}Detail, useUpdate${Singular} } from "@/hooks/api/${plural}";
import { usePageTitle } from "@/hooks/shared/usePageTitle";
import ${Singular}Form from "../components/${Singular}Form";

const Cms${Plural}Update = () => {
  usePageTitle("Edit ${singularLabel}");

  const { ${parent ? `id: ${parentId(context)} = "", ${camelSingular}Id: ` : ""}id = "" } = useParams();
  const navigate = useNavigate();
  const query = use${Singular}Detail(${parent ? `${parentId(context)}, ` : ""}id);
  const { mutate, isPending } = useUpdate${Singular}(${parentArg(context)});
  const goToList = () => navigate("${listPath(context)}");

  return (
    <CrudLoader query={query} label="${singularLabel}">
      {(${camelSingular}) => (
        <UIContentCard>
          <${Singular}Form
            ${camelSingular}={${camelSingular}}
            submitLabel="Save changes"
            isSubmitting={isPending}
            onSubmit={(payload, onError) => mutate({ id, payload }, { onSuccess: goToList, onError })}
            onCancel={goToList}
          />
        </UIContentCard>
      )}
    </CrudLoader>
  );
};

export default Cms${Plural}Update;
`;
};

const getDetail = (field, camelSingular) => {
  const { detail, isWide } = typeOf(field);
  const content = detail(`${camelSingular}.${field.name}`, field, camelSingular);
  const open = `<CrudDetailItem label="${field.label}"${isWide ? " isWide" : ""}>`;
  return content.startsWith("<")
    ? `${open}\n  ${content}\n</CrudDetailItem>`
    : `${open}{${content}}</CrudDetailItem>`;
};

const detailPage = (context) => {
  const { Singular, Plural, camelSingular, singular, plural, singularLabel, pluralLabel, fields, parent } = context;
  const sections = getSections(fields)
    .map(({ title, fields: items }) => ({ title, items: items.filter((field) => field !== fields[0]) }))
    .filter(({ title, items }) => !title || items.length > 0);
  const created = `<CrudDetailItem label="Created">{formatDate(${camelSingular}.created_at)}</CrudDetailItem>`;
  const details = (sections.length ? sections : [{ items: [] }])
    .map(({ title, items }, index, all) => {
      const list = block([...items.map((field) => getDetail(field, camelSingular)), index === all.length - 1 && created], 8);
      return title
        ? `      <section className="mt-6 border-t border-gray-100 pt-6 dark:border-white/10">
        <h2 className="mb-4 text-lg font-semibold">${title}</h2>
        <dl className="grid grid-cols-1 gap-6 sm:grid-cols-3">
${indent(list, 2)}
        </dl>
      </section>`
        : `      <dl className="mt-6 grid grid-cols-1 gap-6 border-t border-gray-100 pt-6 dark:border-white/10 sm:grid-cols-3">
${list}
      </dl>`;
    })
    .join("\n\n");

  return `${renderImports([
  ["useState", "react", "named"],
  ...["Edit", "Trash"].map((name) => [name, "lucide-react", "named"]),
  ...["useNavigate", "useParams"].map((name) => [name, "react-router-dom", "named"]),
  ...["CrudDeleteDialog", "CrudDetailItem", "CrudLoader"].map((name) => [name, `@/components/fragments/Crud/${name}`]),
  ["BaseButton", "@/components/shared/atoms/BaseButton"],
  ["UIContentCard", "@/components/shared/molecules/UIContentCard"],
  ...[`useDelete${Plural}`, `use${Singular}Detail`].map((name) => [name, `@/hooks/api/${plural}`, "named"]),
  ["usePageTitle", "@/hooks/shared/usePageTitle", "named"],
  ["usePermissions", "@/hooks/shared/usePermissions", "named"],
  [Singular, `@/types/${singular}.types`, "type"],
  ["formatDate", "@/utils/date.utils", "named"],
  ...getFieldImports(fields.slice(1), "detail", "../options"),
])}

const ${Singular}Detail = ({ ${camelSingular} }: { ${camelSingular}: ${Singular} }) => {
${readParentId(context)}  const navigate = useNavigate();
  const { can } = usePermissions();
  const deleteMutation = useDelete${Plural}(${parentArg(context)});
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <UIContentCard>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="min-w-0 break-words text-xl font-semibold">{${camelSingular}.${fields[0].name}}</h1>

        <div className="flex gap-2">
          {can("${plural}.update") && (
            <BaseButton
              variant="outline"
              leftIcon={<Edit />}
              onClick={() => navigate(\`${fromPage(context)}update/\${${camelSingular}.id}\`)}
            >
              Edit
            </BaseButton>
          )}
          {can("${plural}.delete") && (
            <BaseButton colorPalette="red" leftIcon={<Trash />} onClick={() => setIsDeleteOpen(true)}>
              Delete
            </BaseButton>
          )}
        </div>
      </div>

${details}

      <CrudDeleteDialog
        items={[${camelSingular}]}
        getName={(item) => item.${fields[0].name}}
        label={["${singularLabel.toLowerCase()}", "${pluralLabel.toLowerCase()}"]}
        mutation={deleteMutation}
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onDeleted={() => navigate("${listPath(context)}", { replace: true })}
      />
    </UIContentCard>
  );
};

const Cms${Plural}Detail = () => {
  usePageTitle("${singularLabel} Detail");

  const { ${parent ? `id: ${parentId(context)} = "", ${camelSingular}Id: ` : ""}id = "" } = useParams();

  return (
    <CrudLoader query={use${Singular}Detail(${parent ? `${parentId(context)}, ` : ""}id)} label="${singularLabel}">
      {(${camelSingular}) => <${Singular}Detail ${camelSingular}={${camelSingular}} />}
    </CrudLoader>
  );
};

export default Cms${Plural}Detail;
`;
};

// ─── Form ─────────────────────────────────────────────────────────────────────

const schemaFile = ({ Singular, camelSingular, fields }) => `import { z } from "zod";

export const ${camelSingular}FormSchema = z.object({
${block(fields.map((field) => `${field.name}: ${typeOf(field).rule(field)},`), 2)}
});

export type ${Singular}FormValues = z.infer<typeof ${camelSingular}FormSchema>;
`;

const GRID_CLASS = {
  1: "grid grid-cols-1",
  2: "grid grid-cols-1 gap-x-6 md:grid-cols-2",
  3: "grid grid-cols-1 gap-x-6 md:grid-cols-2 xl:grid-cols-3",
};

/** Kelas lebar field, atau `""` jika cukup satu kolom. */
const getSpanClass = (field, columns) => {
  const width = getFieldWidth(field);
  if (columns === 1 || width === "single") return "";
  return columns === 3 && width === "full" ? "md:col-span-full" : "md:col-span-2";
};

const getInput = (field, context) => {
  const { name, label, isOptional } = field;
  const { input, hasNoRules, hasOwnLabel } = typeOf(field);
  const content = input(field, { item: context.camelSingular });
  const span = getSpanClass(field, context.columns);
  if (hasOwnLabel) return span ? `<div className="${span}">\n${indent(content, 2)}\n</div>` : content;

  return `<UIFormField label="${label}"${isOptional || hasNoRules ? "" : " isRequired"} error={errors.${name}?.message}${
    span ? ` className="${span}"` : ""
  }>
${indent(content, 2)}
</UIFormField>`;
};

/** Field per bagian, berurutan. Tanpa bagian: satu kelompok tanpa judul. */
const getSections = (fields) => {
  const titles = [...new Set(fields.map(({ section }) => section))];
  return titles.map((title) => ({ title, fields: fields.filter(({ section }) => section === title) }));
};

/** Isi form: satu grid, beberapa bagian berjudul, atau bagian di dalam tab. */
const getFormBody = (context) => {
  const { fields, columns, isTabbed } = context;
  const sections = getSections(fields);
  const grid = GRID_CLASS[columns];
  const render = (items) => items.map((field) => getInput(field, context)).join("\n\n");

  if (!sections[0].title) return `<div className="${grid}">\n${indent(render(fields), 2)}\n</div>`;
  if (!isTabbed) {
    return `<div className="space-y-6">
${sections
  .map(({ title, fields: items }) => `  <CrudFormSection title="${title}" className="${grid}">\n${indent(render(items), 4)}\n  </CrudFormSection>`)
  .join("\n\n")}
</div>`;
  }
  return `<CrudFormTabs
  errors={errors}
  submitCount={submitCount}
  isSubmitting={isSubmitting}
  tabs={[
${sections
  .map(
    ({ title, fields: items }) => `    {
      label: "${title}",
      fields: [${items.map(({ name }) => `"${name}"`).join(", ")}],
      content: (
        <div className="${grid}">
${indent(render(items), 10)}
        </div>
      ),
    },`
  )
  .join("\n")}
  ]}
/>`;
};

const formFile = (context) => {
  const { Singular, camelSingular, singular, fields, isTabbed } = context;
  const inputs = getFormBody(context);
  const sectionComponent = fields[0].section && (isTabbed ? "CrudFormTabs" : "CrudFormSection");
  const hasUpload = fields.some((field) => typeOf(field).isUpload);
  const toFormValue = (field) => typeOf(field).toForm(`${camelSingular}.${field.name}`, field);
  const toPayloadValue = (field) => typeOf(field).toPayload(`values.${field.name}`, field);

  return `${renderImports([
    ["useMemo", "react", "named"],
    ["zodResolver", "@hookform/resolvers/zod", "named"],
    ["useForm", "react-hook-form", "named"],
    ["BaseTextInput", "@/components/shared/atoms/BaseTextInput", "named"],
    ["UIFormActions", "@/components/shared/molecules/UIFormActions"],
    ["UIFormField", "@/components/shared/molecules/UIFormField"],
    ["AppFormWrapper", "@/components/shared/organisms/AppFormWrapper", "named"],
    ["AppUnsavedChangesGuard", "@/components/shared/organisms/AppUnsavedChangesGuard"],
    ...[`Create${Singular}Payload`, Singular].map((name) => [name, `@/types/${singular}.types`, "type"]),
    ["setServerErrors", "@/utils/form.utils", "named"],
    ...(sectionComponent ? [[sectionComponent, `@/components/fragments/Crud/${sectionComponent}`]] : []),
    ...getFieldImports(fields, "form", "../../options"),
  ])}
import { ${camelSingular}FormSchema, type ${Singular}FormValues } from "./formSchema";

interface ${Singular}FormProps {
  /** Data yang diedit. Kosong berarti membuat baru. */
  ${camelSingular}?: ${Singular};
  submitLabel: string;
  isSubmitting: boolean;
  /** Teruskan \`onError\` ke \`mutate\` supaya pesan validasi server tampil di field-nya. */
  onSubmit: (payload: Create${Singular}Payload, onError: (error: unknown) => void) => void;
  onCancel: () => void;
}

const EMPTY_VALUES: ${Singular}FormValues = {
${block(fields.map((field) => `${field.name}: ${typeOf(field).empty},`), 2)}
};

const toFormValues = (${camelSingular}: ${Singular}): ${Singular}FormValues => ({
${block(fields.map((field) => `${field.name}: ${toFormValue(field)},`), 2)}
});

const toPayload = (values: ${Singular}FormValues): Create${Singular}Payload => ({
${block(fields.map((field) => `${field.name}: ${toPayloadValue(field)},`), 2)}
});

const ${Singular}Form = ({ ${camelSingular}, submitLabel, isSubmitting, onSubmit, onCancel }: ${Singular}FormProps) => {
  const currentValues = useMemo(() => ${camelSingular} && toFormValues(${camelSingular}), [${camelSingular}]);

  const {
    register,${inputs.includes("control={control}") ? "\n    control," : ""}
    handleSubmit,
    setError,
    formState: { errors, isDirty${isTabbed ? ", submitCount" : ""} },
  } = useForm<${Singular}FormValues>({
    resolver: zodResolver(${camelSingular}FormSchema),
    defaultValues: currentValues ?? EMPTY_VALUES,
    // Jika server mengirim data lebih baru, form ikut diperbarui tanpa menimpa yang sedang diketik.
    values: currentValues,
    resetOptions: { keepDirtyValues: true },
  });
${hasUpload ? "  const isUploading = useIsUploading();\n" : ""}
  const submit = handleSubmit((values) =>
    onSubmit(toPayload(values), (error) => setServerErrors(error, setError))
  );

  return (
    <AppFormWrapper onSubmit={submit}>
      <AppUnsavedChangesGuard when={isDirty && !isSubmitting} />

${indent(inputs, 6)}

      <UIFormActions
        actions={[
          { label: "Cancel", variant: "ghost", colorPalette: "gray", isDisabled: isSubmitting, onClick: onCancel },
          { label: submitLabel, type: "submit", isLoading: isSubmitting,${hasUpload ? " isDisabled: isUploading," : ""} loadingText: "Saving..." },
        ]}
      />
    </AppFormWrapper>
  );
};

export default ${Singular}Form;
`;
};

// ─── Test ─────────────────────────────────────────────────────────────────────

const getFill = (field, context, value) => {
  const label = field.options[0]?.label;
  const earlier = context.fields
    .slice(0, context.fields.indexOf(field))
    // Isi tab yang tertutup tidak ikut ditemukan
    .filter(({ section }) => !context.isTabbed || section === field.section);
  const order = earlier.filter(({ type, options }) => ["radio", "segmented"].includes(type) && options[0].label === label).length;
  return typeOf(field).fill(field, { value, order });
};

const testFile = (context) => {
  const { Singular, camelSingular, singular, plural, singularLabel, pluralLabel, fields, mock, pagesPath, idType, parent, isTabbed } = context;
  const routes = parent ? parent.routes : context.routes;
  // Data contoh nomor 1 sampai 24 milik induk pertama
  const base = parent ? `/${parent.plural}/detail/${idText(parent.idType, 1)}/${plural}` : `/${plural}`;
  const list = parent ? base : `${base}/list`;
  const page = (name, number) => `${base}/${name}/${idText(idType, number)}`;
  const isSecond = `id === ${idValue(idType, 2)}`;
  const [title] = fields;
  const required = fields.filter((field) => !field.isOptional && !typeOf(field).isPrefilled);
  // Isian di tab yang tertutup tidak bisa dicari menurut perannya, jadi tab-nya dibuka dulu
  const openTab = (field, index) =>
    isTabbed && index > 0 && field.section !== required[index - 1].section
      ? `await userEvent.click(screen.getByRole("tab", { name: "${field.section}" }));\n`
      : "";
  const fill = (name) =>
    block(
      required.map(
        (field, index) =>
          openTab(field, index) + getFill(field, context, field === title ? name : `New ${field.label.toLowerCase()}`)
      ),
      2
    );
  const collect = (key) => [...new Set(fields.map((field) => typeOf(field)[key]).filter(Boolean))];
  const usesFireEvent = fill("").includes("fireEvent.");
  const testImports = getFieldImports(required, "test").concat(
    fields.some((field) => typeOf(field).isUpload) ? [["uploadService", "@/services/upload.service", "named"]] : []
  );
  const sample = (number) => `${singularLabel} ${number}`;
  const lower = singularLabel.toLowerCase();
  // Form modul anak baru muncul setelah induknya dimuat
  const waitForForm = parent ? `  await screen.findByRole("button", { name: "Create ${lower}" });\n` : "";

  return `${renderImports([
    ["QueryClientProvider", "@tanstack/react-query", "named"],
    ...[usesFireEvent && "fireEvent", "screen", "waitFor", "within"]
      .filter(Boolean)
      .map((name) => [name, "@testing-library/react", "named"]),
    ["userEvent", "@testing-library/user-event"],
    ...["createMemoryRouter", "RouterProvider"].map((name) => [name, "react-router-dom", "named"]),
    ...["beforeAll", "beforeEach", "expect", "it", "vi"].map((name) => [name, "vitest", "named"]),
    ...["Toaster", "toaster"].map((name) => [name, "@/components/ui/toaster", "named"]),
    ["queryClient", "@/lib/queryClient", "named"],
    ["startMockApi", "@/mocks", "named"],
    ["MOCK_ACCOUNTS", "@/mocks/accounts", "named"],
    [mock, `@/mocks/${plural}`, "named"],
    [routes, `@/routes/private/${parent ? parent.plural : plural}.routes`, "named"],
    parent ? ["api", "@/services/api", "named"] : [`${camelSingular}Service`, `@/services/${singular}.service`, "named"],
    ["useAuthStore", "@/stores/authStore", "named"],
    ...["renderWithProviders", "waitForRouter"].map((name) => [name, "@/test/test-utils", "named"]),
    ...testImports,
  ])}

${join([
    "// Dimuat di awal, supaya waktu unduh modulnya tidak dihitung ke batas waktu tes.",
    ...["Create", "Detail", "List", "Update"].map((page) => `import "@/${pagesPath}/${page}";`),
  ])}${collect("testMock").map((text) => `\n\n${text}`).join("")}

// Halaman, hook, service, dan interceptor yang asli; hanya servernya yang tiruan.

const open = async (path: string) => {
  const router = createMemoryRouter([{ path: "/", children: [${routes}] }], { initialEntries: [path] });
  await waitForRouter(router);

  renderWithProviders(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster />
    </QueryClientProvider>
  );
  return router;
};

const findRow = async (name: string) => (await screen.findByRole("link", { name })).closest("tr")!;
const getNames = () => ${mock}.getItems().map((${camelSingular}) => ${camelSingular}.${title.name});

beforeAll(() => {
  vi.spyOn(console, "info").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined); // queryClient mencatat error API
  startMockApi();
${collect("testSetup").map((text) => `  ${text}\n`).join("")}});

beforeEach(() => {
  ${mock}.reset();
  queryClient.clear();
  toaster.remove();
  useAuthStore.getState().setAuth("mock-token-superadmin", MOCK_ACCOUNTS[0]!);
});

it("lists and searches ${pluralLabel.toLowerCase()}", async () => {
  await open("${list}");
  await findRow("${sample(1)}");

  await userEvent.type(screen.getByPlaceholderText(/^Search/), "${sample(24)}");

  expect(await findRow("${sample(24)}")).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByRole("link", { name: "${sample(1)}" })).not.toBeInTheDocument());
});

it("creates a ${lower} and returns to the list", async () => {
  const router = await open("${base}/create");
${waitForForm}
${fill(`New ${lower}`)}
  await userEvent.click(screen.getByRole("button", { name: "Create ${lower}" }));

  expect(await screen.findByText("${singularLabel} created")).toBeInTheDocument();
  expect(router.state.location.pathname).toBe("${list}");
  expect(await findRow("New ${lower}")).toBeInTheDocument();
});

it("explains what is missing before sending anything", async () => {
  const create = vi.spyOn(${parent ? "api" : `${camelSingular}Service`}, "${parent ? "post" : "create"}");
  await open("${base}/create");
${waitForForm}
  await userEvent.click(screen.getByRole("button", { name: "Create ${lower}" }));

  expect(await screen.findByText("${title.label} is required")).toBeInTheDocument();
${required
  .slice(1)
  .map(({ label }) => `  expect(screen.getByText("${label} is required")).toBeInTheDocument();\n`)
  .join("")}  expect(create).not.toHaveBeenCalled();
  create.mockRestore();
});
${
  title.isUnique
    ? `
it("shows a server validation message on its field", async () => {
  await open("${page("update", 2)}");
  const field = await screen.findByLabelText("${title.label}*");

  await userEvent.clear(field);
  await userEvent.type(field, "${sample(1)}");
  await userEvent.click(screen.getByRole("button", { name: "Save changes" }));

  await waitFor(() => expect(field).toHaveAttribute("aria-invalid", "true"));
  expect(within(field.closest<HTMLElement>("[role=group]")!).getByText(/already been taken/)).toBeInTheDocument();
});
`
    : ""
}
it("fills in the current data and keeps what was not changed", async () => {
  const before = ${mock}.getItems().find(({ id }) => ${isSecond})!;
  const router = await open("${page("update", 2)}");
  const field = await screen.findByLabelText("${title.label}*");
  expect(field).toHaveValue("${sample(2)}");

  await userEvent.type(field, " edited");
  await userEvent.click(screen.getByRole("button", { name: "Save changes" }));

  await waitFor(() => expect(router.state.location.pathname).toBe("${list}"));
  expect(${mock}.getItems().find(({ id }) => ${isSecond})).toEqual({ ...before, ${title.name}: "${sample(2)} edited" });
});

it("asks first before deleting, and keeps the ${lower} when cancelled", async () => {
  await open("${list}");

  await userEvent.click(within(await findRow("${sample(1)}")).getByRole("button", { name: "Delete" }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Cancel" }));
  expect(getNames()).toContain("${sample(1)}");

  await userEvent.click(within(await findRow("${sample(1)}")).getByRole("button", { name: "Delete" }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Delete" }));
  expect(await screen.findByText("${singularLabel} deleted")).toBeInTheDocument();
  expect(getNames()).not.toContain("${sample(1)}");
});

it("deletes several ${pluralLabel.toLowerCase()} at once", async () => {
  await open("${list}");
  await userEvent.click(within(await findRow("${sample(1)}")).getByRole("checkbox"));
  await userEvent.click(within(await findRow("${sample(2)}")).getByRole("checkbox"));
  await userEvent.click(screen.getAllByRole("button", { name: "Delete" })[0]!);

  const dialog = within(await screen.findByRole("dialog", { name: "Delete 2 ${pluralLabel.toLowerCase()}?" }));
  await userEvent.click(dialog.getByRole("button", { name: "Delete" }));

  expect(await screen.findByText("2 ${pluralLabel.toLowerCase()} deleted")).toBeInTheDocument();
  expect(getNames()).toHaveLength(${parent ? 28 : 22});
});

it("shows the detail, and returns to the list after deleting it", async () => {
  const router = await open("${page("detail", 3)}");
  expect(await screen.findByRole("heading", { name: "${sample(3)}" })).toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "Delete" }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Delete" }));

  await waitFor(() => expect(router.state.location.pathname).toBe("${list}"));
  expect(getNames()).not.toContain("${sample(3)}");
});

it("only shows the buttons the user may use", async () => {
  useAuthStore.getState().setUser({ ...MOCK_ACCOUNTS[0]!, role: "viewer", permissions: [${parent ? `"${parent.plural}.view", ` : ""}"${plural}.view"] });
  await open("${list}");

  await findRow("${sample(1)}");
  expect(screen.queryByRole("button", { name: "Add ${lower}" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Edit" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
  expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
});

it("says so when the ${lower} does not exist", async () => {
  await open("${page("detail", 9999)}");

  expect(await screen.findByText("${singularLabel} not found")).toBeInTheDocument();
});
${
  parent
    ? `
it("only shows the ${pluralLabel.toLowerCase()} of the open ${parent.label.toLowerCase()}, next to its other tabs", async () => {
  await open("/${parent.plural}/detail/${idText(parent.idType, 2)}/${plural}");
  await findRow("${sample(25)}");

  expect(screen.queryByRole("link", { name: "${sample(1)}" })).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "${pluralLabel}" })).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("link", { name: "Overview" })).toHaveAttribute("href", "/${parent.plural}/detail/${idText(parent.idType, 2)}");
});

it("does not load anything when the ${parent.label.toLowerCase()} does not exist", async () => {
  await open("/${parent.plural}/detail/${idText(parent.idType, 9999)}/${plural}");

  expect(await screen.findByText("${parent.label} not found")).toBeInTheDocument();
  expect(screen.queryByRole("table")).not.toBeInTheDocument();
});
`
    : ""
}`;
};

/** Semua file modul: `{ [path]: isi }`. */
export const getTemplates = (context) => {
  const { Singular, plural, singular, fields, routeFile, pagesPath, parent } = context;
  const pages = `src/${pagesPath}`;

  return {
    [`src/types/${singular}.types.ts`]: typesFile(context),
    [`src/services/${singular}.service.ts`]: serviceFile(context),
    [`src/hooks/api/${plural}/index.ts`]: hooksFile(context),
    [`src/mocks/${plural}.ts`]: mockFile(context),
    [routeFile]: parent ? nestedRoutesFile(context) : routesFile(context),
    [`${pages}/index.tsx`]: parent ? nestedLayoutPage(context) : layoutPage(context),
    ...(withOptions(fields).length > 0 && { [`${pages}/options.ts`]: valuesFile(context) }),
    [`${pages}/List/index.tsx`]: listPage(context),
    [`${pages}/Create/index.tsx`]: createPage(context),
    [`${pages}/Update/index.tsx`]: updatePage(context),
    [`${pages}/Detail/index.tsx`]: detailPage(context),
    [`${pages}/components/${Singular}Form/index.tsx`]: formFile(context),
    [`${pages}/components/${Singular}Form/formSchema.ts`]: schemaFile(context),
    [`${pages}/index.test.tsx`]: testFile(context),
  };
};
