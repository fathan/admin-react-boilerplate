import { useState, type ReactNode } from "react";
import { Stack } from "@chakra-ui/react";
import { Trans, useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseNumberFormat from "@/components/shared/atoms/BaseNumberFormat";
import BaseRelativeTime from "@/components/shared/atoms/BaseRelativeTime";
import UILanguageSwitcher from "@/components/shared/molecules/UILanguageSwitcher";
import { toaster } from "@/components/ui/toaster";
import { useLanguage } from "@/hooks/shared/useLanguage";
import i18n from "@/i18n/config";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

/* ================= DATA ================= */

const CONFIG_ROWS: DocPropsRow[] = [
  { name: "resources", type: "{ en, id }", note: "Isi file translations.json tiap bahasa. Ikut di-bundle, jadi tidak ada request tambahan." },
  { name: "supportedLngs", type: "string[]", defaultValue: '["en", "id"]', note: "Bahasa yang tersedia. Kode seperti id-ID dari browser dicocokkan ke id." },
  { name: "fallbackLng", type: "string", defaultValue: '"en"', note: "Dipakai saat bahasa tidak didukung, atau saat sebuah key belum ada di bahasa aktif." },
  { name: "defaultNS", type: "string", defaultValue: '"translations"', note: "Namespace bawaan, jadi key ditulis tanpa awalan." },
  { name: "detection.order", type: "string[]", defaultValue: '["localStorage", "navigator"]', note: "Pilihan tersimpan dulu, lalu bahasa browser." },
  { name: "detection.lookupLocalStorage", type: "string", defaultValue: '"i18n_lang"', note: "Nama key di localStorage." },
  { name: "interpolation.escapeValue", type: "boolean", defaultValue: "false", note: "React sudah meng-escape teks. Jangan tampilkan hasil t() lewat dangerouslySetInnerHTML." },
];

const T_OPTION_ROWS: DocPropsRow[] = [
  { name: "[variabel]", type: "unknown", note: "Mengisi {{variabel}} di dalam teks." },
  { name: "count", type: "number", note: "Memilih bentuk plural, sekaligus mengisi {{count}}." },
  { name: "context", type: "string", note: "Memilih varian key, mis. order_status_paid." },
  { name: "defaultValue", type: "string", note: "Teks pengganti jika key tidak ada di bahasa aktif maupun fallback." },
  { name: "lng", type: "string", defaultValue: "bahasa aktif", note: "Paksa bahasa tertentu untuk satu teks." },
];

const HOOK_ROWS: DocPropsRow[] = [
  { name: "currentLang", type: '"en" | "id"', note: "Kode bahasa aktif." },
  { name: "currentOption", type: "LanguageOption", note: "Data bahasa aktif: code, label, dan flag." },
  { name: "languages", type: "LanguageOption[]", note: "Semua bahasa yang bisa dipilih." },
  { name: "switchLanguage", type: "(lang) => void", note: "Ganti bahasa dan simpan pilihannya ke localStorage." },
  { name: "isActive", type: "(lang) => boolean", note: "true jika bahasa tersebut sedang aktif." },
];

const SWITCHER_ROWS: DocPropsRow[] = [
  { name: "align", type: '"start" | "end"', defaultValue: '"end"', note: "Sisi dropdown yang sejajar dengan tombol." },
  { name: "direction", type: '"up" | "down"', defaultValue: '"down"', note: "Arah dropdown terbuka." },
];

const BASIC_KEYS = ["nav.home", "nav.users", "action.save", "action.delete", "status.active", "status.empty"];

const ORDER_CONTEXTS = [undefined, "paid", "cancelled"];

const DEMO_PRICE = 1_500_000;
const DEMO_DATE = new Date(2026, 0, 17);

/* ================= BAGIAN DEMO ================= */

const ResultList = ({ children }: { children: ReactNode }) => (
  <ul className="divide-y divide-gray-200 rounded-lg border border-gray-200 text-sm dark:divide-white/10 dark:border-white/10">
    {children}
  </ul>
);

/** Satu baris: kode pemanggilan di kiri, hasilnya di kanan. */
const ResultRow = ({ code, children }: { code: string; children: ReactNode }) => (
  <li className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2.5">
    <code className="text-xs text-gray-500 dark:text-gray-400">{code}</code>
    <span className="font-medium">{children}</span>
  </li>
);

const PluralDemo = () => {
  const { t } = useTranslation();
  const [count, setCount] = useState(1);

  return (
    <div className="flex items-center gap-3 text-sm">
      <BaseButton size="sm" variant="outline" disabled={count === 0} onClick={() => setCount((value) => value - 1)}>
        -1
      </BaseButton>
      <span className="min-w-20 text-center font-medium">{t("item_count", { count })}</span>
      <BaseButton size="sm" variant="outline" onClick={() => setCount((value) => value + 1)}>
        +1
      </BaseButton>
    </div>
  );
};

const LanguageHookDemo = () => {
  const { currentLang, languages, switchLanguage, isActive } = useLanguage();

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      {languages.map(({ code, label }) => (
        <BaseButton
          key={code}
          size="sm"
          variant={isActive(code) ? "solid" : "outline"}
          aria-pressed={isActive(code)}
          onClick={() => switchLanguage(code)}
        >
          {label}
        </BaseButton>
      ))}
      <span>
        currentLang: <code>{currentLang}</code>
      </span>
    </div>
  );
};

