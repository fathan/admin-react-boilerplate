import { useState } from "react";
import { Card, Stack } from "@chakra-ui/react";
import { BarChart3, CalendarDays, LayoutDashboard, Users } from "lucide-react";

import AppSidebar, { type AppSidebarSection } from "@/components/shared/organisms/AppSidebar";

// Path relatif terhadap halaman dokumentasi ini, sehingga contoh tetap berada di dalam dokumentasi.
const sections: AppSidebarSection[] = [
  {
    title: "Menu",
    items: [
      { label: "Accordion", to: "../accordion", icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: "Card", to: "../card", icon: <BarChart3 className="w-4 h-4" />, badge: "3" },
      { label: "Tabs", to: "../tabs", icon: <Users className="w-4 h-4" /> },
      { label: "Calendar", to: "../calendar", icon: <CalendarDays className="w-4 h-4" /> },
    ],
  },
];

const usageSnippet = `import AppSidebar from "@/components/shared/organisms/AppSidebar";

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
  collapsed={collapsed}
  onCollapsedChange={setCollapsed}
/>`;

const DocPanelSidebar = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <Stack gap={4}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Sidebar (klik item untuk pindah halaman dokumentasi)</Card.Title>
        </Card.Header>
        <Card.Body>
          <div className="h-[420px] overflow-hidden rounded-lg border border-gray-200">
            <AppSidebar
              sections={sections}
              header={<span className="font-semibold text-gray-900">Admin</span>}
              collapsed={collapsed}
              onCollapsedChange={setCollapsed}
            />
          </div>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Penggunaan</Card.Title>
        </Card.Header>
        <Card.Body>
          <pre className="bg-gray-100 rounded-lg p-4 text-sm overflow-x-auto"><code>{usageSnippet}</code></pre>
          <ul className="mt-3 list-disc pl-5 text-sm text-gray-700">
            <li><code>sections</code>: kelompok menu {"{ title?, items: { label, to, icon?, badge?, end? }[] }"}.</li>
            <li><code>header</code> / <code>footer</code>: slot atas dan bawah sidebar.</li>
            <li><code>collapsed</code> + <code>onCollapsedChange</code>: mode hanya ikon.</li>
            <li>Membutuhkan <code>Router</code> karena memakai <code>NavLink</code> dari react-router.</li>
          </ul>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default DocPanelSidebar;
