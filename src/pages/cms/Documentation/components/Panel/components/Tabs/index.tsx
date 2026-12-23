import { Stack, Text } from "@chakra-ui/react";
import { LucideAArrowDown, LucideFolder, User } from "lucide-react";

import AppTabs from "@/components/shared/organisms/AppTabs";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const TABS = [
  { value: "members", label: "Anggota", icon: <User className="h-4 w-4" />, content: <Text>Daftar anggota tim.</Text> },
  { value: "projects", label: "Proyek", icon: <LucideFolder className="h-4 w-4" />, content: <Text>Daftar proyek aktif.</Text> },
  { value: "tasks", label: "Tugas", icon: <LucideAArrowDown className="h-4 w-4" />, content: <Text>Daftar tugas hari ini.</Text> },
];

const VARIANTS = ["line", "subtle", "enclosed", "outline", "plain"] as const;

const DocPanelTabs = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>AppTabs</code> menampilkan beberapa panel konten yang dipilih lewat tab. Isi <code>tabs</code> dengan{" "}
            <code>value</code>, <code>label</code>, <code>content</code>, dan <code>icon</code> opsional.
          </>
        }
        code={`import AppTabs from "@/components/shared/organisms/AppTabs";

<AppTabs
  defaultValue="members"
  tabs={[
    { value: "members", label: "Anggota", icon: <User />, content: <MemberList /> },
    { value: "projects", label: "Proyek", content: <ProjectList /> },
  ]}
/>`}
      >
        <AppTabs defaultValue="members" variant="line" tabs={TABS} />
      </DocExample>

      <DocExample
        title="2. Variant"
        description={
          <>
            Lima tampilan: <code>line</code> (default), <code>subtle</code>, <code>enclosed</code>, <code>outline</code>,
            dan <code>plain</code>.
          </>
        }
        code={`<AppTabs variant="line" tabs={tabs} />
<AppTabs variant="subtle" tabs={tabs} />
<AppTabs variant="enclosed" tabs={tabs} />
<AppTabs variant="outline" tabs={tabs} />
<AppTabs variant="plain" tabs={tabs} />`}
      >
        <Stack gap={5}>
          {VARIANTS.map((variant) => (
            <div key={variant}>
              <Text fontSize="xs" color="fg.muted" mb={1}>variant="{variant}"</Text>
              <AppTabs defaultValue="members" variant={variant} tabs={TABS} />
            </div>
          ))}
        </Stack>
      </DocExample>

      <DocExample
        title="3. Props"
        description="Ringkasan props AppTabs."
        code={`interface AppTabsProps {
  defaultValue?: string;     // tab yang aktif saat pertama dirender
  variant?: "line" | "subtle" | "enclosed" | "outline" | "plain";  // default "line"
  tabs: { value: string; label: string; icon?: ReactNode; content: ReactNode }[];
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li><code>AppTabs</code> saat ini tidak terkontrol. Pilihan tab tidak dikirim ke parent.</li>
          <li><code>value</code> setiap tab harus unik dalam satu daftar.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocPanelTabs;
