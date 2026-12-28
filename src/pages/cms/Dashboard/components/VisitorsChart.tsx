import { useState } from "react";
import { LineChart, Table2 } from "lucide-react";
import { useTheme } from "next-themes";
import { useTranslation } from "react-i18next";

import BaseButton from "@/components/shared/atoms/BaseButton";
import AppChart from "@/components/shared/organisms/AppChart";
import { useAccentColor } from "@/hooks/shared/useAccentColor";
import { useLanguage } from "@/hooks/shared/useLanguage";
import type { DashboardSummary } from "../data";
import { CARD } from "./styles";

const HEIGHT = 300;

/** Pengunjung per hari dibanding periode sebelumnya, sebagai grafik atau tabel. */
export const VisitorsChart = ({ summary }: { summary: DashboardSummary }) => {
  const { t } = useTranslation();
  const { currentLang } = useLanguage();
  const { resolvedTheme } = useTheme();
  const accentColor = useAccentColor();
  const [isTable, setIsTable] = useState(false);

  const formatNumber = (value: number) => value.toLocaleString(currentLang);
  const dayFormat = new Intl.DateTimeFormat(currentLang, { day: "numeric", month: "short" });
  const labels = summary.dates.map((date) => dayFormat.format(date));
  const current = summary.metrics.visitors.daily;
  const previous = summary.previousVisitors;
  const title = t("dashboard.visitors_per_day");

  return (
    <section aria-label={title} className={`${CARD} min-w-0`}>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold">{title}</h2>
        <BaseButton
          variant="ghost"
          size="sm"
          leftIcon={isTable ? <LineChart /> : <Table2 />}
          onClick={() => setIsTable((value) => !value)}
        >
          {t(isTable ? "dashboard.show_chart" : "dashboard.show_table")}
        </BaseButton>
      </div>

      {isTable ? (
        // Bisa difokuskan supaya dapat digulir dengan keyboard
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        <div role="region" aria-label={title} tabIndex={0} className="overflow-auto" style={{ height: HEIGHT }}>
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-white text-gray-600 dark:bg-dark-surface dark:text-gray-400">
              <tr>
                <th scope="col" className="py-2 text-left font-medium">{t("dashboard.date")}</th>
                <th scope="col" className="py-2 text-right font-medium">{t("dashboard.this_period")}</th>
                <th scope="col" className="py-2 text-right font-medium">{t("dashboard.previous_period")}</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {labels.map((label, index) => (
                <tr key={label} className="border-t border-gray-100 dark:border-white/10">
                  <th scope="row" className="py-2 text-left font-normal">{label}</th>
                  <td className="py-2 text-right">{formatNumber(current[index]!)}</td>
                  <td className="py-2 text-right text-gray-600 dark:text-gray-400">{formatNumber(previous[index]!)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <AppChart
          type="area"
          isSmooth
          height={HEIGHT}
          ariaLabel={title}
          labels={labels}
          series={[
            { name: t("dashboard.this_period"), values: current, color: accentColor },
            {
              name: t("dashboard.previous_period"),
              values: previous,
              color: resolvedTheme === "dark" ? "#7c7c86" : "#85858f",
              type: "line",
              isDashed: true,
            },
          ]}
          formatValue={formatNumber}
          options={{
            elements: { point: { radius: 0, hoverRadius: 4 } },
            scales: { x: { ticks: { maxTicksLimit: 8, maxRotation: 0 } }, y: { ticks: { maxTicksLimit: 6 } } },
          }}
        />
      )}
    </section>
  );
};
