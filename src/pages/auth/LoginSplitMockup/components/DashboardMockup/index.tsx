import { FileText, Image, LayoutDashboard, MessageSquare, Users } from "lucide-react";

const NAV = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Artikel", icon: FileText },
  { label: "Media", icon: Image },
  { label: "Komentar", icon: MessageSquare },
  { label: "Pengguna", icon: Users },
];

const STATS = [
  { label: "Artikel terbit", value: "128" },
  { label: "Menunggu tinjauan", value: "6" },
  { label: "Komentar baru", value: "23" },
];

const CHART = [34, 48, 41, 60, 52, 74, 66, 90, 72, 84, 78, 96];

const POSTS = [
  { title: "Panduan pengguna baru", status: "Terbit", tone: "bg-green-100 text-green-800" },
  { title: "Catatan rilis versi 2.4", status: "Terjadwal", tone: "bg-digital-blue-100 text-digital-blue-700" },
  { title: "Rangkuman bulan ini", status: "Draf", tone: "bg-gray-200 text-gray-700" },
  { title: "Tips menulis judul", status: "Draf", tone: "bg-gray-200 text-gray-700" },
];

/** Tiruan dashboard dengan data contoh. Murni gambar, jadi disembunyikan dari screen reader. */
const DashboardMockup = () => (
  <div
    aria-hidden="true"
    className="absolute left-0 top-0 flex h-[44rem] w-[60rem] select-none overflow-hidden rounded-tl-2xl border border-digital-blue-200 bg-white text-gray-900 shadow-2xl shadow-digital-blue-900/20 dark:border-white/10"
  >
    <div className="w-44 shrink-0 border-r border-gray-200 bg-gray-50 p-4">
      <div className="mb-6 h-7 w-7 rounded-lg bg-digital-blue-500" />
      {NAV.map(({ label, icon: Icon }, index) => (
        <div
          key={label}
          className={`mb-1 flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm ${
            index === 0 ? "bg-digital-blue-100 font-medium text-digital-blue-700" : "text-gray-600"
          }`}
        >
          <Icon className="h-4 w-4" />
          {label}
        </div>
      ))}
    </div>

    <div className="flex-1 p-6">
      <p className="text-lg font-semibold">Dashboard</p>

      <div className="mt-5 grid grid-cols-3 gap-4">
        {STATS.map(({ label, value }) => (
          <div key={label} className="rounded-xl border border-gray-200 p-4">
            <p className="text-2xl font-semibold tabular-nums">{value}</p>
            <p className="mt-1 text-sm text-gray-500">{label}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-xl border border-gray-200 p-4">
        <p className="text-sm font-medium">Kunjungan per bulan</p>
        <div className="mt-4 flex h-32 items-end gap-3">
          {CHART.map((value, index) => (
            <div
              key={index}
              className={`flex-1 rounded-t ${index === 7 ? "bg-brand-500" : "bg-digital-blue-300"}`}
              style={{ height: `${value}%` }}
            />
          ))}
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-gray-200 px-4 py-2">
        {POSTS.map(({ title, status, tone }) => (
          <div key={title} className="flex items-center gap-4 border-b border-gray-100 py-3 text-sm last:border-0">
            <span className={`w-20 rounded-full px-2 py-0.5 text-center text-xs font-medium ${tone}`}>{status}</span>
            <span className="font-medium">{title}</span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default DashboardMockup;
