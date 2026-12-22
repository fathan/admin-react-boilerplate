import { useState } from "react";
import { Stack } from "@chakra-ui/react";

import AppRegionSelect, { EMPTY_REGION, type RegionValue } from "@/components/shared/organisms/AppRegionSelect";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

import { loadSampleRegions } from "./sampleRegions";

const PROPS: DocPropsRow[] = [
  { name: "value", type: "RegionValue", note: "Pilihan tiap tingkat: { id, name } atau null. Nilai awalnya EMPTY_REGION." },
  { name: "onChange", type: "(value: RegionValue) => void", note: "Tingkat di bawah pilihan yang berubah sudah dikosongkan." },
  { name: "loadRegions", type: "(level, parentId?) => Promise<Region[]>", note: "Sumber data satu tingkat. Hasilnya di-cache per induk." },
  { name: "depth", type: '"province" | "regency" | "district" | "village"', defaultValue: '"village"', note: "Tingkat terdalam yang ditampilkan." },
  { name: "errors", type: "Partial<Record<RegionLevel, string>>", note: "Pesan error per tingkat." },
  { name: "labels", type: "Partial<Record<RegionLevel, string>>", note: "Ganti label per tingkat." },
  { name: "required, disabled", type: "boolean", defaultValue: "false", note: "Berlaku untuk semua tingkat." },
  { name: "queryKey", type: "readonly unknown[]", defaultValue: '["regions"]', note: "Bedakan jika memakai lebih dari satu sumber data." },
];

const SAVED_REGION: RegionValue = {
  province: { id: "Jawa Barat", name: "Jawa Barat" },
  regency: { id: "Jawa Barat/Kota Bandung", name: "Kota Bandung" },
  district: null,
  village: null,
};

const DocFormRegionSelect = () => {
  const [region, setRegion] = useState<RegionValue>(EMPTY_REGION);
  const [savedRegion, setSavedRegion] = useState<RegionValue>(SAVED_REGION);

  const address = [region.village, region.district, region.regency, region.province]
    .flatMap((item) => item?.name ?? [])
    .join(", ");

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>AppRegionSelect</code> memilih provinsi sampai kelurahan. Tiap tingkat aktif setelah induknya dipilih,
            dan dikosongkan saat induknya diganti. Data di demo ini hanya sebagian kecil wilayah.
          </>
        }
        code={`import AppRegionSelect, { EMPTY_REGION, type RegionValue } from "@/components/shared/organisms/AppRegionSelect";

const [region, setRegion] = useState<RegionValue>(EMPTY_REGION);

<AppRegionSelect value={region} onChange={setRegion} loadRegions={loadRegions} />`}
      >
        <div className="max-w-3xl">
          <AppRegionSelect
            value={region}
            onChange={setRegion}
            loadRegions={loadSampleRegions}
            queryKey={["doc-regions"]}
          />
          <p className="text-sm text-gray-500 dark:text-gray-400">Terpilih: {address || "belum ada"}</p>
        </div>
      </DocExample>

      <DocExample
        title="2. Ambil data dari API"
        description="Komponen tidak terikat pada satu sumber data. Tulis satu fungsi yang mengembalikan daftar { id, name } untuk tingkat yang diminta."
        code={`const ENDPOINTS: Record<RegionLevel, string> = {
  province: "/regions/provinces",
  regency: "/regions/regencies",
  district: "/regions/districts",
  village: "/regions/villages",
};

const loadRegions: RegionLoader = async (level, parentId) => {
  const { data } = await api.get<ApiResponse<Region[]>>(ENDPOINTS[level], {
    params: { parent_id: parentId },
  });
  return data.data;
};`}
      >
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Endpoint di atas hanya contoh. Sesuaikan dengan API kamu.
        </p>
      </DocExample>

      <DocExample
        title="3. Batas tingkat, nilai awal, dan error"
        description={
          <>
            Batasi kedalaman dengan <code>depth</code>. Untuk halaman edit, isi <code>value</code> dengan id dan nama
            yang tersimpan.
          </>
        }
        code={`<AppRegionSelect
  depth="district"
  required
  value={region}
  onChange={setRegion}
  loadRegions={loadRegions}
  errors={{ district: "Kecamatan wajib dipilih" }}
/>`}
      >
        <div className="max-w-3xl">
          <AppRegionSelect
            depth="district"
            required
            value={savedRegion}
            onChange={setSavedRegion}
            loadRegions={loadSampleRegions}
            queryKey={["doc-regions"]}
            errors={savedRegion.district ? undefined : { district: "Kecamatan wajib dipilih" }}
          />
        </div>
      </DocExample>

      <DocExample
        title="4. Props"
        description="Di react-hook-form, hubungkan lewat Controller."
        code={`<Controller
  name="region"
  control={control}
  defaultValue={EMPTY_REGION}
  render={({ field }) => (
    <AppRegionSelect value={field.value} onChange={field.onChange} loadRegions={loadRegions} />
  )}
/>`}
      >
        <DocPropsTable caption="AppRegionSelect" rows={PROPS} />
      </DocExample>
    </Stack>
  );
};

export default DocFormRegionSelect;
