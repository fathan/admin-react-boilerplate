import type { ReactNode } from "react";
import { Box, Button, QrCode, Stack, Text, type QrCodeRootProps } from "@chakra-ui/react";
import { LuDownload } from "react-icons/lu";

export type BaseQrCodeErrorCorrection = "L" | "M" | "Q" | "H";

export interface BaseQrCodeProps {
  /** Teks atau URL yang disimpan di QR. */
  value: string;
  /** `2xs` (40px) sampai `2xl` (240px), atau `full`. Default: `"lg"`. */
  size?: QrCodeRootProps["size"];
  /** Warna pola dalam format CSS, mis. `"#1d4ed8"`. Harus gelap supaya bisa dipindai. Default: `"#000000"`. */
  color?: string;
  /** Warna latar dalam format CSS. Harus terang supaya bisa dipindai. Default: `"#ffffff"`. */
  backgroundColor?: string;
  /** Logo di tengah QR. */
  logo?: ReactNode;
  /**
   * Bagian yang boleh rusak/tertutup: `L` 7%, `M` 15%, `Q` 25%, `H` 30%.
   * Makin tinggi, makin sedikit data yang muat. Default: `"H"` jika ada `logo`, selain itu `"M"`.
   */
  errorCorrection?: BaseQrCodeErrorCorrection;
  /** Jika diisi, tombol unduh tampil. Ekstensinya menentukan format: `.png`, `.jpg`, atau `.svg`. */
  downloadFileName?: string;
  /** Default: `"Unduh QR"`. */
  downloadLabel?: string;
  /** Nama gambar untuk pembaca layar. Default: `"QR code"`. */
  ariaLabel?: string;
}

/** Kapasitas QR terbesar (versi 40) dalam byte. */
const MAX_BYTES: Record<BaseQrCodeErrorCorrection, number> = { L: 2953, M: 2331, Q: 1663, H: 1273 };

const getImageType = (fileName: string) => {
  if (/\.svg$/i.test(fileName)) return "image/svg+xml";
  return /\.jpe?g$/i.test(fileName) ? "image/jpeg" : "image/png";
};

/** Atom pembuat QR code dari teks atau URL, dengan logo dan tombol unduh opsional. */
const BaseQrCode = ({
  value,
  size = "lg",
  color = "#000000",
  backgroundColor = "#ffffff",
  logo,
  errorCorrection = logo ? "H" : "M",
  downloadFileName,
  downloadLabel = "Unduh QR",
  ariaLabel = "QR code",
}: BaseQrCodeProps) => {
  if (new TextEncoder().encode(value).length > MAX_BYTES[errorCorrection]) {
    return (
      <Text color="fg.error" textStyle="sm">
        Data terlalu panjang untuk QR code
      </Text>
    );
  }

  return (
    <QrCode.Root value={value} size={size} encoding={{ ecc: errorCorrection, border: 4 }}>
      <Stack align="center" gap={3}>
        <Box position="relative">
          {/* Warna lewat `style` supaya ikut tersimpan di gambar unduhan */}
          <QrCode.Frame role="img" aria-label={ariaLabel} rounded="md" style={{ background: backgroundColor }}>
            <QrCode.Pattern style={{ fill: color }} />
          </QrCode.Frame>
          {logo && <QrCode.Overlay style={{ background: backgroundColor }}>{logo}</QrCode.Overlay>}
        </Box>
        {downloadFileName && (
          <QrCode.DownloadTrigger asChild fileName={downloadFileName} mimeType={getImageType(downloadFileName)}>
            <Button size="sm" variant="outline">
              <LuDownload />
              {downloadLabel}
            </Button>
          </QrCode.DownloadTrigger>
        )}
      </Stack>
    </QrCode.Root>
  );
};

export default BaseQrCode;
