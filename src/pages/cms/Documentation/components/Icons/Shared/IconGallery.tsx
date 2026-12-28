import { useState } from "react";
import type { ElementType } from "react";

import BaseEmptyData from "@/components/shared/atoms/BaseEmptyData";
import BaseIcon from "@/components/shared/atoms/BaseIcon";
import UISearchField from "@/components/shared/molecules/UISearchField";

export interface IconEntry {
  /** Nama yang diimpor, mis. `"FaHouse"`. */
  name: string;
  Icon: ElementType;
  category: string;
  /** Kata kunci bahasa Indonesia untuk pencarian. */
  keywords: string;
}

type IconGalleryProps = {
  icons: IconEntry[];
  /** Sumber impornya, mis. `"react-icons/fa6"`. */
  packageName: string;
};

/** Daftar ikon yang bisa dicari. Klik ikon untuk menyalin baris impornya. */
export const IconGallery = ({ icons, packageName }: IconGalleryProps) => {
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("Klik ikon untuk menyalin baris impornya.");

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const results = icons.filter(({ name, category, keywords }) => {
    const text = `${name} ${category} ${keywords}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
  const categories = [...new Set(results.map(({ category }) => category))];

  const copyImport = async (name: string) => {
    const code = `import { ${name} } from "${packageName}";`;
    try {
      await navigator.clipboard.writeText(code);
      setMessage(`Tersalin: ${code}`);
    } catch {
      // Mis. halaman dibuka lewat HTTP, atau izinnya ditolak
      setMessage(`Tidak bisa menyalin otomatis. Salin manual: ${code}`);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="max-w-sm">
        <UISearchField placeholder="Cari ikon, mis. simpan" debounceMs={150} onSearch={setQuery} />
      </div>
      <p role="status" className="break-words text-sm text-gray-600 dark:text-gray-400">
        {message}
      </p>

      {categories.map((category) => (
        <section key={category} aria-label={category}>
          <h3 className="mb-2 text-sm font-semibold">{category}</h3>
          <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-3 xl:grid-cols-5">
            {results
              .filter((icon) => icon.category === category)
              .map(({ name, Icon }) => (
                <li key={name}>
                  <button
                    type="button"
                    title={`Salin impor ${name}`}
                    onClick={() => void copyImport(name)}
                    className="flex h-full w-full cursor-pointer flex-col items-center gap-2 rounded-lg border border-gray-200 px-2 py-4 transition-colors hover:border-digital-blue-500 hover:bg-digital-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-digital-blue-500 dark:border-white/10 dark:hover:bg-digital-blue-500/15"
                  >
                    <BaseIcon icon={Icon} size={24} aria-hidden="true" />
                    <span className="w-full break-words text-center text-xs text-gray-600 dark:text-gray-400">{name}</span>
                  </button>
                </li>
              ))}
          </ul>
        </section>
      ))}
      {results.length === 0 && <BaseEmptyData title="Ikon tidak ditemukan" description="Coba kata lain, atau cari di situs resminya." />}
    </div>
  );
};
