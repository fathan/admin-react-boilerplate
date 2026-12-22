import type { RegionLoader } from "@/components/shared/organisms/AppRegionSelect";

type RegionNode = { [name: string]: RegionNode | string[] };

/** Potongan kecil data wilayah untuk demo. Id-nya buatan, bukan kode resmi. */
const REGION_TREE: RegionNode = {
  "DI Yogyakarta": {
    "Kabupaten Sleman": { Depok: ["Caturtunggal", "Condongcatur", "Maguwoharjo"] },
    "Kota Yogyakarta": { Gondokusuman: ["Baciro", "Demangan", "Kotabaru"] },
  },
  "DKI Jakarta": {
    "Jakarta Pusat": {
      Gambir: ["Cideng", "Gambir", "Petojo Utara"],
      Menteng: ["Cikini", "Gondangdia", "Menteng"],
    },
    "Jakarta Selatan": {
      "Kebayoran Baru": ["Gunung", "Melawai", "Senayan"],
      Tebet: ["Bukit Duri", "Manggarai", "Tebet Barat", "Tebet Timur"],
    },
  },
  "Jawa Barat": {
    "Kota Bandung": {
      Coblong: ["Dago", "Lebak Gede", "Sekeloa"],
      Sukajadi: ["Cipedes", "Pasteur", "Sukagalih"],
    },
    "Kota Bogor": { "Bogor Tengah": ["Babakan", "Paledang", "Sempur"] },
  },
};

const DELAY_MS = 400;

/** Tiruan API wilayah. Id berupa jalur nama, mis. `Jawa Barat/Kota Bandung`. */
export const loadSampleRegions: RegionLoader = async (_level, parentId) => {
  await new Promise((resolve) => setTimeout(resolve, DELAY_MS));

  const node = (parentId?.split("/") ?? []).reduce<RegionNode | string[] | undefined>(
    (current, name) => (Array.isArray(current) ? undefined : current?.[name]),
    REGION_TREE
  );
  const names = Array.isArray(node) ? node : Object.keys(node ?? {});

  return names.map((name) => ({ id: parentId ? `${parentId}/${name}` : name, name }));
};
