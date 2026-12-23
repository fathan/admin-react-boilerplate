import { Stack } from "@chakra-ui/react";
import { FileText, Folder, Users } from "lucide-react";

import UIQuickAction from "@/components/shared/molecules/UIQuickAction";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const DocPanelQuickAction = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>UIQuickAction</code> adalah kartu pintasan dengan ikon dan label. Cocok untuk menu cepat di beranda
            dashboard.
          </>
        }
        code={`import { FileText } from "lucide-react";
import UIQuickAction from "@/components/shared/molecules/UIQuickAction";

<UIQuickAction icon={FileText} label="Halaman baru" onClick={createPage} />`}
      >
        <div className="max-w-xs">
          <UIQuickAction icon={FileText} label="Halaman baru" onClick={() => window.alert("Halaman baru")} />
        </div>
      </DocExample>

      <DocExample
        title="2. Grid pintasan"
        description="Susun beberapa pintasan dalam grid agar mudah dijangkau."
        code={`<div className="grid grid-cols-2 gap-4">
  <UIQuickAction icon={FileText} label="Halaman baru" onClick={createPage} />
  <UIQuickAction icon={FileText} label="Artikel baru" onClick={createPost} />
  <UIQuickAction icon={Users} label="Kelola pengguna" onClick={openUsers} />
  <UIQuickAction icon={Folder} label="Dokumentasi" onClick={openDocs} />
</div>`}
      >
        <div className="grid max-w-xl grid-cols-2 gap-4">
          <UIQuickAction icon={FileText} label="Halaman baru" onClick={() => window.alert("Halaman baru")} />
          <UIQuickAction icon={FileText} label="Artikel baru" onClick={() => window.alert("Artikel baru")} />
          <UIQuickAction icon={Users} label="Kelola pengguna" onClick={() => window.alert("Kelola pengguna")} />
          <UIQuickAction icon={Folder} label="Dokumentasi" onClick={() => window.alert("Dokumentasi")} />
        </div>
      </DocExample>

      <DocExample
        title="3. Props"
        description="Ringkasan props UIQuickAction."
        code={`interface UIQuickActionProps {
  icon: ElementType;     // komponen ikon, mis. FileText dari lucide-react
  label: string;
  onClick?: () => void;
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li><code>icon</code> menerima komponen ikon, bukan elemen. Tulis <code>icon={"{FileText}"}</code>, bukan <code>icon={"{<FileText />}"}</code>.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocPanelQuickAction;
