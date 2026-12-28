import { PiBell, PiHouse, PiHouseBold, PiHouseDuotone, PiHouseFill, PiHouseLight, PiHouseThin, PiPlus } from "react-icons/pi";

import BaseIcon from "@/components/shared/atoms/BaseIcon";
import { IconLibraryDoc } from "../../Shared/IconLibraryDoc";
import { ICONS } from "./icons";

const WEIGHTS = [
  { label: "PiHouseThin", Icon: PiHouseThin },
  { label: "PiHouseLight", Icon: PiHouseLight },
  { label: "PiHouse", Icon: PiHouse },
  { label: "PiHouseBold", Icon: PiHouseBold },
  { label: "PiHouseFill", Icon: PiHouseFill },
  { label: "PiHouseDuotone", Icon: PiHouseDuotone },
];

const DocPhosphorIcons = () => (
  <IconLibraryDoc
    name="Phosphor"
    packageName="react-icons/pi"
    website="https://phosphoricons.com"
    intro="Phosphor lewat react-icons yang sudah terpasang. Semua namanya diawali Pi."
    icons={ICONS}
    sample={{ bell: "PiBell", plus: "PiPlus", Bell: PiBell, Plus: PiPlus }}
    variants={{
      title: "Enam ketebalan",
      description: (
        <>
          Setiap ikon punya enam versi, dipilih lewat akhiran namanya: <code>Thin</code>, <code>Light</code>, tanpa akhiran
          (regular), <code>Bold</code>, <code>Fill</code>, dan <code>Duotone</code>.
        </>
      ),
      code: `import { PiHouse, PiHouseFill } from "react-icons/pi";

// Contoh: versi Fill untuk menu yang aktif
<BaseIcon icon={isActive ? PiHouseFill : PiHouse} size={32} />`,
      items: WEIGHTS.map(({ label, Icon }) => ({ label, content: <BaseIcon icon={Icon} size={32} /> })),
    }}
    notes={
      <>
        <li>
          Ketebalan diatur lewat nama ikonnya, bukan <code>strokeWidth</code>.
        </li>
        <li>Versi Fill cocok untuk keadaan aktif, dan Duotone untuk ilustrasi berukuran besar.</li>
      </>
    }
  />
);

export default DocPhosphorIcons;
