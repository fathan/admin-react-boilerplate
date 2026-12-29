// Isi file yang dibuat `npm run make:module`. Ubah di sini jika pola modulnya berubah.

const join = (lines) => lines.filter((line) => line !== false && line !== undefined).join("\n");
const indent = (text, size) =>
  text
    .split("\n")
    .map((line) => (line ? " ".repeat(size) + line : line))
    .join("\n");
const block = (items, size) => indent(join(items), size);

const TS_TYPES = {
  text: "string",
  textarea: "string",
  email: "string",
  phone: "string",
  number: "number",
  rupiah: "number",
  switch: "boolean",
  date: "string",
  datetime: "string",
};
/** Tipe yang ikut dicari lewat `search`. */
const SEARCHABLE_TYPES = ["text", "email", "phone"];

const getTsType = ({ type, options, isOptional }) => {
  const base = type === "select" ? options.map(({ value }) => `"${value}"`).join(" | ") : TS_TYPES[type];
  return isOptional ? `${base} | null` : base;
};

const has = (fields, ...types) => fields.some(({ type }) => types.includes(type));

// ─── Data ─────────────────────────────────────────────────────────────────────

const typesFile = ({ Singular, fields }) => `export interface ${Singular} {
  id: number;
${block(fields.map((field) => `${field.name}: ${getTsType(field)};`), 2)}
  created_at: string;
}

export type Create${Singular}Payload = Omit<${Singular}, "id" | "created_at">;

export type Update${Singular}Payload = Partial<Create${Singular}Payload>;
`;

const serviceFile = ({ Singular, camelSingular, singular, plural }) => `import type { Create${Singular}Payload, ${Singular}, Update${Singular}Payload } from "@/types/${singular}.types";
import { createCrudService } from "./crud.service";

export const ${camelSingular}Service = createCrudService<${Singular}, Create${Singular}Payload, Update${Singular}Payload>("/cms/${plural}");
`;

const hooksFile = ({ Singular, Plural, camelSingular, singular, plural, singularLabel, pluralLabel }) => `import { createCrudHooks } from "@/hooks/api/createCrudHooks";
import { ${camelSingular}Service } from "@/services/${singular}.service";

export const {
  keys: ${camelSingular}Keys,
  useList: use${Plural},
  useDetail: use${Singular}Detail,
  useCreate: useCreate${Singular},
  useUpdate: useUpdate${Singular},
  useRemove: useDelete${Plural},
} = createCrudHooks({
  key: "${plural}",
  label: ["${singularLabel}", "${pluralLabel.toLowerCase()}"],
  service: ${camelSingular}Service,
});
`;

const getSample = (field, index, singularLabel) => {
  switch (field.type) {
    case "email":
      return `\`${field.name.replace(/_/g, "-")}\${number}@example.com\``;
    case "phone":
      return "`+62812${34560000 + number}`";
    case "rupiah":
      return "number * 15000";
    case "datetime":
      return '`2026-${String((number % 12) + 1).padStart(2, "0")}-15T03:30:00.000Z`';
    case "number":
      return "number * 10";
    case "switch":
      return "number % 4 !== 0";
    case "date":
      return '`2026-${String((number % 12) + 1).padStart(2, "0")}-15`';
    case "select":
      return `${field.name.toUpperCase()}_VALUES[number % ${field.options.length}]!`;
    default:
      return `\`${index === 0 ? singularLabel : `${field.label} ${singularLabel.toLowerCase()}`} \${number}\``;
  }
};

const mockFile = ({ Singular, singular, plural, singularLabel, fields, mock }) => {
  const selects = fields.filter(({ type }) => type === "select");
  const searchable = fields.filter(({ type }) => SEARCHABLE_TYPES.includes(type));
  const unique = fields.filter(({ isUnique }) => isUnique);
  const quote = (items) => items.map(({ name }) => `"${name}"`).join(", ");

  return `import type { ${Singular} } from "@/types/${singular}.types";
import { createMockCrud } from "./createMockCrud";

${selects
  .map(
    ({ name, options }) =>
      `const ${name.toUpperCase()}_VALUES: NonNullable<${Singular}["${name}"]>[] = [${options.map(({ value }) => `"${value}"`).join(", ")}];\n`
  )
  .join("")}${selects.length ? "\n" : ""}/** Data karangan untuk development. */
const create${Singular}Samples = (): ${Singular}[] =>
  Array.from({ length: 24 }, (_, index) => {
    const number = index + 1;

    return {
      id: number,
${block(fields.map((field, index) => `${field.name}: ${getSample(field, index, singularLabel)},`), 6)}
      created_at: \`2026-\${String((index % 12) + 1).padStart(2, "0")}-10T03:00:00.000Z\`,
    };
  });

export const ${mock} = createMockCrud<${Singular}>({
  path: "/cms/${plural}",
  label: "${singularLabel}",
  createItems: create${Singular}Samples,
  searchIn: [${quote(searchable)}],
${unique.length ? `  unique: [${quote(unique)}],\n` : ""}});
`;
};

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

