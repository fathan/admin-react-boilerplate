// Semua tipe field `npm run make:module`. Menambah tipe cukup di file ini, lalu contohnya di halaman Module Generator.

const ATOMS = "@/components/shared/atoms";
const CRUD = "@/components/fragments/Crud";
const DATE_UTILS = "@/utils/date.utils";

const capitalizeFirst = (text) => text.charAt(0).toUpperCase() + text.slice(1);
const required = ({ label }) => `"${label} is required"`;
const optionsName = ({ name }) => `${name.toUpperCase()}_OPTIONS`;
const valuesName = ({ name }) => `${name.toUpperCase()}_VALUES`;
const enumOf = ({ options }) => `z.enum([${options.map(({ value }) => `"${value}"`).join(", ")}])`;
const unionOf = ({ options }) => options.map(({ value }) => `"${value}"`).join(" | ");
const camelOf = (text) => text.replace(/-(\w)/g, (_, letter) => letter.toUpperCase());
/** `category_id` menjadi `category`. */
export const getRelationName = ({ name }) => name.replace(/_id$/, "");

// ─── Id ───────────────────────────────────────────────────────────────────────

export const tsId = (idType) => (idType === "uuid" ? "string" : "number");
/** Id data tiruan nomor sekian, sebagai kode. */
export const sampleId = (idType, number) =>
  idType === "uuid" ? `toSampleUuid(${number})` : number;
export const uuidImport = (idType) => (idType === "uuid" ? [["toSampleUuid", "./helpers", "named"]] : []);

// ─── Potongan yang dipakai beberapa tipe ──────────────────────────────────────

const formatted = (format) => (field) => `${field.name}: { header: "${field.label}", format: (value) => ${format(field)} },`;
const cell = (render, size) => (field, item) => `${field.name}: {
  header: "${field.label}",${size ? `\n  size: ${size},` : ""}
  cell: ({ row: { original: ${item} } }) => (
    ${render(`${item}.${field.name}`)}
  ),
},`;
const hidden = () => undefined;

const dateFilter = ({ name, label }) => `{ key: "${name}", label: "${label}", type: "dateRange" },`;
const optionFilter = (field) =>
  `{ key: "${field.name}", label: "${field.label}", type: "select", options: ${optionsName(field)} },`;
const switchFilter = ({ name, label }) => `{
  key: "${name}",
  label: "${label}",
  type: "select",
  options: [
    { label: "Yes", value: "1" },
    { label: "No", value: "0" },
  ],
},`;

const textRule = (field) =>
  `z.string().trim()${field.isOptional ? "" : `.min(1, ${required(field)})`}.max(255, "${field.label} is too long")`;
const plainRule = (field) => (field.isOptional ? "z.string()" : `z.string().min(1, ${required(field)})`);
const numberRule = (field) =>
  `z.number("${field.label} must be a number").nullable()${
    field.isOptional ? "" : `.refine((value): boolean => value !== null, ${required(field)})`
  }`;
/** Isinya harus sesuai `pattern`, atau kosong jika boleh kosong. */
const patternRule = (pattern) => (field) =>
  field.isOptional
    ? `z.string().regex(/^(${pattern})?$/, "${field.label} is not valid")`
    : `z.string().min(1, ${required(field)}).regex(/^${pattern}$/, "${field.label} is not valid")`;
const listRule = (item) => (field) => `z.array(${item(field)})${field.isOptional ? "" : `.min(1, ${required(field)})`}`;
const choiceRule = (field) =>
  field.isOptional
    ? `z.union([z.literal(""), ${enumOf(field)}])`
    : `z\n  .union([z.literal(""), ${enumOf(field)}])\n  .refine((value): boolean => value !== "", ${required(field)})`;

const keep = (value) => value;
const emptyToNull = (value, { isOptional }) => (isOptional ? `${value} || null` : value);
const nullToEmpty = (value, { isOptional }) => (isOptional ? `${value} ?? ""` : value);
const notNull = (value, { isOptional }) => (isOptional ? value : `${value}!`);
const choicePayload = (value, { isOptional }) =>
  isOptional ? `${value} || null` : `${value} as Exclude<typeof ${value}, "">`;

const registered = (component, props = "") => ({ name }) =>
  `<${component} name="${name}"${props} registration={register("${name}")} />`;
const controller = ({ name }, content) => `<Controller
  name="${name}"
  control={control}
  render={({ field }) => ${content}}
/>`;
const controlled = (component, props = "") => (field) =>
  controller(field, `<${component}${props} value={field.value} onChange={field.onChange} />`);
/** Komponen yang memasang label dan pesan galatnya sendiri. */
const labelled = (component, props = () => "") => (field) =>
  controller(
    field,
    `(
    <${component}
      label="${field.label}"${field.isOptional ? "" : "\n      isRequired"}
      error={errors.${field.name}?.message}${props(field)}
      value={field.value}
      onChange={field.onChange}
    />
  )`
  );

