export interface DemoMember {
  name: string;
  role: string;
  bio: string;
  projects: number;
}

export const MEMBERS: DemoMember[] = [
  { name: "Rani Kusuma", role: "Desainer Produk", bio: "Merancang alur pembayaran dan menjaga konsistensi tampilan aplikasi.", projects: 12 },
  { name: "Dimas Pratama", role: "Frontend", bio: "Membangun komponen yang dipakai semua tim.", projects: 8 },
  { name: "Tika Ramadhani", role: "Manajer Proyek", bio: "Mengatur jadwal rilis dan memastikan semua orang tahu prioritasnya.", projects: 21 },
];

/** Hanya untuk membentuk skeleton. Panjang teksnya dibuat mirip data asli. */
export const SAMPLE_MEMBER: DemoMember = {
  name: "Nama anggota",
  role: "Jabatan panjang",
  bio: "Penjelasan singkat tentang pekerjaan anggota ini, kira-kira dua baris.",
  projects: 10,
};