const layoutPage = ({ Plural }) => `import { Outlet } from "react-router-dom";

const Cms${Plural} = () => <Outlet />;

export default Cms${Plural};
`;

const getSelectOptions = (options) =>
  `[\n${options.map(({ value, label }) => `  { label: "${label}", value: "${value}" },`).join("\n")}\n]`;

const optionsName = ({ name }) => `${name.toUpperCase()}_OPTIONS`;

const valuesFile = ({ Singular, singular, fields }) => {
  const selects = fields.filter(({ type }) => type === "select");
  return `import type { ${Singular} } from "@/types/${singular}.types";

${selects
  .map(
    (field) =>
      `export const ${optionsName(field)}: { label: string; value: NonNullable<${Singular}["${field.name}"]> }[] = ${getSelectOptions(field.options)};\n`
  )
  .join("\n")}
/** Label untuk sebuah pilihan, atau \`null\` jika kosong. */
export const getOptionLabel = (options: { label: string; value: string }[], value: string | null) =>
  options.find((option) => option.value === value)?.label ?? value;
`;
};

const switchBadge = (value) =>
  `<BaseBadge colorPalette={${value} ? "green" : "gray"}>{${value} ? "Yes" : "No"}</BaseBadge>`;

const getColumn = (field, { camelSingular, plural }, index) => {
  const { name, label, type } = field;
  if (index === 0) {
    return `${name}: {
  header: "${label}",
  cell: ({ row: { original: ${camelSingular} } }) => (
    <Link to={\`/${plural}/detail/\${${camelSingular}.id}\`} className="font-medium hover:text-digital-blue-500 hover:underline">
      {${camelSingular}.${name}}
    </Link>
  ),
},`;
  }
  if (type === "textarea") return undefined;
  if (type === "switch") {
    return `${name}: {
  header: "${label}",
  size: 100,
  cell: ({ row: { original: ${camelSingular} } }) => (
    ${switchBadge(`${camelSingular}.${name}`)}
  ),
},`;
  }
  if (type === "select") {
    return `${name}: { header: "${label}", format: (value) => getOptionLabel(${optionsName(field)}, value) ?? "-" },`;
  }
  if (type === "date") return `${name}: { header: "${label}", format: (value) => formatDate(value) },`;
  if (type === "datetime") return `${name}: { header: "${label}", format: (value) => formatDateTime(value) },`;
  if (type === "number") return `${name}: { header: "${label}", format: (value) => formatNumber(value) },`;
  if (type === "rupiah") return `${name}: { header: "${label}", format: (value) => formatRupiah(value) || "-" },`;
  return `${name}: { header: "${label}"${field.isOptional ? ', format: (value) => value ?? "-"' : ""} },`;
};

const getFilter = (field) => {
  const { name, label, type } = field;
  if (type === "select") return `{ key: "${name}", label: "${label}", type: "select", options: ${optionsName(field)} },`;
  if (["date", "datetime"].includes(type)) return `{ key: "${name}", label: "${label}", type: "dateRange" },`;
  if (type === "switch") {
    return `{
  key: "${name}",
  label: "${label}",
  type: "select",
  options: [
    { label: "Yes", value: "1" },
    { label: "No", value: "0" },
  ],
},`;
  }
  return undefined;
};

const optionsImport = (fields, isWithLabel = true) => {
  const names = fields.filter(({ type }) => type === "select").map(optionsName);
  if (isWithLabel) names.push("getOptionLabel");
  return names.join(", ");
};