const byLabel = ({ label, isOptional }) => `screen.getByLabelText("${label}${isOptional ? "" : "*"}")`;
const type = (text) => (field) => `await userEvent.type(${byLabel(field)}, "${text}");`;
const change = (value) => (field) => `fireEvent.change(${byLabel(field)}, { target: { value: "${value}" } });`;
const openCombobox = ({ label }) => `await userEvent.click(screen.getByRole("combobox", { name: /^${label}/ }));`;
const clickOption = ({ options }) =>
  `await userEvent.click(await screen.findByRole("option", { name: "${options[0].label}" }));`;
/** `order`: urutannya di antara pilihan lain dengan tulisan yang sama. */
const clickRadio = ({ options }, { order }) =>
  `await userEvent.click(screen.getAllByRole("radio", { name: "${options[0].label}" })[${order}]!);`;

const sampleDate = (suffix = "") => () => `\`2026-\${String((number % 12) + 1).padStart(2, "0")}${suffix}\``;
const sampleOption = (field) => `${valuesName(field)}[number % ${field.options.length}]!`;

const INPUT = {
  text: ["BaseTextInput", `${ATOMS}/BaseTextInput`, "named"],
  textarea: ["BaseTextArea", `${ATOMS}/BaseTextarea`, "named"],
  number: ["BaseNumberInput", `${ATOMS}/BaseNumberInput`, "named"],
  date: ["BaseDateInput", `${ATOMS}/BaseDateInput`, "named"],
  switch: ["BaseSwitchInput", `${ATOMS}/BaseSwitchInput`, "named"],
  checkbox: ["BaseCheckbox", `${ATOMS}/BaseCheckbox`, "named"],
  select: ["BaseSelectInput", `${ATOMS}/BaseSelectInput`, "named"],
  radio: ["BaseRadioGroup", `${ATOMS}/BaseRadioGroup`, "named"],
};
const atom = (name) => [name, `${ATOMS}/${name}`];
const crud = (name) => [name, `${CRUD}/${name}`];
const CONTROLLER = ["Controller", "react-hook-form", "named"];
const GET_LABEL = ["getOptionLabel", "OPTIONS", "named"];
const OPTIONS = ["*options", "OPTIONS", "named"];

const image = (value, className) => `<img src={${value}} alt="" className="${className}" />`;

const upload = (isImage) => ({
  sample: ({ name }) => (isImage ? "SAMPLE_IMAGE" : `\`https://example.com/files/${name.replace(/_/g, "-")}-\${number}.pdf\``),
  column: cell(
    (value) =>
      isImage
        ? `${value} ? ${image(value, "h-10 w-10 rounded object-cover")} : "-"`
        : `<CrudLink url={${value}}>Open</CrudLink>`,
    80
  ),
  detail: (value) =>
    isImage ? `${value} && ${image(value, "max-h-64 rounded-lg")}` : `<CrudLink url={${value}} />`,
  rule: plainRule,
  input: (field) =>
    controller(
      field,
      `(
    <CrudUploadInput
      name="${field.name}"
      label="${field.label}"${isImage ? "\n      isImage" : ""}
      inputRef={field.ref}
      value={field.value}
      onChange={field.onChange}
    />
  )`
    ),
  imports: {
    form: [CONTROLLER, crud("CrudUploadInput"), ["useIsUploading", `${CRUD}/CrudUploadInput/useIsUploading`, "named"]],
    ...(isImage
      ? { mock: [["SAMPLE_IMAGE", "./helpers", "named"]] }
      : { list: [crud("CrudLink")], detail: [crud("CrudLink")] }),
    test: [["uploadService", "@/services/upload.service", "named"]],
  },
  fill: (field) => `await userEvent.upload(${byLabel(field)}, new File(["isi"], "new.${isImage ? "png" : "pdf"}", { type: "${
    isImage ? "image/png" : "application/pdf"
  }" }));
await screen.findByRole("button", { name: "Remove ${field.label.toLowerCase()}" });`,
  testSetup: `vi.spyOn(uploadService, "upload").mockResolvedValue("https://example.com/new");`,
  isUpload: true,
});

const SELECT2 = ["AppSelect2", "@/components/shared/organisms/AppSelect2"];
/** `AppSelect2` menerima pilihan dan mengembalikan pilihan, sama seperti `BaseSelectInput`. */
const select2 = (isMultiple) => (field) => `<AppSelect2
  name="${field.name}"
  label="${field.label}"${field.isOptional ? "" : "\n  isRequired"}
  control={control}
  options={${optionsName(field)}}${isMultiple ? "\n  multiple" : ""}
  placeholder="Select ${field.label.toLowerCase()}"
/>`;

