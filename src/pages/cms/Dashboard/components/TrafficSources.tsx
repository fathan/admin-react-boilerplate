import { useTranslation } from "react-i18next";

import { useLanguage } from "@/hooks/shared/useLanguage";
import type { DashboardSummary } from "../data";
import { CARD } from "./styles";

/** Asal pengunjung, dari yang terbanyak. */
export const TrafficSources = ({ summary }: { summary: DashboardSummary }) => {
  const { t } = useTranslation();
  const { currentLang } = useLanguage();
  const total = summary.metrics.visitors.total;
  const largest = summary.sources[0]!.visitors;
  const title = t("dashboard.traffic_sources");

  return (
    <section aria-label={title} className={CARD}>
      <h2 className="mb-6 text-lg font-semibold">{title}</h2>
      <ul className="m-0 list-none space-y-6 p-0">
        {summary.sources.map(({ key, visitors }) => (
          <li key={key}>
            <div className="mb-2 flex items-baseline justify-between gap-2 text-sm">
              <span className="truncate font-medium">{t(`dashboard.sources.${key}`)}</span>
              <span className="shrink-0 tabular-nums text-gray-600 dark:text-gray-400">
                {visitors.toLocaleString(currentLang)} ({Math.round((visitors / total) * 100)}%)
              </span>
            </div>
            <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-digital-blue-500 transition-[width] duration-500 motion-reduce:transition-none dark:bg-digital-blue-400"
                style={{ width: `${(visitors / largest) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};
