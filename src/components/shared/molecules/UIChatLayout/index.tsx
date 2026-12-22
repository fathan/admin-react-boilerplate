import type { ReactNode } from "react";

export interface UIChatLayoutProps {
  /** Daftar percakapan, biasanya `AppChatList`. */
  list: ReactNode;
  /** Percakapan yang terbuka, biasanya `AppChatRoom`. */
  children: ReactNode;
  /** Di tempat yang sempit hanya satu sisi yang tampil: `true` = percakapan, `false` = daftar. */
  isRoomOpen: boolean;
  /** Daftar hanya selebar avatar. Sesuaikan dengan `isCompact` di `AppChatList`. */
  isListCompact?: boolean;
  /** Tentukan tingginya di sini. Default: `"h-[38rem]"`. */
  className?: string;
}

/**
 * Molecule: daftar dan percakapan berdampingan. Mengikuti lebar wadahnya, bukan lebar layar,
 * jadi tetap benar saat sidebar aplikasi terbuka.
 */
const UIChatLayout = ({
  list,
  children,
  isRoomOpen,
  isListCompact = false,
  className = "h-[38rem]",
}: UIChatLayoutProps) => (
  <div className={`w-full [container-type:inline-size] ${className}`}>
    <div className="flex h-full gap-3">
      <div
        className={`h-full w-full shrink-0 ${isListCompact ? "[@container_(min-width:44rem)]:w-20" : "[@container_(min-width:44rem)]:w-80"} ${
          isRoomOpen ? "hidden [@container_(min-width:44rem)]:block" : ""
        }`}
      >
        {list}
      </div>
      <div className={`h-full min-w-0 flex-1 ${isRoomOpen ? "" : "hidden [@container_(min-width:44rem)]:block"}`}>
        {children}
      </div>
    </div>
  </div>
);

export default UIChatLayout;
