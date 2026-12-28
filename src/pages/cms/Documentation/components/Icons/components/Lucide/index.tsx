import { Bell, Plus } from "lucide-react";

import BaseIcon from "@/components/shared/atoms/BaseIcon";
import { IconLibraryDoc } from "../../Shared/IconLibraryDoc";
import { ICONS } from "./icons";

const DocLucideIcons = () => (
  <IconLibraryDoc
    name="Lucide"
    packageName="lucide-react"
    website="https://lucide.dev/icons"
    intro="Lucide adalah pustaka ikon utama template ini, dipakai di sidebar, header, dan semua komponen."
    icons={ICONS}
    sample={{ bell: "Bell", plus: "Plus", Bell, Plus }}
    variants={{
      title: "Tebal garis",
      description: (
        <>
          Lucide berupa garis, jadi ketebalannya bisa diatur dengan <code>strokeWidth</code>. Bawaannya 2.
        </>
      ),
      code: `<BaseIcon icon={Bell} size={32} strokeWidth={1} />
<BaseIcon icon={Bell} size={32} />
<BaseIcon icon={Bell} size={32} strokeWidth={3} />`,
      items: [
        { label: "1", content: <BaseIcon icon={Bell} size={32} strokeWidth={1} /> },
        { label: "2 (bawaan)", content: <BaseIcon icon={Bell} size={32} /> },
        { label: "3", content: <BaseIcon icon={Bell} size={32} strokeWidth={3} /> },
      ],
    }}
    notes={
      <>
        <li>Pilihan pertama untuk halaman baru, supaya seragam dengan bagian lain template.</li>
        <li>Untuk logo merek seperti WhatsApp atau Google, pakai Font Awesome, Phosphor, atau Tabler.</li>
      </>
    }
  />
);

export default DocLucideIcons;