const DATE_PICKER_MOCK = `// Kalendernya dites sendiri; di sini cukup hasil pilihannya
vi.mock("@/components/shared/organisms/AppDatePicker", () => ({
  default: (props: { label: string; error?: string; selectionMode?: string; onChange: (value: Date | Date[]) => void }) => (
    <>
      <button
        type="button"
        onClick={() =>
          props.onChange(props.selectionMode ? [new Date(2026, 4, 20), new Date(2026, 4, 22)] : new Date(2026, 4, 20))
        }
      >
        Pick {props.label}
      </button>
      <p>{props.error}</p>
    </>
  ),
}));`;
const pickDate = ({ label }) => `await userEvent.click(screen.getByRole("button", { name: "Pick ${label}" }));`;
const FORMAT_DATE = ["formatDate", DATE_UTILS, "named"];

const dates = (mode) => ({
  ts: () => "string[]",
  isNeverNull: true,
  sample: () =>
    `["10", "15"].map((day) => \`2026-\${String((number % 12) + 1).padStart(2, "0")}-\${day}\`)`,
  column: formatted(() => `value.map(formatDate).join("${mode === "range" ? " – " : ", "}") || "-"`),
  detail: (value) => `${value}.map(formatDate).join("${mode === "range" ? " – " : ", "}") || "-"`,
  empty: "[]",
  toForm: keep,
  toPayload: keep,
  hasOwnLabel: true,
  input: labelled("CrudDatesPicker", ({ name }) => `\n      name="${name}"\n      mode="${mode}"`),
  imports: { form: [CONTROLLER, crud("CrudDatesPicker")], list: [FORMAT_DATE], detail: [FORMAT_DATE] },
  fill: pickDate,
  testMock: DATE_PICKER_MOCK,
});

// ─── Tipe ─────────────────────────────────────────────────────────────────────

/**
 * Bawaan setiap tipe adalah teks satu baris. Yang bisa diganti:
 *
 * - `group`, `about`        kelompok dan keterangan di `--help`
 * - `takes`                 `"options"` (`:a/b`) atau `"relation"` (`:modul/field`) di belakang tipe
 * - `isSearchable`, `canBeUnique`, `hasNoRules`
 * - `isMultiple`            nilainya array dari pilihan
 * - `ts`, `isNeverNull`     tipe TypeScript, dan tanpa `| null` walau optional
 * - `sample`                isi data tiruan. Variabel `number` berisi nomor datanya
 * - `column`, `filter`      kolom dan filter tabel. `undefined` berarti tidak ada
 * - `detail`, `isWide`      isi di halaman detail
 * - `empty`, `rule`         nilai awal dan aturan zod
 * - `toForm`, `toPayload`   ubah data menjadi nilai form, dan sebaliknya
 * - `input`, `hasOwnLabel`  input di form, dan apakah labelnya sudah termasuk
 * - `imports`               per file: `[nama, asal, "named"]`. Tanpa `"named"` berarti default
 * - `fill`, `isPrefilled`   cara tes mengisinya, dan apakah sudah terisi sejak awal
 * - `testMock`, `testSetup` pengganti untuk yang tidak didukung jsdom
 */
