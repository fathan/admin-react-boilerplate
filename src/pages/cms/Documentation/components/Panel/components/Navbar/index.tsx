import { useState } from "react";
import { Card, Stack } from "@chakra-ui/react";
import { Bell, LogOut, User } from "lucide-react";

import BaseIconButton from "@/components/shared/atoms/BaseIconButton";
import AppNavbar from "@/components/shared/organisms/AppNavbar";
import UISearchField from "@/components/shared/molecules/UISearchField";
import type { UIMenuEntry } from "@/components/shared/molecules/UIMenu";

const userMenuItems: UIMenuEntry[] = [
  { value: "profile", label: "Profil", icon: <User className="w-4 h-4" /> },
  { type: "separator" },
  { value: "logout", label: "Keluar", icon: <LogOut className="w-4 h-4" />, danger: true },
];

const usageSnippet = `import AppNavbar from "@/components/shared/organisms/AppNavbar";

<AppNavbar
  title="Dashboard"
  onMenuClick={toggleSidebar}
  search={<UISearchField onSearch={setKeyword} />}
  actions={<BaseIconButton ariaLabel="Notifikasi" icon={<Bell />} />}
  user={{ name: "Budi Santoso", email: "budi@example.com" }}
  userMenuItems={[{ value: "logout", label: "Keluar" }]}
  onUserMenuSelect={handleUserMenu}
/>`;

const DocPanelNavbar = () => {
  const [lastAction, setLastAction] = useState("-");
  const [menuOpened, setMenuOpened] = useState(0);

  return (
    <Stack gap={4}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Navbar lengkap</Card.Title>
        </Card.Header>
        <Card.Body>
          <div className="overflow-hidden rounded-lg border border-gray-200">
            <AppNavbar
              title="Dashboard"
              onMenuClick={() => setMenuOpened((n) => n + 1)}
              search={<UISearchField placeholder="Cari di dashboard..." onSearch={() => {}} />}
              actions={
                <BaseIconButton ariaLabel="Notifikasi" variant="ghost" icon={<Bell className="w-5 h-5" />} />
              }
              user={{ name: "Budi Santoso", email: "budi@example.com" }}
              userMenuItems={userMenuItems}
              onUserMenuSelect={setLastAction}
            />
          </div>
          <p className="mt-3 text-sm text-gray-500">
            Tombol menu diklik {menuOpened} kali. Aksi akun terakhir: <code>{lastAction}</code>
          </p>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Penggunaan</Card.Title>
        </Card.Header>
        <Card.Body>
          <pre className="bg-gray-100 rounded-lg p-4 text-sm overflow-x-auto"><code>{usageSnippet}</code></pre>
          <ul className="mt-3 list-disc pl-5 text-sm text-gray-700">
            <li><code>title</code>: judul di sisi kiri.</li>
            <li><code>onMenuClick</code>: menampilkan tombol hamburger (mis. untuk membuka sidebar).</li>
            <li><code>search</code> dan <code>actions</code>: slot bebas, mis. UISearchField dan tombol notifikasi.</li>
            <li><code>user</code>, <code>userMenuItems</code>, <code>onUserMenuSelect</code>: avatar dan menu akun.</li>
          </ul>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default DocPanelNavbar;
