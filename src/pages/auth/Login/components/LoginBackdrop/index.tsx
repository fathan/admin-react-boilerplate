type LoginBackdropProps = {
  /** Saat `true`, blur dihilangkan sehingga siluet dashboard menjadi fokus. */
  isRevealed?: boolean;
};

const NAV_WIDTHS = ["w-24", "w-32", "w-20", "w-28", "w-24", "w-16"];
const STAT_ACCENTS = ["bg-digital-blue-500", "bg-brand-400", "bg-digital-blue-300"];
const CHART_BARS = ["h-[38%]", "h-[54%]", "h-[46%]", "h-[70%]", "h-[58%]", "h-[86%]", "h-[64%]", "h-[96%]", "h-[74%]"];
const HIGHLIGHTED_BAR = 7;
const ACTIVITY_WIDTHS = ["w-3/4", "w-1/2", "w-2/3", "w-3/5"];

const panel =
  "rounded-2xl border border-white/70 bg-white/70 dark:border-white/5 dark:bg-digital-blue-900/70";
const line = "h-3 rounded-full bg-digital-blue-200 dark:bg-digital-blue-700/60";

/**
 * Latar halaman login: siluet dashboard CMS yang diblur di belakang kartu kaca.
 * Murni dekoratif, jadi disembunyikan dari screen reader.
 */
export default function LoginBackdrop({ isRevealed = false }: LoginBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden bg-gradient-to-br from-digital-blue-200 via-digital-blue-100 to-brand-100 dark:from-digital-blue-900 dark:via-digital-blue-950 dark:to-digital-blue-950"
    >
      <div
        className={`flex h-full w-full transition duration-1000 ease-out motion-reduce:transition-none ${
          isRevealed ? "scale-100 blur-0" : "scale-105 blur-xl"
        }`}
      >
        {/* Sidebar */}
        <div className="hidden w-72 shrink-0 flex-col gap-3 bg-white/60 p-6 dark:bg-digital-blue-950/80 lg:flex">
          <div className="mb-6 h-7 w-20 rounded-lg bg-digital-blue-500" />
          {NAV_WIDTHS.map((width, index) => (
            <div
              key={index}
              className={`flex items-center gap-3 rounded-xl p-3 ${
                index === 0 ? "bg-digital-blue-200 dark:bg-digital-blue-700/60" : ""
              }`}
            >
              <div className="h-5 w-5 rounded-md bg-digital-blue-300 dark:bg-digital-blue-600" />
              <div className={`${line} ${width}`} />
            </div>
          ))}
        </div>

        {/* Konten */}
        <div className="flex min-w-0 flex-1 flex-col gap-6 p-6 lg:p-8">
          <div className={`flex h-16 shrink-0 items-center justify-between px-6 ${panel}`}>
            <div className={`${line} w-32`} />
            <div className="h-9 w-9 rounded-full bg-brand-300 dark:bg-brand-500" />
          </div>

          <div className="grid shrink-0 grid-cols-2 gap-6 md:grid-cols-3">
            {STAT_ACCENTS.map((accent, index) => (
              <div
                key={accent}
                className={`flex flex-col gap-4 p-6 ${panel} ${index === 2 ? "hidden md:flex" : ""}`}
              >
                <div className={`h-11 w-11 rounded-xl ${accent}`} />
                <div className="h-6 w-20 rounded-lg bg-digital-blue-300 dark:bg-digital-blue-600" />
                <div className={`${line} w-28 max-w-full`} />
              </div>
            ))}
          </div>

          <div className="grid min-h-0 flex-1 gap-6 md:grid-cols-3">
            <div className={`flex items-end gap-3 p-6 md:col-span-2 lg:gap-5 ${panel}`}>
              {CHART_BARS.map((height, index) => (
                <div
                  key={index}
                  className={`flex-1 rounded-t-lg ${height} ${
                    index === HIGHLIGHTED_BAR
                      ? "bg-digital-blue-400 dark:bg-digital-blue-500"
                      : "bg-digital-blue-300/80 dark:bg-digital-blue-700"
                  }`}
                />
              ))}
            </div>

            <div className={`hidden flex-col gap-6 p-6 md:flex ${panel}`}>
              {ACTIVITY_WIDTHS.map((width) => (
                <div key={width} className="flex items-center gap-4">
                  <div className="h-10 w-10 shrink-0 rounded-full bg-digital-blue-300 dark:bg-digital-blue-600" />
                  <div className="flex flex-1 flex-col gap-2">
                    <div className={`${line} ${width}`} />
                    <div className={`${line} w-1/3 opacity-60`} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
