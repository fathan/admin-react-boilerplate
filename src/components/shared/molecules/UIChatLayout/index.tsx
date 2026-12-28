import type { ReactNode } from "react";

export interface UIChatLayoutProps {
  /** Daftar percakapan, biasanya `AppChatList`. */
  list: ReactNode;
  /** Percakapan yang terbuka, biasanya `AppChatRoom`. */
  children: ReactNode;
  /**
   * Panel di kanan, biasanya `AppChatProfile`. Isi hanya saat terbuka. Tampil berdampingan jika cukup lebar, menutupi
   * percakapan jika agak sempit, dan memenuhi wadah di HP.
   */
  detail?: ReactNode;
  /** Di tempat yang sempit hanya satu sisi yang tampil: `true` = percakapan, `false` = daftar. */
  isRoomOpen: boolean;
  /** Daftar hanya selebar avatar. Sesuaikan dengan `isCompact` di `AppChatList`. */
  isListCompact?: boolean;
  /** Tentukan tingginya di sini. Default: `"h-[38rem]"`. */
  className?: string;
}

/**
 * Molecule: daftar, percakapan, dan panel profil berdampingan. Mengikuti lebar wadahnya, bukan lebar layar,
 * jadi tetap benar saat sidebar aplikasi terbuka.
 */
const UIChatLayout = ({
  list,
  children,
  detail,
  isRoomOpen,
  isListCompact = false,
  className = "h-[38rem]",
}: UIChatLayoutProps) => (
  <div className={`w-full [container-type:inline-size] ${className}`}>
    <div className="relative flex h-full gap-3">
      <div
        className={`h-full w-full shrink-0 ${isListCompact ? "[@container_(min-width:44rem)]:w-20" : "[@container_(min-width:44rem)]:w-80"} ${
          isRoomOpen ? "hidden [@container_(min-width:44rem)]:block" : ""
        }`}
      >
        {list}
      </div>
      {/* `invisible`, bukan `hidden`: posisi gulir percakapan tidak hilang saat tertutup panel */}
      <div
        className={`h-full min-w-0 flex-1 ${isRoomOpen ? "" : "hidden [@container_(min-width:44rem)]:block"} ${
          detail ? "invisible [@container_(min-width:44rem)]:visible" : ""
        }`}
      >
        {children}
      </div>
      {detail && (
        <div className="absolute inset-0 z-10 [@container_(min-width:44rem)]:left-auto [@container_(min-width:44rem)]:w-72 [@container_(min-width:60rem)]:static [@container_(min-width:60rem)]:shrink-0">
          {detail}
        </div>
      )}
    </div>
  </div>
);

export default UIChatLayout;
