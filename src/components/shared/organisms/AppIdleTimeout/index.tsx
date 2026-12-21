import type { ReactNode } from "react";
import { Button, Flex } from "@chakra-ui/react";

import BaseCountdown from "@/components/shared/atoms/BaseCountdown";
import BaseText from "@/components/shared/atoms/BaseText";
import UIModalStatusIcon from "@/components/shared/molecules/UIModalStatusIcon";
import { AppModal } from "@/components/shared/organisms/AppModal";
import { toaster } from "@/components/ui/toaster";
import { endSession } from "@/hooks/shared/useConfirmLogout";

import { useIdleTimer, type IdleTimer, type UseIdleTimerOptions } from "./useIdleTimer";

export interface AppIdleTimeoutProps extends Omit<UseIdleTimerOptions, "timeout" | "promptBefore" | "onIdle"> {
  /** Lama tidak aktif sampai logout, dalam detik. Default: 15 menit. */
  timeout?: number;
  /** Dialog peringatan muncul sekian detik sebelum logout. Default: `60`. */
  promptBefore?: number;
  /**
   * Dipanggil saat waktu habis atau "Keluar sekarang" diklik. Default: akhiri sesi di server dan browser,
   * lalu tampilkan toast. `ProtectedRoute` mengarahkan ke halaman login setelah sesi berakhir.
   */
  onIdle?: () => void;
  /** Default: "Sesi akan berakhir". */
  title?: ReactNode;
  /** Default: penjelasan bahwa pengguna tidak aktif. */
  description?: ReactNode;
  /** Default: "Tetap masuk". */
  stayText?: string;
  /** Default: "Keluar sekarang". */
  logoutText?: string;
  /** Hitung mundur berwarna merah pada sekian detik terakhir. Default: `10`. */
  urgentThreshold?: number;
  /** Isi tambahan di dialog. Menerima status timer, mis. untuk menyimpan draf sebelum keluar. */
  children?: (timer: IdleTimer) => ReactNode;
}

const DEFAULT_TIMEOUT = 15 * 60;

const defaultOnIdle = () => {
  endSession();
  toaster.create({
    type: "info",
    title: "Sesi berakhir",
    description: "Anda keluar otomatis karena tidak aktif. Silakan masuk kembali.",
  });
};

/**
 * Organism logout otomatis: memantau aktivitas pengguna, menampilkan dialog peringatan dengan hitung mundur,
 * lalu mengakhiri sesi jika tidak ada respons. Aktivitas di tab lain ikut dihitung.
 * Pasang sekali di layout halaman yang butuh login.
 */
const AppIdleTimeout = ({
  timeout = DEFAULT_TIMEOUT,
  promptBefore = 60,
  onIdle = defaultOnIdle,
  title = "Sesi akan berakhir",
  description = "Anda tidak aktif cukup lama. Demi keamanan, Anda akan keluar otomatis dalam:",
  stayText = "Tetap masuk",
  logoutText = "Keluar sekarang",
  urgentThreshold = 10,
  children,
  ...options
}: AppIdleTimeoutProps) => {
  const timer = useIdleTimer({ ...options, timeout, promptBefore, onIdle });
  const { isPrompted, idleAt, reset, idleNow } = timer;

  return (
    <AppModal
      open={isPrompted}
      // Menutup dialog (Esc) sama dengan memilih tetap masuk.
      onOpenChange={(open) => {
        if (!open) reset();
      }}
      size="sm"
      showCloseButton={false}
      closeOnInteractOutside={false}
      title={
        <Flex as="span" align="center" gap={3}>
          <UIModalStatusIcon tone="warning" />
          <span>{title}</span>
        </Flex>
      }
      footer={
        <>
          <Button variant="ghost" onClick={idleNow}>
            {logoutText}
          </Button>
          <Button colorPalette="orange" onClick={reset}>
            {stayText}
          </Button>
        </>
      }
    >
      <Flex direction="column" align="center" gap={3} textAlign="center">
        <BaseText display="block" fontSize="sm" color="gray.500">
          {description}
        </BaseText>
        {idleAt !== null && (
          <BaseCountdown
            target={idleAt}
            format="mm:ss"
            urgentThreshold={urgentThreshold}
            fontSize="4xl"
            fontWeight="bold"
          />
        )}
        {children?.(timer)}
      </Flex>
    </AppModal>
  );
};

export default AppIdleTimeout;
