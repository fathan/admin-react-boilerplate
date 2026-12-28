import { FaBell, FaGithub, FaHeart, FaPlus, FaRegBell, FaRegHeart, FaWhatsapp } from "react-icons/fa6";

import BaseIcon from "@/components/shared/atoms/BaseIcon";
import { IconLibraryDoc } from "../../Shared/IconLibraryDoc";
import { ICONS } from "./icons";

const DocFontAwesomeIcons = () => (
  <IconLibraryDoc
    name="Font Awesome"
    packageName="react-icons/fa6"
    website="https://fontawesome.com/search?ic=free"
    intro="Font Awesome 6 versi gratis, lewat react-icons yang sudah terpasang. Semua namanya diawali Fa."
    icons={ICONS}
    sample={{ bell: "FaBell", plus: "FaPlus", Bell: FaBell, Plus: FaPlus }}
    variants={{
      title: "Solid, regular, dan brands",
      description: (
        <>
          Nama biasa berarti solid. Awalan <code>FaReg</code> berarti regular (garis), yang hanya tersedia untuk sebagian ikon.
          Logo merek memakai namanya langsung.
        </>
      ),
      code: `import { FaBell, FaGithub, FaRegBell, FaWhatsapp } from "react-icons/fa6";

<BaseIcon icon={FaBell} size={32} />     // solid
<BaseIcon icon={FaRegBell} size={32} />  // regular
<BaseIcon icon={FaGithub} size={32} />   // brands
<BaseIcon icon={FaWhatsapp} size={32} color="#25D366" />`,
      items: [
        { label: "FaBell", content: <BaseIcon icon={FaBell} size={32} /> },
        { label: "FaRegBell", content: <BaseIcon icon={FaRegBell} size={32} /> },
        { label: "FaHeart", content: <BaseIcon icon={FaHeart} size={32} /> },
        { label: "FaRegHeart", content: <BaseIcon icon={FaRegHeart} size={32} /> },
        { label: "FaGithub", content: <BaseIcon icon={FaGithub} size={32} /> },
        { label: "FaWhatsapp", content: <BaseIcon icon={FaWhatsapp} size={32} color="#25D366" /> },
      ],
    }}
    notes={
      <>
        <li>
          Impor dari <code>react-icons/fa6</code>. <code>react-icons/fa</code> berisi Font Awesome 5 dengan nama yang
          berbeda.
        </li>
        <li>Ikon Pro tidak tersedia. Jika sebuah ikon tidak bisa diimpor, kemungkinan ikonnya berbayar.</li>
        <li>Logo merek adalah milik pemiliknya. Ikuti panduan merek masing-masing.</li>
      </>
    }
  />
);

export default DocFontAwesomeIcons;
