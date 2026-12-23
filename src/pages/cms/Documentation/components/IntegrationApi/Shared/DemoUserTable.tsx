import type { ReactNode } from "react";

import { UserRoleBadge, UserStatusBadge } from "@/pages/cms/Users/components/UserBadges";
import type { User } from "@/types/user.types";

type DemoUserTableProps = {
  users: User[];
  /** Kolom paling kiri, misalnya checkbox. */
  renderLeading?: (user: User) => ReactNode;
  /** Kolom paling kanan, misalnya tombol aksi. */
  renderActions?: (user: User) => ReactNode;
  /** Redupkan isi tabel, misalnya saat data halaman berikutnya sedang dimuat. */
  dimmed?: boolean;
  emptyText?: string;
};

/** Tabel user sederhana untuk demo. Di halaman sungguhan pakai `AppDataTable`. */
export const DemoUserTable = ({
  users,
  renderLeading,
  renderActions,
  dimmed = false,
  emptyText = "Tidak ada data.",
}: DemoUserTableProps) => (
  <div className="overflow-x-auto rounded-lg border dark:border-white/10">
    <table className={`w-full text-left text-sm transition-opacity ${dimmed ? "opacity-50" : ""}`}>
      <thead className="bg-gray-50 text-gray-500 dark:text-gray-400 dark:bg-white/5">
        <tr>
          {renderLeading && <th className="w-10 px-3 py-2" aria-label="Pilih" />}
          <th className="px-3 py-2 font-medium">ID</th>
          <th className="px-3 py-2 font-medium">Nama</th>
          <th className="px-3 py-2 font-medium">Email</th>
          <th className="px-3 py-2 font-medium">Role</th>
          <th className="px-3 py-2 font-medium">Status</th>
          {renderActions && <th className="px-3 py-2 text-right font-medium">Aksi</th>}
        </tr>
      </thead>
      <tbody>
        {users.length === 0 ? (
          <tr>
            <td className="px-3 py-6 text-center text-gray-500 dark:text-gray-400" colSpan={7}>
              {emptyText}
            </td>
          </tr>
        ) : (
          users.map((user) => (
            <tr key={user.id} className="border-t dark:border-white/10">
              {renderLeading && <td className="px-3 py-2">{renderLeading(user)}</td>}
              <td className="px-3 py-2 tabular-nums text-gray-500 dark:text-gray-400">{user.id}</td>
              <td className="px-3 py-2 font-medium">{user.name}</td>
              <td className="px-3 py-2">{user.email}</td>
              <td className="px-3 py-2">
                <UserRoleBadge role={user.role} />
              </td>
              <td className="px-3 py-2">
                <UserStatusBadge status={user.status} />
              </td>
              {renderActions && <td className="px-3 py-2 text-right">{renderActions(user)}</td>}
            </tr>
          ))
        )}
      </tbody>
    </table>
  </div>
);
