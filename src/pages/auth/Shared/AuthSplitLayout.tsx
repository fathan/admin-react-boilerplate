import type { ReactNode } from "react";
import { Atom } from "lucide-react";

interface AuthSplitLayoutProps {
  /** Isi panel samping. Disembunyikan di bawah `lg`, jadi jangan taruh hal penting di sini. */
  aside: ReactNode;
  /** Default: `"left"`. */
  asideSide?: "left" | "right";
  asideClassName?: string;
  children: ReactNode;
}

/** Halaman auth dua kolom: form di satu sisi, panel visual di sisi lain. */
export const AuthSplitLayout = ({
  aside,
  asideSide = "left",
  asideClassName = "",
  children,
}: AuthSplitLayoutProps) => (
  <div className="grid min-h-screen w-full lg:grid-cols-2">
    <main className="flex min-w-0 flex-col px-6 py-8 sm:px-10">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-digital-blue-500 text-white">
          <Atom className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="font-bold text-gray-900 dark:text-white">React.js CMS</span>
      </div>

      <div className="flex flex-1 items-center justify-center py-12">
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </main>

    {/* Ditulis setelah form supaya urutan Tab dimulai dari form */}
    <aside
      className={`relative hidden min-w-0 overflow-hidden lg:block ${
        asideSide === "left" ? "order-first" : ""
      } ${asideClassName}`}
    >
      {aside}
    </aside>
  </div>
);
