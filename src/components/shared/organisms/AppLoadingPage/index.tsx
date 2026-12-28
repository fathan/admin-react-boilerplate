import { useEffect, useState, type ReactNode } from "react";
import { Spinner } from "@chakra-ui/react";
import { Atom } from "lucide-react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseLoadingDots from "@/components/shared/atoms/BaseLoadingDots";

export interface AppLoadingPageProps {
  /** Default: `"spinner"`. */
  variant?: "spinner" | "dots" | "logo";
  /** Default: `"Memuat halaman"`. */
  title?: string;
  description?: ReactNode;
  /** Logo untuk varian `logo`. Default: logo aplikasi. */
  logo?: ReactNode;
  /** Kemajuan 0 sampai 100. Kosongkan jika tidak diketahui. */
  progress?: number;
  /** Menutupi seluruh layar. `false` untuk mengisi satu bagian halaman saja. Default: `true`. */
  isFullScreen?: boolean;
  /** Jeda sebelum tampil dalam milidetik, supaya tidak berkedip saat datanya cepat siap. Default: `150`. */
  delay?: number;
  /** Tampilkan `slowText` setelah sekian milidetik. Kosong berarti tidak pernah. */
  slowAfter?: number;
  slowText?: string;
  /** Tombol "Coba lagi" yang muncul bersama `slowText`. */
  onRetry?: () => void;
  className?: string;
}

const DefaultLogo = () => (
  <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-digital-blue-500 text-white">
    <Atom className="h-9 w-9" />
  </span>
);

const INDICATORS: Record<NonNullable<AppLoadingPageProps["variant"]>, (logo: ReactNode) => ReactNode> = {
  spinner: () => <Spinner size="xl" color="primary.500" borderWidth="3px" />,
  dots: () => <BaseLoadingDots size="lg" className="text-digital-blue-500" />,
  logo: (logo) => <div className="loading-page-logo">{logo ?? <DefaultLogo />}</div>,
};

/** Organism: tampilan saat aplikasi, halaman, atau proses panjang sedang disiapkan. */
const AppLoadingPage = ({
  variant = "spinner",
  title = "Memuat halaman",
  description,
  logo,
  progress,
  isFullScreen = true,
  delay = 150,
  slowAfter,
  slowText = "Prosesnya lebih lama dari biasanya. Periksa koneksi internetmu.",
  onRetry,
  className = "",
}: AppLoadingPageProps) => {
  const [isSlow, setIsSlow] = useState(false);
  const percentage = progress === undefined ? undefined : Math.round(Math.min(Math.max(progress, 0), 100));

  useEffect(() => {
    setIsSlow(false);
    if (slowAfter === undefined) return;
    const timer = setTimeout(() => setIsSlow(true), slowAfter);
    return () => clearTimeout(timer);
  }, [slowAfter]);

  return (
    <div
      className={`flex flex-col items-center justify-center gap-6 px-6 text-center ${
        isFullScreen ? "fixed inset-0 z-[1500] bg-gray-50 dark:bg-dark-page" : "min-h-80 w-full py-10"
      } ${className}`}
    >
      <div className="loading-page-content flex flex-col items-center gap-6" style={{ animationDelay: `${delay}ms` }}>
        <div aria-hidden="true" className="flex h-16 items-center">
          {INDICATORS[variant](logo)}
        </div>

        <div role="status" className="max-w-sm">
          <p className="font-medium text-gray-900 dark:text-white">{title}</p>
          {description && <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{description}</p>}
          {isSlow && <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">{slowText}</p>}
        </div>

        {percentage !== undefined && (
          <div className="flex w-64 max-w-full items-center gap-3">
            <div
              role="progressbar"
              aria-label={title}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percentage}
              className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-200 dark:bg-white/15"
            >
              <div
                className="h-full rounded-full bg-digital-blue-500 transition-[width] duration-300 motion-reduce:transition-none"
                style={{ width: `${percentage}%` }}
              />
            </div>
            <span aria-hidden="true" className="w-10 text-right text-sm tabular-nums text-gray-600 dark:text-gray-400">
              {percentage}%
            </span>
          </div>
        )}

        {isSlow && onRetry && (
          <BaseButton size="sm" variant="outline" onClick={onRetry}>
            Coba lagi
          </BaseButton>
        )}
      </div>
    </div>
  );
};

export default AppLoadingPage;
