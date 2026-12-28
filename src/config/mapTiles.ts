/** Sumber gambar peta (tile) untuk komponen Leaflet. */
export interface MapTile {
  /** Alamat dengan `{z}`, `{x}`, dan `{y}`. */
  url: string;
  /** Wajib ditampilkan sesuai lisensi penyedianya. Boleh berisi HTML. */
  attribution: string;
  maxZoom: number;
  /** Gelapkan gambarnya di mode gelap. Jangan dipakai untuk citra satelit. */
  hasDarkMode?: boolean;
}

const OSM_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

/**
 * Keduanya server komunitas, cocok untuk development dan pemakaian ringan. Untuk production dengan banyak
 * pengunjung, ganti dengan penyedia berbayar atau server sendiri.
 */
export const MAP_TILES = {
  street: {
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: OSM_ATTRIBUTION,
    maxZoom: 19,
    hasDarkMode: true,
  },
  topographic: {
    url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
    attribution: `${OSM_ATTRIBUTION}, &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (CC-BY-SA)`,
    maxZoom: 17,
    hasDarkMode: true,
  },
} satisfies Record<string, MapTile>;
