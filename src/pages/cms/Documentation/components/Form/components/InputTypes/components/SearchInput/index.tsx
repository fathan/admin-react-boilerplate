import { useState } from "react";
import { Stack } from "@chakra-ui/react";

import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import UISearchField from "@/components/shared/molecules/UISearchField";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

import { DocLink } from "../../Shared/DocLink";
import { DemoGrid, FieldDemo } from "../../Shared/FieldDemo";

const PROPS: DocPropsRow[] = [
  { name: "name", type: "string", note: "Wajib. Nama field, juga dipakai sebagai id di luar UIFormField." },
  {
    name: "type",
    type: '"search"',
    defaultValue: '"text"',
    note: 'Isi "search" untuk halaman ini.',
  },
  { name: "registration", type: "UseFormRegisterReturn", note: "Hasil register() dari react-hook-form." },
  { name: "enterKeyHint", type: "string", note: 'Isi "search" untuk mengganti tombol Enter di keyboard HP.' },
];

const DebouncedSearchDemo = () => {
  const [keyword, setKeyword] = useState("");

  return (
    <div>
      <UISearchField placeholder="Cari produk" debounceMs={400} onSearch={setKeyword} />
      <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
        value: <code>{JSON.stringify(keyword)}</code>
      </p>
    </div>
  );
};

const DocInputSearch = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Dasar"
      description={
        <>
          Isi <code>type="search"</code>. Di Chrome dan Safari, tombol hapus muncul setelah kotaknya terisi, dan tombol
          Esc mengosongkannya.
        </>
      }
      code={`import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";

<UIFormField label="Pencarian">
  <BaseTextInput
    name="keyword"
    type="search"
    registration={register("keyword")}
    placeholder="Cari produk"
  />
</UIFormField>`}
    >
      <DemoGrid>
        <FieldDemo name="keyword" label="Pencarian" defaultValue="">
          {({ register }) => (
            <BaseTextInput
              name="keyword"
              registration={register()}
              type="search"
              placeholder="Cari produk"
              autoComplete="off"
            />
          )}
        </FieldDemo>
      </DemoGrid>
    </DocExample>

    <DocExample
      title="2. Dengan jeda ketik"
      description={
        <>
          <code>UISearchField</code> menunggu pengguna berhenti mengetik sebelum memanggil <code>onSearch</code>. Contoh
          lengkapnya ada di <DocLink to="other/search-field">Search Field</DocLink>.
        </>
      }
      code={`import UISearchField from "@/components/shared/molecules/UISearchField";

const [keyword, setKeyword] = useState("");

<UISearchField placeholder="Cari produk" debounceMs={400} onSearch={setKeyword} />`}
    >
      <DemoGrid>
        <DebouncedSearchDemo />
      </DemoGrid>
    </DocExample>

    <DocExample
      title="3. Props"
      description="Kata kunci dikirim ke API di setiap ketikan jika tidak diberi jeda."
      code={`<BaseTextInput name="keyword" type="search" registration={register("keyword")} />`}
    >
      <DocPropsTable caption="BaseTextInput" rows={PROPS} />
    </DocExample>
  </Stack>
);

export default DocInputSearch;