const TYPES = {
  text: {
    group: "Teks",
    about: "satu baris",
    isSearchable: true,
    canBeUnique: true,
    imports: { form: [INPUT.text] },
  },
  textarea: {
    group: "Teks",
    about: "beberapa baris",
    column: hidden,
    isWide: true,
    rule: (field) => (field.isOptional ? "z.string().trim()" : `z.string().trim().min(1, ${required(field)})`),
    input: registered("BaseTextArea", " rows={4}"),
    imports: { form: [INPUT.textarea] },
  },
  richtext: {
    group: "Teks",
    about: "editor dengan format tulisan",
    sample: ({ label }, { singularLabel }) => `toSampleRichText(\`${label} ${singularLabel.toLowerCase()} \${number}\`)`,
    column: hidden,
    detail: (value) => `${value} && <AppEditor key={${value}} value={${value}} isReadOnly />`,
    isWide: true,
    rule: plainRule,
    input: ({ name, label }) =>
      controller({ name }, `<AppEditor ariaLabel="${label}" value={field.value} onChange={field.onChange} />`),
    imports: {
      form: [CONTROLLER, ["AppEditor", "@/components/shared/organisms/AppEditor"]],
      detail: [["AppEditor", "@/components/shared/organisms/AppEditor"]],
      mock: [["toSampleRichText", "./helpers", "named"]],
    },
    fill: ({ label }, { value }) => `await userEvent.type(screen.getByRole("textbox", { name: "${label}" }), "${value}");`,
    testMock: `// jsdom tidak mendukung contenteditable
vi.mock("@/components/shared/organisms/AppEditor", () => ({
  default: (props: { ariaLabel?: string; value: string; onChange?: (value: string) => void }) => (
    <textarea
      aria-label={props.ariaLabel}
      value={props.value}
      readOnly={!props.onChange}
      onChange={(event) => props.onChange?.(event.target.value)}
    />
  ),
}));`,
  },
  email: {
    group: "Teks",
    about: "alamat email",
    isSearchable: true,
    canBeUnique: true,
    sample: ({ name }) => `\`${name.replace(/_/g, "-")}\${number}@example.com\``,
    rule: (field) =>
      field.isOptional
        ? `z\n  .string()\n  .trim()\n  .max(255, "${field.label} is too long")\n  .refine((value) => value === "" || z.email().safeParse(value).success, "${field.label} is not valid")`
        : `${textRule(field)}.email("${field.label} is not valid")`,
    input: registered("BaseTextInput", ' type="email" autoComplete="off"'),
    imports: { form: [INPUT.text] },
    fill: type("new@example.com"),
  },
  url: {
    group: "Teks",
    about: "alamat web, http atau https",
    canBeUnique: true,
    sample: ({ name }) => `\`https://example.com/${name.replace(/_/g, "-")}/\${number}\``,
    column: cell((value) => `<CrudLink url={${value}} />`),
    detail: (value) => `<CrudLink url={${value}} />`,
    rule: (field) =>
      `z\n  .string()\n  .trim()${field.isOptional ? "" : `\n  .min(1, ${required(field)})`}\n  .max(255, "${field.label} is too long")\n  .refine((value) => value === "" || z.url({ protocol: /^https?$/ }).safeParse(value).success, "${field.label} is not valid")`,
    input: registered("BaseTextInput", ' type="url" autoComplete="off"'),
    imports: { form: [INPUT.text], list: [crud("CrudLink")], detail: [crud("CrudLink")] },
    fill: type("https://example.com/new"),
  },
  phone: {
    group: "Teks",
    about: "nomor HP Indonesia, +62",
    isSearchable: true,
    canBeUnique: true,
    sample: () => "`+62812${34560000 + number}`",
    rule: patternRule("\\+628\\d{8,11}"),
    input: controlled("BasePhoneInput", " inputRef={field.ref}"),
    imports: { form: [CONTROLLER, atom("BasePhoneInput")] },
    fill: type("081234567890"),
  },
  tel: {
    group: "Teks",
    about: "nomor telepon lain",
    isSearchable: true,
    canBeUnique: true,
    sample: () => "`021-555${1000 + number}`",
    input: registered("BaseTextInput", ' type="tel" autoComplete="off"'),
    imports: { form: [INPUT.text] },
    fill: type("0215550123"),
  },
  nik: {
    group: "Teks",
    about: "16 digit NIK",
    isSearchable: true,
    canBeUnique: true,
    sample: () => '`320112345678${String(number).padStart(4, "0")}`',
    rule: patternRule("\\d{16}"),
    input: controlled("BaseNikInput", " inputRef={field.ref}"),
    imports: { form: [CONTROLLER, atom("BaseNikInput")] },
    fill: type("3201123456780099"),
  },
  npwp: {
    group: "Teks",
    about: "16 digit NPWP",
    isSearchable: true,
    canBeUnique: true,
    sample: () => '`012345678901${String(number).padStart(4, "0")}`',
    rule: patternRule("\\d{16}"),
    input: controlled("BaseNpwpInput", " ref={field.ref}"),
    imports: { form: [CONTROLLER, atom("BaseNpwpInput")] },
    fill: change("0123456789010099"),
  },
  color: {
    group: "Teks",
    about: "warna hex",
    hasNoRules: true,
    isPrefilled: true,
    sample: () => '["#ef4444", "#10b981", "#3b82f6"][number % 3]!',
    column: cell(
      (value) => `<span className="flex items-center gap-2">
      <span
        aria-hidden="true"
        className="h-4 w-4 rounded border border-gray-300 dark:border-white/20"
        style={{ backgroundColor: ${value} }}
      />
      {${value}}
    </span>`
    ),
    empty: '"#3b82f6"',
    rule: patternRule("#[0-9a-fA-F]{6}"),
    input: controlled("BaseColorPicker"),
    imports: { form: [CONTROLLER, atom("BaseColorPicker")] },
  },
  tags: {
    group: "Teks",
    about: "beberapa kata bebas",
    ts: () => "string[]",
    isNeverNull: true,
    sample: () => '["new", `group-${number % 3}`]',
    column: formatted(() => 'value.join(", ") || "-"'),
    detail: (value) => `${value}.join(", ") || "-"`,
    empty: "[]",
    rule: listRule(() => "z.string()"),
    toForm: keep,
    toPayload: keep,
    hasOwnLabel: true,
    input: labelled("CrudTagsInput", ({ name }) => `\n      name="${name}"`),
    imports: { form: [CONTROLLER, crud("CrudTagsInput")] },
    fill: ({ label }) => `await userEvent.type(screen.getByRole("combobox", { name: "${label}" }), "baru{Enter}");`,
  },

  number: {
    group: "Angka",
    about: "angka biasa, boleh desimal",
    ts: () => "number",
    sample: () => "number * 10",
    column: formatted(() => "formatNumber(value)"),
    detail: (value) => `formatNumber(${value})`,
    empty: "null",
    rule: numberRule,
    toForm: keep,
    toPayload: notNull,
    input: ({ name }) =>
      `<BaseNumberInput name="${name}" step="any" registration={register("${name}", { setValueAs: toNumber })} />`,
    imports: {
      form: [INPUT.number, ["toNumber", "@/utils/form.utils", "named"]],
      list: [["formatNumber", `${ATOMS}/BaseNumberFormat/utils`, "named"]],
      detail: [["formatNumber", `${ATOMS}/BaseNumberFormat/utils`, "named"]],
    },
    fill: type("25"),
  },
  rupiah: {
    group: "Angka",
    about: "nominal bulat",
    ts: () => "number",
    sample: () => "number * 15000",
    column: formatted(() => 'formatRupiah(value) || "-"'),
    detail: (value) => `formatRupiah(${value}) || "-"`,
    empty: "null",
    rule: numberRule,
    toForm: keep,
    toPayload: notNull,
    input: controlled("BaseRupiahInput", " inputRef={field.ref}"),
    imports: {
      form: [CONTROLLER, atom("BaseRupiahInput")],
      list: [["formatRupiah", `${ATOMS}/BaseRupiahInput`, "named"]],
      detail: [["formatRupiah", `${ATOMS}/BaseRupiahInput`, "named"]],
    },
    fill: type("150000"),
  },
  slider: {
    group: "Angka",
    about: "geser, 0 sampai 100",
    hasNoRules: true,
    isPrefilled: true,
    ts: () => "number",
    sample: () => "(number * 5) % 101",
    empty: "0",
    rule: () => "z.number().min(0).max(100)",
    input: controlled("BaseSlider", " showValue"),
    imports: { form: [CONTROLLER, atom("BaseSlider")] },
  },
  rating: {
    group: "Angka",
    about: "bintang 1 sampai 5",
    ts: () => "number",
    sample: () => "(number % 5) + 1",
    column: formatted(({ isOptional }) => (isOptional ? 'value ? `${value} / 5` : "-"' : "`${value} / 5`")),
    detail: (value, { isOptional }) => (isOptional ? `${value} && \`\${${value}} / 5\`` : `\`\${${value}} / 5\``),
    empty: "null",
    rule: numberRule,
    toForm: keep,
    toPayload: notNull,
    input: ({ name }) => `<BaseRating name="${name}" control={control} />`,
    imports: { form: [atom("BaseRating")] },
    fill: () => 'await userEvent.click(screen.getAllByRole("radio", { name: /star/ })[3]!);',
  },

  date: {
    group: "Waktu",
    about: "tanggal",
    sample: sampleDate("-15"),
    column: formatted(() => "formatDate(value)"),
    filter: dateFilter,
    detail: (value) => `formatDate(${value})`,
    rule: plainRule,
    input: registered("BaseDateInput"),
    imports: { form: [INPUT.date] },
    fill: change("2026-05-20"),
  },
  datepicker: {
    group: "Waktu",
    about: "tanggal, dengan kalender AppDatePicker",
    sample: sampleDate("-15"),
    column: formatted(() => "formatDate(value)"),
    filter: dateFilter,
    detail: (value) => `formatDate(${value})`,
    rule: plainRule,
    hasOwnLabel: true,
    input: labelled("CrudDatePicker", ({ name }) => `\n      name="${name}"`),
    imports: { form: [CONTROLLER, crud("CrudDatePicker")] },
    fill: pickDate,
    testMock: DATE_PICKER_MOCK,
  },
  daterange: {
    group: "Waktu",
    about: "tanggal mulai dan selesai",
    ...dates("range"),
    rule: (field) =>
      field.isOptional
        ? `z.array(z.string()).refine((dates) => dates.length !== 1, "Choose the start and end dates")`
        : `z.array(z.string()).min(1, ${required(field)}).refine((dates) => dates.length !== 1, "Choose the start and end dates")`,
  },
  dates: {
    group: "Waktu",
    about: "beberapa tanggal",
    ...dates("multiple"),
    rule: listRule(() => "z.string()"),
  },
  datetime: {
    group: "Waktu",
    about: "tanggal dan jam",
    sample: sampleDate("-15T03:30:00.000Z"),
    column: formatted(() => "formatDateTime(value)"),
    filter: dateFilter,
    detail: (value) => `formatDateTime(${value})`,
    rule: plainRule,
    toForm: (value) => `toDateTimeInput(${value})`,
    toPayload: (value, { isOptional }) =>
      isOptional ? `${value} ? fromDateTimeInput(${value}) : null` : `fromDateTimeInput(${value})`,
    input: registered("BaseDateInput", ' type="datetime-local"'),
    imports: {
      form: [INPUT.date, ["fromDateTimeInput", DATE_UTILS, "named"], ["toDateTimeInput", DATE_UTILS, "named"]],
      list: [["formatDateTime", DATE_UTILS, "named"]],
      detail: [["formatDateTime", DATE_UTILS, "named"]],
    },
    fill: change("2026-05-20T09:30"),
  },
  time: {
    group: "Waktu",
    about: "jam",
    sample: () => '`${String(number % 24).padStart(2, "0")}:30`',
    rule: plainRule,
    input: ({ name }) =>
      controller({ name }, "<BaseTimePicker value={field.value} onChange={field.onChange} />"),
    imports: { form: [CONTROLLER, atom("BaseTimePicker")] },
    fill: change("09:30"),
  },
  month: {
    group: "Waktu",
    about: "bulan dan tahun",
    sample: sampleDate(),
    rule: patternRule("\\d{4}-(0[1-9]|1[0-2])"),
    input: registered("BaseDateInput", ' type="month"'),
    imports: { form: [INPUT.date] },
    fill: change("2026-05"),
  },
  week: {
    group: "Waktu",
    about: "minggu dan tahun",
    sample: () => '`2026-W${String(number).padStart(2, "0")}`',
    rule: patternRule("\\d{4}-W(0[1-9]|[1-4]\\d|5[0-3])"),
    input: registered("BaseDateInput", ' type="week"'),
    imports: { form: [INPUT.date] },
    fill: change("2026-W21"),
  },

  switch: {
    group: "Pilihan",
    about: "ya atau tidak, tombol geser",
    hasNoRules: true,
    isPrefilled: true,
    ts: () => "boolean",
    sample: () => "number % 4 !== 0",
    column: cell((value) => badge(value), 100),
    filter: switchFilter,
    detail: (value) => badge(value),
    empty: "true",
    rule: () => "z.boolean()",
    input: ({ name }) => `<BaseSwitchInput name="${name}" control={control} label="Yes" />`,
    imports: { form: [INPUT.switch], list: [atom("BaseBadge")], detail: [atom("BaseBadge")] },
  },
  checkbox: {
    group: "Pilihan",
    about: "ya atau tidak, kotak centang",
    hasNoRules: true,
    isPrefilled: true,
    ts: () => "boolean",
    sample: () => "number % 3 === 0",
    column: cell((value) => badge(value), 100),
    filter: switchFilter,
    detail: (value) => badge(value),
    empty: "false",
    rule: () => "z.boolean()",
    input: ({ name }) => `<BaseCheckbox name="${name}" control={control} labelSecondary="Yes" />`,
    imports: { form: [INPUT.checkbox], list: [atom("BaseBadge")], detail: [atom("BaseBadge")] },
  },
  select: {
    group: "Pilihan",
    about: "satu pilihan, daftar",
    takes: "options",
    ts: unionOf,
    sample: sampleOption,
    column: formatted((field) => `getOptionLabel(${optionsName(field)}, value) ?? "-"`),
    filter: optionFilter,
    detail: (value, field) => `getOptionLabel(${optionsName(field)}, ${value})`,
    empty: "null",
    rule: (field) => {
      const base = `z.object({ label: z.string(), value: ${enumOf(field)} }).nullable()`;
      return field.isOptional
        ? base
        : `z\n  .object({ label: z.string(), value: ${enumOf(field)} })\n  .nullable()\n  .refine((option): boolean => option !== null, ${required(field)})`;
    },
    toForm: (value, field) => `${optionsName(field)}.find(({ value }) => value === ${value}) ?? null`,
    toPayload: (value, { isOptional }) => (isOptional ? `${value}?.value ?? null` : `${value}!.value`),
    input: (field) =>
      `<BaseSelectInput name="${field.name}" control={control} options={${optionsName(field)}} placeholder="Select ${field.label.toLowerCase()}" />`,
    imports: { form: [INPUT.select, OPTIONS], list: [OPTIONS, GET_LABEL], detail: [OPTIONS, GET_LABEL] },
    fill: (field) => `${openCombobox(field)}\n${clickOption(field)}`,
  },
  radio: {
    group: "Pilihan",
    about: "satu pilihan, semuanya terlihat",
    takes: "options",
    ts: unionOf,
    sample: sampleOption,
    column: formatted((field) => `getOptionLabel(${optionsName(field)}, value) ?? "-"`),
    filter: optionFilter,
    detail: (value, field) => `getOptionLabel(${optionsName(field)}, ${value})`,
    rule: choiceRule,
    toPayload: choicePayload,
    input: (field) =>
      `<BaseRadioGroup name="${field.name}" control={control} options={${optionsName(field)}} error={errors.${field.name}?.message} />`,
    imports: { form: [INPUT.radio, OPTIONS], list: [OPTIONS, GET_LABEL], detail: [OPTIONS, GET_LABEL] },
    fill: clickRadio,
  },
  segmented: {
    group: "Pilihan",
    about: "satu pilihan, tombol berjajar",
    takes: "options",
    ts: unionOf,
    sample: sampleOption,
    column: formatted((field) => `getOptionLabel(${optionsName(field)}, value) ?? "-"`),
    filter: optionFilter,
    detail: (value, field) => `getOptionLabel(${optionsName(field)}, ${value})`,
    rule: choiceRule,
    toPayload: choicePayload,
    input: (field) =>
      controller(
        field,
        `(
    <BaseSegmentedControl
      ariaLabel="${field.label}"
      options={${optionsName(field)}}
      value={field.value}
      onChange={field.onChange}
    />
  )`
      ),
    imports: {
      form: [CONTROLLER, atom("BaseSegmentedControl"), OPTIONS],
      list: [OPTIONS, GET_LABEL],
      detail: [OPTIONS, GET_LABEL],
    },
    fill: clickRadio,
  },
  multiselect: {
    group: "Pilihan",
    about: "beberapa pilihan",
    takes: "options",
    isMultiple: true,
    ts: (field) => `(${unionOf(field)})[]`,
    isNeverNull: true,
    sample: (field) => `[${sampleOption(field)}]`,
    column: formatted((field) => `value.map((item) => getOptionLabel(${optionsName(field)}, item)).join(", ") || "-"`),
    detail: (value, field) => `${value}.map((item) => getOptionLabel(${optionsName(field)}, item)).join(", ") || "-"`,
    empty: "[]",
    rule: listRule((field) => `z.object({ label: z.string(), value: ${enumOf(field)} })`),
    toForm: (value, field) => `${optionsName(field)}.filter(({ value }) => ${value}.includes(value))`,
    toPayload: (value) => `${value}.map(({ value }) => value)`,
    input: (field) =>
      `<BaseSelectInput name="${field.name}" control={control} options={${optionsName(field)}} multiple placeholder="Select ${field.label.toLowerCase()}" />`,
    imports: { form: [INPUT.select, OPTIONS], list: [OPTIONS, GET_LABEL], detail: [OPTIONS, GET_LABEL] },
    fill: (field) => `${openCombobox(field)}\n${clickOption(field)}\nawait userEvent.keyboard("{Escape}");`,
  },
  relation: {
    group: "Pilihan",
    about: "satu data dari modul lain",
    takes: "relation",
    ts: ({ relation }) => tsId(relation.idType),
    /** Data terkait ikut dikirim server, supaya namanya bisa ditampilkan. */
    extraTs: (field) => `${getRelationName(field)}?: { id: ${tsId(field.relation.idType)}; ${field.relation.labelKey}: string } | null;`,
    extraKey: getRelationName,
    sample: ({ relation }) => sampleId(relation.idType, "(number % 3) + 1"),
    resolve: (field) =>
      `${getRelationName(field)}: ${camelOf(field.relation.module)}Mock.getItems().find(({ id }) => id === item.${field.name}) ?? null`,
    column: (field, item) =>
      `${field.name}: { header: "${field.label}", format: (_, ${item}) => ${item}.${getRelationName(field)}?.${field.relation.labelKey} ?? "-" },`,
    detail: (value, field, item) => `${item}.${getRelationName(field)}?.${field.relation.labelKey}`,
    empty: "null",
    rule: (field) =>
      field.relation.idType === "uuid"
        ? `z.string().nullable()${field.isOptional ? "" : `.refine((value): boolean => value !== null, ${required(field)})`}`
        : numberRule(field),
    toForm: keep,
    toPayload: notNull,
    hasOwnLabel: true,
    input: (field, { item }) =>
      labelled(
        "CrudRelationSelect",
        ({ name, relation }) => `
      name="${name}"
      endpoint="/cms/${relation.module}"${relation.labelKey === "name" ? "" : `\n      labelKey="${relation.labelKey}"`}
      selectedLabel={${item}?.${getRelationName(field)}?.${relation.labelKey}}`
      )(field),
    imports: {
      form: [CONTROLLER, crud("CrudRelationSelect")],
      mock: (field) => [[`${camelOf(field.relation.module)}Mock`, `./${field.relation.module}`, "named"], ...uuidImport(field.relation.idType)],
      test: (field) => [[`${camelOf(field.relation.module)}Mock`, `@/mocks/${field.relation.module}`, "named"]],
    },
    fill: ({ label, relation }) => `await userEvent.click(screen.getByRole("combobox", { name: "${label}" }));
await userEvent.click(
  await screen.findByRole("option", { name: ${camelOf(relation.module)}Mock.getItems()[0]!.${relation.labelKey} })
);`,
  },

  image: { group: "File", about: "satu gambar, dengan pratinjau", ...upload(true) },
  file: { group: "File", about: "satu file", ...upload(false) },
  signature: {
    group: "File",
    about: "tanda tangan",
    sample: () => "SAMPLE_IMAGE",
    column: hidden,
    detail: (value) => `${value} && ${image(value, "h-32 rounded border border-gray-200 bg-white dark:border-white/10")}`,
    rule: plainRule,
    hasOwnLabel: true,
    input: labelled("CrudSignatureInput"),
    imports: { form: [CONTROLLER, crud("CrudSignatureInput")], mock: [["SAMPLE_IMAGE", "./helpers", "named"]] },
    fill: ({ label }) => `await userEvent.click(screen.getByRole("button", { name: "Sign ${label}" }));`,
    testMock: `// jsdom tidak bisa menggambar di canvas
vi.mock("@/components/shared/atoms/BaseSignaturePad", () => ({
  default: (props: { label: string; error?: string; onChange: (dataUrl: string) => void }) => (
    <>
      <button type="button" onClick={() => props.onChange("data:image/png;base64,AA==")}>
        Sign {props.label}
      </button>
      <p>{props.error}</p>
    </>
  ),
}));`,
  },
};

