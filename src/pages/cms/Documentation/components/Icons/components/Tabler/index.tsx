import { TbBell, TbBellFilled, TbPlus, TbStar, TbStarFilled } from "react-icons/tb";

import BaseIcon from "@/components/shared/atoms/BaseIcon";
import { IconLibraryDoc } from "../../Shared/IconLibraryDoc";
import { ICONS } from "./icons";

const DocTablerIcons = () => (
  <IconLibraryDoc
    name="Tabler Icons"
    packageName="react-icons/tb"
    website="https://tabler.io/icons"
    intro="Tabler Icons lewat react-icons yang sudah terpasang. Semua namanya diawali Tb."
    icons={ICONS}
    sample={{ bell: "TbBell", plus: "TbPlus", Bell: TbBell, Plus: TbPlus }}
    variants={{
      title: "Garis dan isi",
      description: (
        <>
          Bawaannya berupa garis, dan tebalnya bisa diatur dengan <code>strokeWidth</code>. Akhiran <code>Filled</code>{" "}
          berarti versi isi, yang tersedia untuk sebagian ikon.
        </>
      ),
      code: `import { TbBell, TbBellFilled } from "react-icons/tb";

<BaseIcon icon={TbBell} size={32} strokeWidth={1} />
<BaseIcon icon={TbBell} size={32} />
<BaseIcon icon={TbBellFilled} size={32} />`,
      items: [
        { label: "TbBell, garis 1", content: <BaseIcon icon={TbBell} size={32} strokeWidth={1} /> },
        { label: "TbBell", content: <BaseIcon icon={TbBell} size={32} /> },
        { label: "TbBellFilled", content: <BaseIcon icon={TbBellFilled} size={32} /> },
        { label: "TbStar", content: <BaseIcon icon={TbStar} size={32} /> },
        { label: "TbStarFilled", content: <BaseIcon icon={TbStarFilled} size={32} /> },
      ],
    }}
    notes={
      <li>Gayanya paling mirip Lucide, jadi cocok sebagai pelengkap saat ikon yang dicari tidak ada di Lucide.</li>
    }
  />
);

export default DocTablerIcons;
