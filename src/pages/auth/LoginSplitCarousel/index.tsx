import type { ReactNode } from "react";
import { CalendarClock, Check, Minus } from "lucide-react";

import UICarousel from "@/components/shared/molecules/UICarousel";
import { AuthSplitLayout } from "@/pages/auth/Shared/AuthSplitLayout";
import { LoginForm } from "@/pages/auth/Shared/LoginForm";

const SCHEDULE = [
  { title: "Panduan pengguna baru", time: "Hari ini, 14.00" },
  { title: "Catatan rilis versi 2.4", time: "Besok, 09.00" },
  { title: "Rangkuman bulan ini", time: "Jumat, 16.30" },
];

const VISITS = [42, 58, 50, 71, 64, 88, 79];
const DAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

const PERMISSIONS = [
  { label: "Menulis artikel", editor: true, viewer: false },
  { label: "Melihat laporan", editor: true, viewer: true },
  { label: "Mengatur pengguna", editor: false, viewer: false },
];

const Mark = ({ isAllowed }: { isAllowed: boolean }) =>
  isAllowed ? <Check className="mx-auto h-4 w-4 text-digital-blue-600" /> : <Minus className="mx-auto h-4 w-4 text-gray-400" />;

/** Gambar kecil dari fiturnya, lalu satu kalimat penjelasan. */
const Slide = ({ title, text, children }: { title: string; text: string; children: ReactNode }) => (
  <div className="flex h-full flex-col justify-center px-2">
    <div aria-hidden="true" className="flex h-64 flex-col justify-center rounded-2xl bg-white p-6 text-gray-900">
      {children}
    </div>
    <h2 className="mt-10 text-3xl font-semibold leading-tight tracking-tight">{title}</h2>
    <p className="mt-3 max-w-md text-digital-blue-100">{text}</p>
  </div>
);

export default function LoginSplitCarousel() {
  return (
    <AuthSplitLayout
      // Kontrol carousel dibuat putih karena panelnya tetap biru di mode terang maupun gelap
      asideClassName="bg-digital-blue-700 text-white [&_[data-part=autoplay-trigger]:hover]:!bg-white/10 [&_[data-part=autoplay-trigger]]:!text-white [&_[data-part=indicator]:not([data-current])]:!bg-white/40 [&_[data-part=indicator][data-current]]:!bg-white"
      aside={
        <div className="flex h-full items-center justify-center p-10 xl:p-16">
          <div className="w-full max-w-lg">
            <UICarousel ariaLabel="Fitur CMS" autoplayDelay={6000} loop showArrows={false}>
              <Slide title="Tulis sekarang, terbit nanti" text="Atur jadwalnya sekali, lalu artikel terbit sendiri.">
                {SCHEDULE.map(({ title, time }) => (
                  <div key={title} className="flex items-center gap-4 border-b border-gray-200 py-3.5 last:border-0">
                    <CalendarClock className="h-5 w-5 shrink-0 text-digital-blue-500" />
                    <span className="min-w-0 flex-1 truncate font-medium">{title}</span>
                    <span className="shrink-0 text-sm text-gray-500">{time}</span>
                  </div>
                ))}
              </Slide>

              <Slide title="Lihat apa yang dibaca" text="Kunjungan harian ada di dashboard, tanpa alat tambahan.">
                <div className="flex h-full gap-3">
                  {VISITS.map((value, index) => (
                    <div key={DAYS[index]} className="flex flex-1 flex-col items-center justify-end gap-2">
                      <div
                        className={`w-full rounded-t-md ${value === Math.max(...VISITS) ? "bg-brand-500" : "bg-digital-blue-200"}`}
                        style={{ height: `${value}%` }}
                      />
                      <span className="text-xs text-gray-500">{DAYS[index]}</span>
                    </div>
                  ))}
                </div>
              </Slide>

              <Slide title="Setiap orang, akses yang pas" text="Bagi tugas lewat peran, dari superadmin sampai viewer.">
                <div className="grid grid-cols-[1fr_4rem_4rem] items-center gap-y-4 text-sm">
                  <span />
                  <span className="text-center font-medium">Editor</span>
                  <span className="text-center font-medium">Viewer</span>
                  {PERMISSIONS.map(({ label, editor, viewer }) => (
                    <div key={label} className="contents">
                      <span>{label}</span>
                      <Mark isAllowed={editor} />
                      <Mark isAllowed={viewer} />
                    </div>
                  ))}
                </div>
              </Slide>
            </UICarousel>
          </div>
        </div>
      }
    >
      <LoginForm />
    </AuthSplitLayout>
  );
}