const listPage = (context) => {
  const { Singular, Plural, camelSingular, singular, plural, singularLabel, pluralLabel, fields } = context;
  const searchable = fields.filter(({ type }) => SEARCHABLE_TYPES.includes(type)).map(({ label }) => label.toLowerCase());

  return `${join([
    'import { useState } from "react";',
    'import { Edit, Plus, Trash } from "lucide-react";',
    'import { Link, useNavigate } from "react-router-dom";',
    "",
    'import CrudDeleteDialog from "@/components/fragments/Crud/CrudDeleteDialog";',
    has(fields, "switch") && 'import BaseBadge from "@/components/shared/atoms/BaseBadge";',
    'import BaseButton from "@/components/shared/atoms/BaseButton";',
    has(fields, "number") && 'import { formatNumber } from "@/components/shared/atoms/BaseNumberFormat/utils";',
    has(fields, "rupiah") && 'import { formatRupiah } from "@/components/shared/atoms/BaseRupiahInput";',
    'import UIContentCard from "@/components/shared/molecules/UIContentCard";',
    'import AppDataTable from "@/components/shared/organisms/AppDataTable";',
    `import { useDelete${Plural}, use${Plural} } from "@/hooks/api/${plural}";`,
    'import { usePageTitle } from "@/hooks/shared/usePageTitle";',
    'import { usePermissions } from "@/hooks/shared/usePermissions";',
    'import { createColumns } from "@/types/createColumns";',
    'import type { BulkAction, RowAction, ServerSideParams, TableFilter } from "@/types/datatable.types";',
    `import type { ${Singular} } from "@/types/${singular}.types";`,
    `import { formatDate${has(fields, "datetime") ? ", formatDateTime" : ""} } from "@/utils/date.utils";`,
    has(fields, "select") && `import { ${optionsImport(fields)} } from "../options";`,
  ])}

const columns = createColumns<${Singular}>({
  id: { header: "ID", size: 44 },
${block(fields.map((field, index) => getColumn(field, context, index)), 2)}
  created_at: { header: "Created", size: 110, format: (value) => formatDate(value) },
});

const filters: TableFilter[] = [
${block([...fields.map(getFilter), '{ key: "created_at", label: "Created", type: "dateRange" },'], 2)}
];

const Cms${Plural}List = () => {
  usePageTitle("${pluralLabel}");

  const navigate = useNavigate();
  const { can } = usePermissions();
  const [deletion, setDeletion] = useState<{ items: ${Singular}[]; onDeleted?: () => void }>({ items: [] });
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [params, setParams] = useState<ServerSideParams>({ page: 1, pageSize: 10, search: "", sorting: [] });

  const { data, error, isFetching, refetch } = use${Plural}(params);
  const deleteMutation = useDelete${Plural}();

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
      onClick: ({ id }) => navigate(\`/${plural}/update/\${id}\`),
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
        data={data?.data.data ?? []}
        totalRows={data?.data.meta.total ?? 0}
        loading={isFetching}
        error={error}
        onRetry={() => void refetch()}
        columns={columns}
        rowKey="id"
        serverSide
        onParamsChange={setParams}
        searchable
        searchPlaceholder="Search ${searchable.join(" or ")}..."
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
            <BaseButton colorPalette="primary" leftIcon={<Plus />} onClick={() => navigate("/${plural}/create")}>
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

const createPage = ({ Singular, Plural, plural, singularLabel }) => `import { useNavigate } from "react-router-dom";

import UIContentCard from "@/components/shared/molecules/UIContentCard";
import { useCreate${Singular} } from "@/hooks/api/${plural}";
import { usePageTitle } from "@/hooks/shared/usePageTitle";
import ${Singular}Form from "../components/${Singular}Form";

const Cms${Plural}Create = () => {
  usePageTitle("Add ${singularLabel}");

  const navigate = useNavigate();
  const { mutate, isPending } = useCreate${Singular}();
  const goToList = () => navigate("/${plural}/list");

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

const updatePage = ({ Singular, Plural, camelSingular, plural, singularLabel }) => `import { useNavigate, useParams } from "react-router-dom";

import CrudLoader from "@/components/fragments/Crud/CrudLoader";
import UIContentCard from "@/components/shared/molecules/UIContentCard";
import { use${Singular}Detail, useUpdate${Singular} } from "@/hooks/api/${plural}";
import { usePageTitle } from "@/hooks/shared/usePageTitle";
import ${Singular}Form from "../components/${Singular}Form";

const Cms${Plural}Update = () => {
  usePageTitle("Edit ${singularLabel}");

  const { id = "" } = useParams();
  const navigate = useNavigate();
  const query = use${Singular}Detail(id);
  const { mutate, isPending } = useUpdate${Singular}();
  const goToList = () => navigate("/${plural}/list");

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

const getDetail = (field, camelSingular) => {
  const { name, label, type } = field;
  const value = `${camelSingular}.${name}`;
  if (type === "switch") {
    return `<CrudDetailItem label="${label}">
  ${switchBadge(value)}
</CrudDetailItem>`;
  }
  const content = {
    date: `formatDate(${value})`,
    datetime: `formatDateTime(${value})`,
    number: `formatNumber(${value})`,
    rupiah: `formatRupiah(${value}) || "-"`,
    select: `getOptionLabel(${optionsName(field)}, ${value})`,
  }[type];
  const wide = type === "textarea" ? " isWide" : "";
  return `<CrudDetailItem label="${label}"${wide}>{${content ?? value}}</CrudDetailItem>`;
};

const detailPage = ({ Singular, Plural, camelSingular, singular, plural, singularLabel, pluralLabel, fields }) => `${join([
  'import { useState } from "react";',
  'import { Edit, Trash } from "lucide-react";',
  'import { useNavigate, useParams } from "react-router-dom";',
  "",
  'import CrudDeleteDialog from "@/components/fragments/Crud/CrudDeleteDialog";',
  'import CrudDetailItem from "@/components/fragments/Crud/CrudDetailItem";',
  'import CrudLoader from "@/components/fragments/Crud/CrudLoader";',
  has(fields, "switch") && 'import BaseBadge from "@/components/shared/atoms/BaseBadge";',
  'import BaseButton from "@/components/shared/atoms/BaseButton";',
  has(fields, "number") && 'import { formatNumber } from "@/components/shared/atoms/BaseNumberFormat/utils";',
  has(fields, "rupiah") && 'import { formatRupiah } from "@/components/shared/atoms/BaseRupiahInput";',
  'import UIContentCard from "@/components/shared/molecules/UIContentCard";',
  `import { useDelete${Plural}, use${Singular}Detail } from "@/hooks/api/${plural}";`,
  'import { usePageTitle } from "@/hooks/shared/usePageTitle";',
  'import { usePermissions } from "@/hooks/shared/usePermissions";',
  `import type { ${Singular} } from "@/types/${singular}.types";`,
  `import { formatDate${has(fields, "datetime") ? ", formatDateTime" : ""} } from "@/utils/date.utils";`,
  has(fields, "select") && `import { ${optionsImport(fields)} } from "../options";`,
])}

const ${Singular}Detail = ({ ${camelSingular} }: { ${camelSingular}: ${Singular} }) => {
  const navigate = useNavigate();
  const { can } = usePermissions();
  const deleteMutation = useDelete${Plural}();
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
              onClick={() => navigate(\`/${plural}/update/\${${camelSingular}.id}\`)}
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

      <dl className="mt-6 grid grid-cols-1 gap-6 border-t border-gray-100 pt-6 dark:border-white/10 sm:grid-cols-3">
${block([...fields.slice(1).map((field) => getDetail(field, camelSingular)), `<CrudDetailItem label="Created">{formatDate(${camelSingular}.created_at)}</CrudDetailItem>`], 8)}
      </dl>

      <CrudDeleteDialog
        items={[${camelSingular}]}
        getName={(item) => item.${fields[0].name}}
        label={["${singularLabel.toLowerCase()}", "${pluralLabel.toLowerCase()}"]}
        mutation={deleteMutation}
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onDeleted={() => navigate("/${plural}/list", { replace: true })}
      />
    </UIContentCard>
  );
};

const Cms${Plural}Detail = () => {
  usePageTitle("${singularLabel} Detail");

  const { id = "" } = useParams();

  return (
    <CrudLoader query={use${Singular}Detail(id)} label="${singularLabel}">
      {(${camelSingular}) => <${Singular}Detail ${camelSingular}={${camelSingular}} />}
    </CrudLoader>
  );
};

export default Cms${Plural}Detail;
`;

// ─── Form ─────────────────────────────────────────────────────────────────────

const getRule = ({ type, label, isOptional, options }) => {
  const required = `"${label} is required"`;
  switch (type) {
    case "switch":
      return "z.boolean()";
    case "email":
      return isOptional
        ? `z\n  .string()\n  .trim()\n  .max(255, "${label} is too long")\n  .refine((value) => value === "" || z.email().safeParse(value).success, "${label} is not valid")`
        : `z.string().trim().min(1, ${required}).max(255, "${label} is too long").email("${label} is not valid")`;
    // Nilai BasePhoneInput selalu berawalan +62
    case "phone":
      return isOptional
        ? `z.string().regex(/^(\\+628\\d{8,11})?$/, "${label} is not valid")`
        : `z.string().min(1, ${required}).regex(/^\\+628\\d{8,11}$/, "${label} is not valid")`;
    case "number":
    case "rupiah":
      return `z.number("${label} must be a number").nullable()${isOptional ? "" : `.refine((value): boolean => value !== null, ${required})`}`;
    case "select": {
      const values = options.map(({ value }) => `"${value}"`).join(", ");
      const base = `z.object({ label: z.string(), value: z.enum([${values}]) }).nullable()`;
      return isOptional ? base : `z\n  .object({ label: z.string(), value: z.enum([${values}]) })\n  .nullable()\n  .refine((option): boolean => option !== null, ${required})`;
    }
    case "date":
    case "datetime":
      return isOptional ? "z.string()" : `z.string().min(1, ${required})`;
    case "textarea":
      return isOptional ? "z.string().trim()" : `z.string().trim().min(1, ${required})`;
    default:
      return `z.string().trim()${isOptional ? "" : `.min(1, ${required})`}.max(255, "${label} is too long")`;
  }
};

const schemaFile = ({ Singular, camelSingular, fields }) => `import { z } from "zod";

export const ${camelSingular}FormSchema = z.object({
${block(fields.map((field) => `${field.name}: ${getRule(field)},`), 2)}
});

export type ${Singular}FormValues = z.infer<typeof ${camelSingular}FormSchema>;
`;

const EMPTY = { number: "null", rupiah: "null", select: "null", switch: "true" };

const toFormValue = (field, item) => {
  const value = `${item}.${field.name}`;
  if (field.type === "select") return `${optionsName(field)}.find(({ value }) => value === ${value}) ?? null`;
  if (field.type === "datetime") return `toDateTimeInput(${value})`;
  if (["number", "rupiah", "switch"].includes(field.type) || !field.isOptional) return value;
  return `${value} ?? ""`;
};

const toPayloadValue = ({ name, type, isOptional }) => {
  const value = `values.${name}`;
  if (type === "select") return isOptional ? `${value}?.value ?? null` : `${value}!.value`;
  if (["number", "rupiah"].includes(type)) return isOptional ? value : `${value}!`;
  if (type === "datetime") return isOptional ? `${value} ? fromDateTimeInput(${value}) : null` : `fromDateTimeInput(${value})`;
  if (type === "switch" || !isOptional) return value;
  return `${value} || null`;
};

const getInput = (field) => {
  const { name, label, type, isOptional } = field;
  const controlled = (component) => `<Controller
    name="${name}"
    control={control}
    render={({ field }) => <${component} inputRef={field.ref} value={field.value} onChange={field.onChange} />}
  />`;
  const input = {
    email: `<BaseTextInput name="${name}" type="email" autoComplete="off" registration={register("${name}")} />`,
    phone: controlled("BasePhoneInput"),
    rupiah: controlled("BaseRupiahInput"),
    datetime: `<BaseDateInput name="${name}" type="datetime-local" registration={register("${name}")} />`,
    text: `<BaseTextInput name="${name}" autoComplete="off" registration={register("${name}")} />`,
    textarea: `<BaseTextArea name="${name}" rows={4} registration={register("${name}")} />`,
    number: `<BaseNumberInput name="${name}" step="any" registration={register("${name}", { setValueAs: toNumber })} />`,
    date: `<BaseDateInput name="${name}" registration={register("${name}")} />`,
    switch: `<BaseSwitchInput name="${name}" control={control} label="Yes" />`,
    select: `<BaseSelectInput name="${name}" control={control} options={${optionsName(field)}} placeholder="Select ${label.toLowerCase()}" />`,
  }[type];
  const required = isOptional || type === "switch" ? "" : " isRequired";
  const wide = type === "textarea" ? ' className="md:col-span-2"' : "";

  return `<UIFormField label="${label}"${required} error={errors.${name}?.message}${wide}>
  ${input}
</UIFormField>`;
};

const formFile = ({ Singular, camelSingular, singular, fields }) => {
  const hasController = has(fields, "phone", "rupiah");
  const hasControl = hasController || has(fields, "switch", "select");
  const dateHelpers = has(fields, "datetime") && 'import { fromDateTimeInput, toDateTimeInput } from "@/utils/date.utils";';

  return `${join([
    'import { useMemo } from "react";',
    'import { zodResolver } from "@hookform/resolvers/zod";',
    `import { ${hasController ? "Controller, " : ""}useForm } from "react-hook-form";`,
    "",
    has(fields, "date", "datetime") && 'import { BaseDateInput } from "@/components/shared/atoms/BaseDateInput";',
    has(fields, "number") && 'import { BaseNumberInput } from "@/components/shared/atoms/BaseNumberInput";',
    has(fields, "phone") && 'import BasePhoneInput from "@/components/shared/atoms/BasePhoneInput";',
    has(fields, "rupiah") && 'import BaseRupiahInput from "@/components/shared/atoms/BaseRupiahInput";',
    has(fields, "select") && 'import { BaseSelectInput } from "@/components/shared/atoms/BaseSelectInput";',
    has(fields, "switch") && 'import { BaseSwitchInput } from "@/components/shared/atoms/BaseSwitchInput";',
    has(fields, "textarea") && 'import { BaseTextArea } from "@/components/shared/atoms/BaseTextarea";',
    'import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";',
    'import UIFormActions from "@/components/shared/molecules/UIFormActions";',
    'import UIFormField from "@/components/shared/molecules/UIFormField";',
    'import { AppFormWrapper } from "@/components/shared/organisms/AppFormWrapper";',
    'import AppUnsavedChangesGuard from "@/components/shared/organisms/AppUnsavedChangesGuard";',
    `import type { Create${Singular}Payload, ${Singular} } from "@/types/${singular}.types";`,
    dateHelpers,
    `import { setServerErrors${has(fields, "number") ? ", toNumber" : ""} } from "@/utils/form.utils";`,
    has(fields, "select") && `import { ${optionsImport(fields, false)} } from "../../options";`,
    `import { ${camelSingular}FormSchema, type ${Singular}FormValues } from "./formSchema";`,
  ])}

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
${block(fields.map(({ name, type }) => `${name}: ${EMPTY[type] ?? '""'},`), 2)}
};

const toFormValues = (${camelSingular}: ${Singular}): ${Singular}FormValues => ({
${block(fields.map((field) => `${field.name}: ${toFormValue(field, camelSingular)},`), 2)}
});

const toPayload = (values: ${Singular}FormValues): Create${Singular}Payload => ({
${block(fields.map((field) => `${field.name}: ${toPayloadValue(field)},`), 2)}
});

const ${Singular}Form = ({ ${camelSingular}, submitLabel, isSubmitting, onSubmit, onCancel }: ${Singular}FormProps) => {
  const currentValues = useMemo(() => ${camelSingular} && toFormValues(${camelSingular}), [${camelSingular}]);

  const {
    register,${hasControl ? "\n    control," : ""}
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<${Singular}FormValues>({
    resolver: zodResolver(${camelSingular}FormSchema),
    defaultValues: currentValues ?? EMPTY_VALUES,
    // Jika server mengirim data lebih baru, form ikut diperbarui tanpa menimpa yang sedang diketik.
    values: currentValues,
    resetOptions: { keepDirtyValues: true },
  });

  const submit = handleSubmit((values) =>
    onSubmit(toPayload(values), (error) => setServerErrors(error, setError))
  );

  return (
    <AppFormWrapper onSubmit={submit}>
      <AppUnsavedChangesGuard when={isDirty && !isSubmitting} />

      <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
${indent(fields.map(getInput).join("\n\n"), 8)}
      </div>

      <UIFormActions
        actions={[
          { label: "Cancel", variant: "ghost", colorPalette: "gray", isDisabled: isSubmitting, onClick: onCancel },
          { label: submitLabel, type: "submit", isLoading: isSubmitting, loadingText: "Saving..." },
        ]}
      />
    </AppFormWrapper>
  );
};

export default ${Singular}Form;
`;
};

// ─── Test ─────────────────────────────────────────────────────────────────────

const fillField = ({ label, type, options }, value) => {
  const input = `screen.getByLabelText("${label}*")`;
  if (type === "email") return `await userEvent.type(${input}, "new@example.com");`;
  if (type === "phone") return `await userEvent.type(${input}, "081234567890");`;
  if (type === "rupiah") return `await userEvent.type(${input}, "150000");`;
  if (type === "datetime") return `fireEvent.change(${input}, { target: { value: "2026-05-20T09:30" } });`;
  if (type === "number") return `await userEvent.type(${input}, "25");`;
  if (type === "date") return `fireEvent.change(${input}, { target: { value: "2026-05-20" } });`;
  if (type === "select") {
    return `await userEvent.click(screen.getByRole("combobox", { name: /^${label}/ }));
await userEvent.click(await screen.findByRole("option", { name: "${options[0].label}" }));`;
  }
  return `await userEvent.type(${input}, "${value}");`;
};

const testFile = (context) => {
  const { Singular, camelSingular, singular, plural, singularLabel, pluralLabel, fields, routes, mock, pagesPath } = context;
  const [title, ...others] = fields;
  const required = fields.filter(({ type, isOptional }) => !isOptional && type !== "switch");
  const fill = (name) =>
    block(required.map((field) => fillField(field, field === title ? name : `New ${field.label.toLowerCase()}`)), 2);
  const sample = (number) => `${singularLabel} ${number}`;
  const lower = singularLabel.toLowerCase();

  return `${join([
    'import { QueryClientProvider } from "@tanstack/react-query";',
    `import { ${others.some((field) => required.includes(field) && ["date", "datetime"].includes(field.type)) ? "fireEvent, " : ""}screen, waitFor, within } from "@testing-library/react";`,
    'import userEvent from "@testing-library/user-event";',
    'import { createMemoryRouter, RouterProvider } from "react-router-dom";',
    'import { beforeAll, beforeEach, expect, it, vi } from "vitest";',
    "",
    'import { Toaster, toaster } from "@/components/ui/toaster";',
    'import { queryClient } from "@/lib/queryClient";',
    'import { startMockApi } from "@/mocks";',
    'import { MOCK_ACCOUNTS } from "@/mocks/accounts";',
    `import { ${mock} } from "@/mocks/${plural}";`,
    `import { ${routes} } from "@/routes/private/${plural}.routes";`,
    `import { ${camelSingular}Service } from "@/services/${singular}.service";`,
    'import { useAuthStore } from "@/stores/authStore";',
    'import { renderWithProviders, waitForRouter } from "@/test/test-utils";',
    "",
    "// Dimuat di awal, supaya waktu unduh modulnya tidak dihitung ke batas waktu tes.",
    ...["Create", "Detail", "List", "Update"].map((page) => `import "@/${pagesPath}/${page}";`),
  ])}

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
});

beforeEach(() => {
  ${mock}.reset();
  queryClient.clear();
  toaster.remove();
  useAuthStore.getState().setAuth("mock-token-superadmin", MOCK_ACCOUNTS[0]!);
});

it("lists and searches ${pluralLabel.toLowerCase()}", async () => {
  await open("/${plural}/list");
  await findRow("${sample(1)}");

  await userEvent.type(screen.getByPlaceholderText(/^Search/), "${sample(24)}");

  expect(await findRow("${sample(24)}")).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByRole("link", { name: "${sample(1)}" })).not.toBeInTheDocument());
});

it("creates a ${lower} and returns to the list", async () => {
  const router = await open("/${plural}/create");

${fill(`New ${lower}`)}
  await userEvent.click(screen.getByRole("button", { name: "Create ${lower}" }));

  expect(await screen.findByText("${singularLabel} created")).toBeInTheDocument();
  expect(router.state.location.pathname).toBe("/${plural}/list");
  expect(await findRow("New ${lower}")).toBeInTheDocument();
});

it("explains what is missing before sending anything", async () => {
  const create = vi.spyOn(${camelSingular}Service, "create");
  await open("/${plural}/create");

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
  await open("/${plural}/update/2");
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
  const before = ${mock}.getItems().find(({ id }) => id === 2)!;
  const router = await open("/${plural}/update/2");
  const field = await screen.findByLabelText("${title.label}*");
  expect(field).toHaveValue("${sample(2)}");

  await userEvent.type(field, " edited");
  await userEvent.click(screen.getByRole("button", { name: "Save changes" }));

  await waitFor(() => expect(router.state.location.pathname).toBe("/${plural}/list"));
  expect(${mock}.getItems().find(({ id }) => id === 2)).toEqual({ ...before, ${title.name}: "${sample(2)} edited" });
});

it("asks first before deleting, and keeps the ${lower} when cancelled", async () => {
  await open("/${plural}/list");

  await userEvent.click(within(await findRow("${sample(1)}")).getByRole("button", { name: "Delete" }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Cancel" }));
  expect(getNames()).toContain("${sample(1)}");

  await userEvent.click(within(await findRow("${sample(1)}")).getByRole("button", { name: "Delete" }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Delete" }));
  expect(await screen.findByText("${singularLabel} deleted")).toBeInTheDocument();
  expect(getNames()).not.toContain("${sample(1)}");
});

it("deletes several ${pluralLabel.toLowerCase()} at once", async () => {
  await open("/${plural}/list");
  await userEvent.click(within(await findRow("${sample(1)}")).getByRole("checkbox"));
  await userEvent.click(within(await findRow("${sample(2)}")).getByRole("checkbox"));
  await userEvent.click(screen.getAllByRole("button", { name: "Delete" })[0]!);

  const dialog = within(await screen.findByRole("dialog", { name: "Delete 2 ${pluralLabel.toLowerCase()}?" }));
  await userEvent.click(dialog.getByRole("button", { name: "Delete" }));

  expect(await screen.findByText("2 ${pluralLabel.toLowerCase()} deleted")).toBeInTheDocument();
  expect(getNames()).toHaveLength(22);
});

it("shows the detail, and returns to the list after deleting it", async () => {
  const router = await open("/${plural}/detail/3");
  expect(await screen.findByRole("heading", { name: "${sample(3)}" })).toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "Delete" }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Delete" }));

  await waitFor(() => expect(router.state.location.pathname).toBe("/${plural}/list"));
  expect(getNames()).not.toContain("${sample(3)}");
});

it("only shows the buttons the user may use", async () => {
  useAuthStore.getState().setUser({ ...MOCK_ACCOUNTS[0]!, role: "viewer", permissions: ["${plural}.view"] });
  await open("/${plural}/list");

  await findRow("${sample(1)}");
  expect(screen.queryByRole("button", { name: "Add ${lower}" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Edit" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
  expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
});

it("says so when the ${lower} does not exist", async () => {
  await open("/${plural}/detail/9999");

  expect(await screen.findByText("${singularLabel} not found")).toBeInTheDocument();
});
`;
};

/** Semua file modul: `{ [path]: isi }`. */
export const getTemplates = (context) => {
  const { Singular, plural, singular, fields, routeFile, pagesPath } = context;
  const pages = `src/${pagesPath}`;

  return {
    [`src/types/${singular}.types.ts`]: typesFile(context),
    [`src/services/${singular}.service.ts`]: serviceFile(context),
    [`src/hooks/api/${plural}/index.ts`]: hooksFile(context),
    [`src/mocks/${plural}.ts`]: mockFile(context),
    [routeFile]: routesFile(context),
    [`${pages}/index.tsx`]: layoutPage(context),
    ...(has(fields, "select") && { [`${pages}/options.ts`]: valuesFile(context) }),
    [`${pages}/List/index.tsx`]: listPage(context),
    [`${pages}/Create/index.tsx`]: createPage(context),
    [`${pages}/Update/index.tsx`]: updatePage(context),
    [`${pages}/Detail/index.tsx`]: detailPage(context),
    [`${pages}/components/${Singular}Form/index.tsx`]: formFile(context),
    [`${pages}/components/${Singular}Form/formSchema.ts`]: schemaFile(context),
    [`${pages}/index.test.tsx`]: testFile(context),
  };
};
