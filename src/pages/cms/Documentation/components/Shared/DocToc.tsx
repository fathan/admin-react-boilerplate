import { useEffect, useId, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export interface DocTocItem {
  /** Sama dengan `id` elemen bagiannya. */
  id: string;
  title: string;
}

/** Batas atas area baca, sedikit di bawah posisi bagian setelah dilompati (`DOC_SECTION_CLASS`). */
const READING_LINE = 160;

/** Bagian yang sedang dibaca: yang terakhir melewati garis baca, atau bagian terakhir di ujung halaman. */
const useActiveSection = (items: readonly DocTocItem[]) => {
  const [activeId, setActiveId] = useState(items[0]?.id ?? "");

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const { scrollHeight } = document.documentElement;
      const isAtEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= scrollHeight - 2;
      const passed = items.filter(
        ({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= READING_LINE
      );
      const active = isAtEnd ? items[items.length - 1] : passed[passed.length - 1] ?? items[0];
      if (active) setActiveId(active.id);
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [items]);

  return activeId;
};

/** Kelas untuk setiap bagian, supaya judulnya tidak tertutup header dan daftar isi. */
export const DOC_SECTION_CLASS = "scroll-mt-36 xl:scroll-mt-20";

/**
 * Daftar isi halaman dokumentasi yang panjang, dan selalu terlihat saat digulir. Di layar lebar berada di samping isi, di
 * layar lain menjadi pilihan di atasnya. Letakkan sebelum isinya, di dalam `DocTocLayout`.
 */
const DocToc = ({ items }: { items: readonly DocTocItem[] }) => {
  const activeId = useActiveSection(items);
  const selectId = useId();
  // Lewat router: tautan `#id` biasa digulir kembali ke posisi lama oleh ScrollRestoration
  const navigate = useNavigate();

  return (
    <>
      <div className="sticky top-16 z-20 -mx-4 bg-cms-page px-4 py-3 lg:-mx-8 lg:px-8 xl:hidden">
        <label htmlFor={selectId} className="sr-only">
          Daftar isi
        </label>
        <select
          id={selectId}
          value={activeId}
          onChange={(event) => navigate({ hash: event.target.value })}
          className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:border-white/20 dark:bg-dark-surface"
        >
          {items.map(({ id, title }) => (
            <option key={id} value={id}>
              {title}
            </option>
          ))}
        </select>
      </div>

      <nav aria-label="Daftar isi" className="hidden xl:order-last xl:block">
        <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto">
          <p className="mb-2 px-3 text-sm font-semibold">Daftar isi</p>
          <ul className="border-l border-gray-200 text-sm dark:border-white/10">
            {items.map(({ id, title }) => (
              <li key={id}>
                <Link
                  to={{ hash: id }}
                  aria-current={id === activeId ? "location" : undefined}
                  className={`-ml-px block border-l-2 px-3 py-1.5 outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-500 ${
                    id === activeId
                      ? "border-primary-600 font-medium text-primary-600 dark:border-primary-400 dark:text-primary-400"
                      : "border-transparent text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                  }`}
                >
                  {title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </>
  );
};

/** Isi halaman dengan daftar isinya. */
export const DocTocLayout = ({ items, children }: { items: readonly DocTocItem[]; children: React.ReactNode }) => (
  <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_13rem] xl:gap-8">
    <DocToc items={items} />
    <div className="flex min-w-0 flex-col gap-6">{children}</div>
  </div>
);
