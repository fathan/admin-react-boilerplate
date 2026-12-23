import { useState } from "react";
import { Stack, Text } from "@chakra-ui/react";
import { Bell, LogOut, User } from "lucide-react";

import BaseIconButton from "@/components/shared/atoms/BaseIconButton";
import UISearchField from "@/components/shared/molecules/UISearchField";
import type { UIMenuEntry } from "@/components/shared/molecules/UIMenu";
import AppNavbar from "@/components/shared/organisms/AppNavbar";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const USER_MENU: UIMenuEntry[] = [
  { value: "profile", label: "Profil", icon: <User className="h-4 w-4" /> },
  { type: "separator" },
  { value: "logout", label: "Keluar", icon: <LogOut className="h-4 w-4" />, danger: true },
];

const DocPanelNavbar = () => {
  const [menuClicks, setMenuClicks] = useState(0);
  const [lastAccountAction, setLastAccountAction] = useState("-");

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Navbar lengkap"
        description={
          <>
            Navbar punya judul, tombol menu, slot pencarian, slot aksi, dan menu akun. Klik ikon menu atau pilih item
            di menu akun untuk melihat hasilnya.
          </>
        }
        code={`import AppNavbar from "@/components/shared/organisms/AppNavbar";

<AppNavbar
  title="Dashboard"
  onMenuClick={toggleSidebar}
  search={<UISearchField placeholder="Cari..." onSearch={setKeyword} />}
  actions={<BaseIconButton ariaLabel="Notifikasi" icon={<Bell />} />}
  user={{ name: "Budi Santoso", email: "budi@example.com" }}
  userMenuItems={userMenu}
  onUserMenuSelect={handleUserMenu}
/>`}
      >
        <Stack gap={3}>
          <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-white/10">
            <AppNavbar
              title="Dashboard"
              onMenuClick={() => setMenuClicks((n) => n + 1)}
              search={<UISearchField placeholder="Cari di dashboard..." onSearch={() => undefined} />}
              actions={<BaseIconButton ariaLabel="Notifikasi" variant="ghost" icon={<Bell className="h-5 w-5" />} />}
              user={{ name: "Budi Santoso", email: "budi@example.com" }}
              userMenuItems={USER_MENU}
              onUserMenuSelect={setLastAccountAction}
            />
          </div>
          <Text fontSize="sm" color="fg.muted">
            Tombol menu diklik {menuClicks} kali. Aksi akun terakhir: <code>{lastAccountAction}</code>
          </Text>
        </Stack>
      </DocExample>

      <DocExample
        title="2. Tanpa menu dan tanpa pengguna"
        description="Semua bagian bersifat opsional. Navbar sederhana cukup dengan judul."
        code={`<AppNavbar title="Pengaturan" />`}
      >
        <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-white/10">
          <AppNavbar title="Pengaturan" />
        </div>
      </DocExample>

      <DocExample
        title="3. Props"
        description="Ringkasan props AppNavbar."
        code={`interface AppNavbarProps {
  title?: ReactNode;
  onMenuClick?: () => void;     // menampilkan tombol hamburger
  search?: ReactNode;           // slot pencarian
  actions?: ReactNode;          // slot tombol kanan, mis. notifikasi
  user?: { name: string; email?: string; src?: string };
  userMenuItems?: UIMenuEntry[];
  onUserMenuSelect?: (value: string) => void;
  className?: string;
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li><code>search</code> dan <code>actions</code> menerima elemen apa pun, jadi bisa diisi komponen lain.</li>
          <li>Avatar pengguna otomatis menampilkan inisial jika <code>src</code> kosong.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocPanelNavbar;