const badge = (value) => `<BaseBadge colorPalette={${value} ? "green" : "gray"}>{${value} ? "Yes" : "No"}</BaseBadge>`;

const DEFAULTS = {
  ts: () => "string",
  sample: ({ label }, { singularLabel }) => `\`${label} ${singularLabel.toLowerCase()} \${number}\``,
  column: ({ name, label, isOptional }) =>
    `${name}: { header: "${label}"${isOptional ? ', format: (value) => value ?? "-"' : ""} },`,
  filter: () => undefined,
  detail: (value) => value,
  empty: '""',
  rule: textRule,
  toForm: nullToEmpty,
  toPayload: emptyToNull,
  input: registered("BaseTextInput", ' autoComplete="off"'),
  imports: {},
  fill: ({ label }, { value }) => `await userEvent.type(screen.getByLabelText("${label}*"), "${value}");`,
};

const { fill: fillSelect, ...selectType } = TYPES.select;
/** Sama dengan `select` dan `multiselect`, tetapi bisa dicari. Untuk daftar yang panjang. */
Object.assign(TYPES, {
  select2: {
    ...selectType,
    about: "satu pilihan, bisa dicari",
    hasOwnLabel: true,
    input: select2(false),
    imports: { ...selectType.imports, form: [SELECT2, OPTIONS] },
    fill: fillSelect,
  },
  multiselect2: {
    ...TYPES.multiselect,
    about: "beberapa pilihan, bisa dicari",
    hasOwnLabel: true,
    input: select2(true),
    imports: { ...TYPES.multiselect.imports, form: [SELECT2, OPTIONS] },
  },
});

