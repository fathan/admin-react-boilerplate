import type { ProvinceDatum } from "@/components/shared/organisms/AppIndonesiaMap";

import orders from "./orders.json";
import ordersSource from "./orders.json?raw";

/** Angka karangan untuk contoh. Papua Selatan, Tengah, dan Pegunungan sengaja tanpa data. */
export const ORDER_DATA: ProvinceDatum[] = orders;
/** Isi berkas yang sama, untuk ditampilkan di halaman dokumentasi. */
export const ORDER_JSON = ordersSource;

export const WAREHOUSE_COLOR = "#0F6BFF";
export const PLANNED_COLOR = "#F59E0B";

export const WAREHOUSE_DATA: ProvinceDatum[] = [
  ...["12", "31", "35", "73"].map((code) => ({
    code,
    color: WAREHOUSE_COLOR,
    details: [{ label: "Gudang", value: "Aktif" }],
  })),
  ...["16", "64", "91"].map((code) => ({
    code,
    color: PLANNED_COLOR,
    details: [{ label: "Gudang", value: "Rencana" }],
  })),
];
