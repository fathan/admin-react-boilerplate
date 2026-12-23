import { useState } from "react";
import { Stack } from "@chakra-ui/react";
import { BarChart3, CalendarDays, LayoutDashboard, Users } from "lucide-react";

import AppSidebar, { type AppSidebarSection } from "@/components/shared/organisms/AppSidebar";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

// Path relatif terhadap halaman dokumentasi ini, sehingga contoh tetap berada di dalam dokumentasi.
const SECTIONS: AppSidebarSection[] = [
  {
    title: "Menu",
    items: [
      { label: "Accordion", to: "../accordion", icon: <LayoutDashboard className="h-4 w-4" /> },
      { label: "Card", to: "../card", icon: <BarChart3 className="h-4 w-4" />, badge: "3" },
      { label: "Tabs", to: "../tabs", icon: <Users className="h-4 w-4" /> },
      { label: "Calendar", to: "../calendar", icon: <CalendarDays className="h-4 w-4" /> },
    ],
  },
];

const DocPanelSidebar = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>AppSidebar</code> menampilkan navigasi admin yang dikelompokkan per bagian. Item aktif ditandai otomatis
            lewat <code>NavLink</code> dari react-router. Klik item di bawah untuk pindah halaman dokumentasi.
          </>
        }
        code={`import AppSidebar from "@/components/shared/organisms/AppSidebar";

<AppSidebar
  sections={[
    {
      title: "Menu",
      items: [
        { label: "Dashboard", to: "/cms/dashboard", icon: <LayoutDashboard /> },
        { label: "Pengguna", to: "/cms/users", badge: "3" },
      ],
    },
  ]}
  header={<Logo />}
/>`}
      >
        <div className="h-[420px] overflow-hidden rounded-lg border border-gray-200 dark:border-white/10">
          <AppSidebar
            sections={SECTIONS}
            header={<span className="font-semibold text-gray-900 dark:text-gray-100">Admin</span>}
            collapsed={collapsed}
            onCollapsedChange={setCollapsed}
          />
        </div>
      </DocExample>

      <DocExample
        title="2. Mode ringkas (collapsed)"
        description={
          <>
            <code>collapsed</code> dan <code>onCollapsedChange</code> mengubah sidebar menjadi hanya ikon. Tombol di
            header mengendalikannya.
          </>
        }
        code={`const [collapsed, setCollapsed] = useState(false);

<AppSidebar sections={sections} collapsed={collapsed} onCollapsedChange={setCollapsed} />`}
      >
        <div className="h-[260px] overflow-hidden rounded-lg border border-gray-200 dark:border-white/10">
          <AppSidebar sections={SECTIONS} collapsed onCollapsedChange={() => undefined} />
        </div>
      </DocExample>

      <DocExample
        title="3. Props"
        description="Ringkasan props AppSidebar."
        code={`interface AppSidebarItem {
  label: string;
  to: string;           // path tujuan
  icon?: ReactNode;
  badge?: ReactNode;    // mis. jumlah notifikasi
  end?: boolean;        // true = aktif hanya jika path persis sama
}

interface AppSidebarProps {
  sections: { title?: string; items: AppSidebarItem[] }[];
  header?: ReactNode;
  footer?: ReactNode;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  className?: string;
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Membutuhkan <code>Router</code> karena memakai <code>NavLink</code>. Tanpa router, komponen tidak akan berjalan.</li>
          <li>Gunakan <code>end</code> untuk item induk seperti "/cms" agar tidak aktif untuk semua sub-halaman.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocPanelSidebar;