export const FIELD_TYPES = Object.fromEntries(
  Object.entries(TYPES).map(([name, type]) => [
    name,
    {
      ...DEFAULTS,
      // Angka dan boolean tidak punya bentuk kosong yang perlu diubah
      ...(type.hasNoRules && { toForm: keep, toPayload: keep }),
      ...type,
    },
  ])
);

const listTypes = (test) => Object.keys(FIELD_TYPES).filter((name) => test(FIELD_TYPES[name]));

export const UNIQUE_TYPES = listTypes(({ canBeUnique }) => canBeUnique);
export const OPTION_TYPES = listTypes(({ takes }) => takes === "options");

/** Daftar tipe untuk `--help`, per kelompok. */
export const describeTypes = () => {
  const groups = [...new Set(Object.values(FIELD_TYPES).map(({ group }) => group))];
  return groups
    .map((group) =>
      [
        `  ${capitalizeFirst(group)}`,
        ...Object.entries(FIELD_TYPES)
          .filter(([, type]) => type.group === group)
          .map(([name, { about }]) => `    ${name.padEnd(12)} ${about}`),
      ].join("\n")
    )
    .join("\n");
};

// ─── Layout form ──────────────────────────────────────────────────────────────

/** Lebar field di form: satu kolom, dua kolom, atau selebar form. */
export const FIELD_WIDTHS = ["single", "wide", "full"];
export const FORM_COLUMNS = [1, 2, 3];
export const DEFAULT_FORM_COLUMNS = 2;

/** Lebar yang dipakai. Tanpa pilihan, teks panjang selebar form dan yang lain satu kolom. */
export const getFieldWidth = ({ type, width }) => width || (FIELD_TYPES[type].isWide ? "full" : "single");
