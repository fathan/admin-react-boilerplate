import { useEffect, useRef, useState } from "react";
import { LocateFixed } from "lucide-react";

import BaseIconButton from "@/components/shared/atoms/BaseIconButton";
import BaseLeafletCircle from "@/components/shared/atoms/BaseLeafletCircle";
import BaseLeafletMarker from "@/components/shared/atoms/BaseLeafletMarker";
import { useLeafletMap } from "@/hooks/shared/useLeaflet";
import type { MapPosition } from "@/utils/leaflet.utils";

export interface UserLocation {
  position: MapPosition;
  /** Perkiraan jarak meleset, dalam meter. */
  accuracy: number;
}

export interface UILeafletUserLocationProps {
  /** Dipanggil setelah lokasinya ditemukan. */
  onLocate?: (location: UserLocation) => void;
  /** Zoom saat berpindah ke lokasi user. Default: `16`. */
  zoom?: number;
}

const UNSUPPORTED = "Browser ini tidak mendukung lokasi.";
const ERROR_MESSAGES: Record<number, string> = {
  1: "Izin lokasi ditolak. Aktifkan lewat pengaturan browser.",
  2: "Lokasi tidak ditemukan. Pastikan layanan lokasi perangkat aktif.",
  3: "Pencarian lokasi terlalu lama. Coba lagi.",
};

/**
 * Molecule: tombol untuk menampilkan lokasi user beserta lingkaran akurasinya. Izin baru diminta setelah
 * tombolnya diklik. Browser hanya mengizinkannya di HTTPS dan localhost.
 */
const UILeafletUserLocation = ({ onLocate, zoom = 16 }: UILeafletUserLocationProps) => {
  const map = useLeafletMap();
  const [location, setLocation] = useState<UserLocation | null>(null);
  const [error, setError] = useState("");
  const [isLocating, setIsLocating] = useState(false);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const locate = () => {
    if (!navigator.geolocation) {
      setError(UNSUPPORTED);
      return;
    }
    setError("");
    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (!isMounted.current) return;
        const found: UserLocation = { position: [coords.latitude, coords.longitude], accuracy: coords.accuracy };
        setIsLocating(false);
        setLocation(found);
        map.setView(found.position, zoom);
        onLocate?.(found);
      },
      ({ code }) => {
        if (!isMounted.current) return;
        setIsLocating(false);
        setError(ERROR_MESSAGES[code] ?? ERROR_MESSAGES[2]!);
      },
      { enableHighAccuracy: true, timeout: 10_000 }
    );
  };

  return (
    <>
      {location && (
        <>
          <BaseLeafletCircle label="Akurasi lokasi" center={location.position} radius={location.accuracy} weight={1} />
          <BaseLeafletMarker
            position={location.position}
            label="Lokasi Anda"
            iconSize={[20, 20]}
            iconAnchor="center"
            icon={<span className="block h-5 w-5 rounded-full border-[3px] border-white bg-digital-blue-500 shadow-md" />}
          />
        </>
      )}

      <div className="absolute bottom-6 left-3 right-3 z-[1000] flex items-center gap-2">
        <BaseIconButton
          ariaLabel="Tampilkan lokasi saya"
          title="Lokasi saya"
          size="sm"
          variant="outline"
          loading={isLocating}
          icon={<LocateFixed className="h-4 w-4" />}
          onClick={locate}
          className="bg-white shadow dark:bg-dark-raised"
        />
        <p
          role="status"
          className="rounded-md bg-white px-3 py-2 text-xs text-red-700 shadow empty:hidden dark:bg-dark-raised dark:text-red-300"
        >
          {error}
        </p>
      </div>
    </>
  );
};

export default UILeafletUserLocation;