/* ================= HALAMAN ================= */

export default function DocI18n() {
  const { t } = useTranslation();

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            Ambil <code>t</code> dari <code>useTranslation</code>, lalu panggil dengan key dari{" "}
            <code>translations.json</code>. Titik memisahkan tingkat objek. Ganti bahasa di bawah: semua contoh di
            halaman ini langsung ikut berubah.
          </>
        }
        code={`import { useTranslation } from "react-i18next";

const SaveButton = () => {
  const { t } = useTranslation();

  return <BaseButton>{t("action.save")}</BaseButton>;
};`}
      >
        <div className="self-start">
          <UILanguageSwitcher align="start" />
        </div>
        <ResultList>
          {BASIC_KEYS.map((key) => (
            <ResultRow key={key} code={`t("${key}")`}>
              {t(key)}
            </ResultRow>
          ))}
        </ResultList>
      </DocExample>

      <DocExample
        title="2. Menambah teks baru"
        description={
          <>
            Tambahkan key yang sama di kedua file. Kelompokkan menurut fungsi (<code>nav</code>, <code>action</code>,{" "}
            <code>status</code>), dan pakai lagi key yang sudah ada sebelum membuat yang baru.
          </>
        }
        language="json"
        code={`// src/assets/locales/en/translations.json
{
  "action": {
    "export": "Export"
  }
}

// src/assets/locales/id/translations.json
{
  "action": {
    "export": "Ekspor"
  }
}`}
      >
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Tulis kalimat utuh dalam satu key. Jangan menyambung potongan teks seperti{" "}
          <code>{'t("action.delete") + " " + t("nav.users")'}</code>, karena urutan kata tiap bahasa berbeda.
        </p>
      </DocExample>

      <DocExample
        title="3. Interpolasi"
        description={
          <>
            Tulis <code>{"{{nama}}"}</code> di dalam teks, lalu isi nilainya lewat argumen kedua.
          </>
        }
        code={`// "hello": "Halo, {{name}}!"
t("greeting.hello", { name: "Budi" })`}
      >
        <ResultList>
          <ResultRow code={'t("greeting.hello", { name: "Budi" })'}>{t("greeting.hello", { name: "Budi" })}</ResultRow>
          <ResultRow code={'t("greeting.welcome", { name: "Alice" })'}>
            {t("greeting.welcome", { name: "Alice" })}
          </ResultRow>
        </ResultList>
      </DocExample>

      <DocExample
        title="4. Plural"
        description={
          <>
            Akhiri key dengan <code>_one</code> dan <code>_other</code>, lalu panggil tanpa akhiran. Namanya harus{" "}
            <code>count</code>. Bahasa Inggris memakai <code>_one</code> hanya untuk 1; bahasa Indonesia tidak
            membedakan jumlah, jadi selalu memakai <code>_other</code>.
          </>
        }
        code={`// en: "item_count_one": "{{count}} item", "item_count_other": "{{count}} items"
// id: "item_count_other": "{{count}} item"
t("item_count", { count })`}
      >
        <PluralDemo />
        <ResultList>
          {[0, 1, 2, 100].map((count) => (
            <ResultRow key={count} code={`t("item_count", { count: ${count} })`}>
              {t("item_count", { count })}
            </ResultRow>
          ))}
        </ResultList>
      </DocExample>

      <DocExample
        title="5. Context"
        description={
          <>
            Untuk teks yang berbeda menurut kondisi, mis. status dari API. Key tanpa akhiran dipakai jika context kosong
            atau variannya tidak ada.
          </>
        }
        code={`// "order_status": "Pesanan diterima",
// "order_status_paid": "Pesanan dibayar",
// "order_status_cancelled": "Pesanan dibatalkan"
t("demo.order_status", { context: order.status })`}
      >
        <ResultList>
          {ORDER_CONTEXTS.map((context) => (
            <ResultRow
              key={context ?? "default"}
              code={context ? `t("demo.order_status", { context: "${context}" })` : 't("demo.order_status")'}
            >
              {t("demo.order_status", { context })}
            </ResultRow>
          ))}
        </ResultList>
      </DocExample>

      <DocExample
        title="6. Teks berisi komponen"
        description={
          <>
            Pakai <code>Trans</code> jika sebagian kalimat perlu ditebalkan atau dijadikan link. Nama tag di JSON
            dicocokkan dengan key pada <code>components</code>.
          </>
        }
        code={`import { Trans } from "react-i18next";

// "terms": "... menyetujui <bold>ketentuan</bold> dan <docsLink>dokumentasi</docsLink> kami."
<Trans
  i18nKey="demo.terms"
  components={{
    bold: <strong />,
    docsLink: <Link to="/documentations" />,
  }}
/>`}
      >
        <p className="text-sm">
          <Trans
            i18nKey="demo.terms"
            components={{
              bold: <strong />,
              docsLink: <Link to="/documentations" className="text-primary-600 underline dark:text-digital-blue-300" />,
            }}
          />
        </p>
      </DocExample>

      <DocExample
        title="7. Angka, mata uang, dan tanggal"
        description={
          <>
            Untuk nilai yang berdiri sendiri, pakai <code>BaseNumberFormat</code> atau <code>BaseRelativeTime</code>:
            keduanya otomatis mengikuti bahasa aplikasi. Untuk nilai di tengah kalimat, tulis formatnya di JSON.
          </>
        }
        code={`<BaseNumberFormat value={1500000} type="currency" />
<BaseRelativeTime date={post.createdAt} />

// "stock": "Stok: {{value, number}}"
// "price": "Harga: {{value, currency(currency: IDR; maximumFractionDigits: 0)}}"
// "date":  "Tanggal: {{value, datetime(dateStyle: long)}}"
t("demo.stock", { value: 1500000 })
t("demo.price", { value: 1500000 })
t("demo.date", { value: new Date(2026, 0, 17) })   // Date, bukan string`}
      >
        <ResultList>
          <ResultRow code="<BaseNumberFormat />">
            <BaseNumberFormat value={DEMO_PRICE} type="currency" />
          </ResultRow>
          <ResultRow code="<BaseRelativeTime />">
            <BaseRelativeTime date={DEMO_DATE} />
          </ResultRow>
          <ResultRow code={'t("demo.stock", { value })'}>{t("demo.stock", { value: DEMO_PRICE })}</ResultRow>
          <ResultRow code={'t("demo.price", { value })'}>{t("demo.price", { value: DEMO_PRICE })}</ResultRow>
          <ResultRow code={'t("demo.date", { value })'}>{t("demo.date", { value: DEMO_DATE })}</ResultRow>
        </ResultList>
      </DocExample>

      <DocExample
        title="8. Key yang tidak ada"
        description={
          <>
            Urutannya: bahasa aktif, lalu bahasa Inggris (<code>fallbackLng</code>), lalu <code>defaultValue</code>. Jika
            semuanya kosong, key-nya sendiri yang tampil. Jadi, key yang muncul di layar berarti terjemahannya belum
            dibuat.
          </>
        }
        code={`t("demo.missing")                                   // "demo.missing"
t("demo.missing", { defaultValue: "Teks cadangan" }) // "Teks cadangan"

// Untuk key dari data, mis. kode error API
i18n.exists(\`error.\${code}\`) ? t(\`error.\${code}\`) : t("status.error")`}
      >
        <ResultList>
          <ResultRow code={'t("demo.missing")'}>{t("demo.missing")}</ResultRow>
          <ResultRow code={'t("demo.missing", { defaultValue: "Teks cadangan" })'}>
            {t("demo.missing", { defaultValue: "Teks cadangan" })}
          </ResultRow>
        </ResultList>
      </DocExample>

      <DocExample
        title="9. Di luar komponen"
        description={
          <>
            Di service, util, atau callback, pakai instance <code>i18n</code> langsung. Panggil <code>i18n.t</code> di
            dalam fungsi: teks yang diambil saat file dimuat tidak ikut berubah ketika bahasa diganti.
          </>
        }
        code={`import i18n from "@/i18n/config";

// Benar: dibaca saat dipanggil
export const notifySaved = () => toaster.success({ title: i18n.t("demo.saved") });

// Salah: bahasanya terkunci sejak file dimuat
const SAVED_TEXT = i18n.t("demo.saved");

// Data statis: simpan key-nya, terjemahkan saat render
const TABS = [{ value: "active", labelKey: "status.active" }];
TABS.map((tab) => t(tab.labelKey));`}
      >
        <BaseButton
          size="sm"
          variant="outline"
          onClick={() => toaster.success({ title: i18n.t("demo.saved") })}
        >
          Tampilkan toast
        </BaseButton>
      </DocExample>

      <DocExample
        title="10. Mengganti bahasa"
        description={
          <>
            <code>UILanguageSwitcher</code> sudah terpasang di header, dan di menu geser pada HP. Untuk tampilan sendiri,
            pakai hook <code>useLanguage</code>. Pilihan disimpan di localStorage dengan key <code>i18n_lang</code>, jadi
            tetap berlaku setelah halaman dimuat ulang.
          </>
        }
        code={`import UILanguageSwitcher from "@/components/shared/molecules/UILanguageSwitcher";
import { useLanguage } from "@/hooks/shared/useLanguage";

<UILanguageSwitcher align="start" direction="up" />

const { languages, switchLanguage, isActive } = useLanguage();

{languages.map(({ code, label }) => (
  <BaseButton
    key={code}
    variant={isActive(code) ? "solid" : "outline"}
    onClick={() => switchLanguage(code)}
  >
    {label}
  </BaseButton>
))}`}
      >
        <LanguageHookDemo />
        <DocPropsTable caption="useLanguage()" rows={HOOK_ROWS} />
        <DocPropsTable caption="Props UILanguageSwitcher" rows={SWITCHER_ROWS} />
      </DocExample>

      <DocExample
        title="11. Menambah bahasa"
        description="Contoh menambah bahasa Jepang. Setelah tiga langkah ini, bahasa baru langsung muncul di UILanguageSwitcher."
        code={`// 1. Salin en/translations.json ke src/assets/locales/ja/translations.json, lalu terjemahkan.

// 2. src/i18n/config.ts
import jaTranslations from "@/assets/locales/ja/translations.json";

resources: {
  en: { translations: enTranslations },
  id: { translations: idTranslations },
  ja: { translations: jaTranslations },
},
supportedLngs: ["en", "id", "ja"],

// 3. src/hooks/shared/useLanguage.ts
export type SupportedLang = "en" | "id" | "ja";

export const LANGUAGES: LanguageOption[] = [
  // ...
  { code: "ja", label: "日本語", flag: "🇯🇵" },
];`}
      >
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Tanggal lengkap di <code>BaseRelativeTime</code> baru mendukung Indonesia dan Inggris. Untuk bahasa lain,
          tambahkan locale date-fns di <code>getDateFnsLocale</code> pada{" "}
          <code>src/components/shared/atoms/BaseRelativeTime/utils.ts</code>.
        </p>
      </DocExample>

      <DocExample
        title="12. Testing"
        description={
          <>
            Import <code>@/i18n/config</code> dan tetapkan bahasanya sebelum tiap tes. Tanpa itu, <code>t</code> hanya
            mengembalikan key.
          </>
        }
        code={`import i18n from "@/i18n/config";

beforeEach(async () => {
  await i18n.changeLanguage("id");
});

it("mengikuti bahasa aplikasi", async () => {
  renderWithProviders(<SaveButton />);
  expect(screen.getByRole("button", { name: "Simpan" })).toBeInTheDocument();

  await act(async () => {
    await i18n.changeLanguage("en");
  });
  expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
});`}
      >
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Bungkus <code>changeLanguage</code> dengan <code>act</code> jika komponennya sudah dirender.
        </p>
      </DocExample>

      <DocExample
        title="13. Referensi"
        description={
          <>
            Konfigurasi ada di <code>src/i18n/config.ts</code> dan dimuat sekali di <code>src/main.tsx</code>.
          </>
        }
        language="bash"
        code={`src/
├─ assets/locales/en/translations.json
├─ assets/locales/id/translations.json
├─ i18n/config.ts
├─ hooks/shared/useLanguage.ts
└─ components/shared/molecules/UILanguageSwitcher/index.tsx`}
      >
        <DocPropsTable caption="Konfigurasi i18next" rows={CONFIG_ROWS} />
        <DocPropsTable caption="Opsi t(key, options)" rows={T_OPTION_ROWS} />
      </DocExample>
    </Stack>
  );
}
