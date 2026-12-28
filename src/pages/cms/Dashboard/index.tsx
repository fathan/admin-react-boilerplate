import { useMemo, useState, type ReactNode } from "react";
import { Check, Eye, MessageCircle, Plus, RotateCcw, SlidersHorizontal, UserPlus, Users } from "lucide-react";
import { useTranslation } from "react-i18next";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseRelativeTime from "@/components/shared/atoms/BaseRelativeTime";
import BaseSegmentedControl from "@/components/shared/atoms/BaseSegmentedControl";
import UIPageHeader from "@/components/shared/molecules/UIPageHeader";
import UIStatCard from "@/components/shared/molecules/UIStatCard";
import AppActivityFeed from "@/components/shared/organisms/AppActivityFeed";
import { useLanguage } from "@/hooks/shared/useLanguage";
import { usePageTitle } from "@/hooks/shared/usePageTitle";
import { useAuthStore } from "@/stores/authStore";
import { QuickActions } from "./components/QuickActions";
import { TrafficSources } from "./components/TrafficSources";
import { VisitorsChart } from "./components/VisitorsChart";
import { WidgetGrid } from "./components/WidgetGrid";
import { DASHBOARD_RANGES, getDashboardSummary, RECENT_ACTIVITIES, type DashboardRange } from "./data";
import { useDashboardLayout, type SectionKey, type WidgetKey } from "./layoutStore";

const METRIC_ICONS = { visitors: Users, page_views: Eye, new_users: UserPlus, comments: MessageCircle };

const SECTION_WIDTHS: Record<SectionKey, string> = {
  visitors_per_day: "basis-full xl:basis-[55%]",
  traffic_sources: "basis-full xl:basis-[28%]",
  recent_activity: "basis-full lg:basis-[40%]",
  quick_actions: "basis-full lg:basis-[40%]",
};

const CmsDashboard = () => {
  usePageTitle("Dashboard");
  const { t } = useTranslation();
  const { currentLang } = useLanguage();
  const userName = useAuthStore((state) => state.user?.name) ?? "User";
  const [range, setRange] = useState<DashboardRange>(30);
  const [isEditing, setIsEditing] = useState(false);
  const { metrics, sections, hidden, setOrder, setHidden, reset } = useDashboardLayout();
  const summary = useMemo(() => getDashboardSummary(range), [range]);

  const isShown = (key: WidgetKey) => !hidden.includes(key);
  const isSection = (key: WidgetKey): key is SectionKey => key in SECTION_WIDTHS;
  const getLabel = (key: WidgetKey) => t(isSection(key) ? `dashboard.${key}` : `dashboard.metrics.${key}`);
  const hide = (key: WidgetKey) => setHidden(key, true);

  const sectionContent: Record<SectionKey, ReactNode> = {
    visitors_per_day: <VisitorsChart summary={summary} />,
    traffic_sources: <TrafficSources summary={summary} />,
    recent_activity: (
      <AppActivityFeed
        title={t("dashboard.recent_activity")}
        items={RECENT_ACTIVITIES.map(({ date, action, ...item }) => ({
          ...item,
          action: t(`dashboard.activity.${action}`),
          time: <BaseRelativeTime date={date} />,
        }))}
      />
    ),
    quick_actions: <QuickActions />,
  };

  const metricWidgets = metrics.filter(isShown).map((key) => {
    const { total, change, trend } = summary.metrics[key];
    return {
      key,
      label: getLabel(key),
      className: "basis-full sm:basis-[40%] xl:basis-[20%]",
      content: (
        <UIStatCard
          icon={METRIC_ICONS[key]}
          label={getLabel(key)}
          value={total.toLocaleString(currentLang)}
          change={change}
          changeLabel={t("dashboard.vs_previous")}
          trend={trend}
        />
      ),
    };
  });

  const sectionWidgets = sections.filter(isShown).map((key) => ({
    key,
    label: getLabel(key),
    className: SECTION_WIDTHS[key],
    content: sectionContent[key],
  }));

  return (
    <div className="space-y-6">
      <UIPageHeader
        title="Dashboard"
        description={t("greeting.welcome", { name: userName })}
        actions={
          <>
            <BaseSegmentedControl
              ariaLabel={t("dashboard.range")}
              value={String(range)}
              onChange={(value) => setRange(Number(value) as DashboardRange)}
              options={DASHBOARD_RANGES.map((days) => ({
                value: String(days),
                label: t("dashboard.days", { count: days }),
              }))}
            />
            <BaseButton
              variant={isEditing ? "solid" : "outline"}
              colorPalette={isEditing ? "primary" : undefined}
              leftIcon={isEditing ? <Check /> : <SlidersHorizontal />}
              data-tour="dashboard-customize"
              onClick={() => setIsEditing((value) => !value)}
            >
              {t(isEditing ? "dashboard.done" : "dashboard.customize")}
            </BaseButton>
          </>
        }
      />

      {isEditing && (
        <div className="space-y-3 rounded-lg border border-gray-200 bg-white p-4 text-sm dark:border-white/10 dark:bg-dark-surface">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="min-w-0 flex-1 basis-64 text-gray-600 dark:text-gray-400">{t("dashboard.customize_hint")}</p>
            <BaseButton variant="ghost" size="sm" leftIcon={<RotateCcw />} onClick={reset}>
              {t("dashboard.reset")}
            </BaseButton>
          </div>
          {hidden.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium">{t("dashboard.hidden")}</span>
              {hidden.map((key) => (
                <BaseButton
                  key={key}
                  variant="outline"
                  size="xs"
                  leftIcon={<Plus />}
                  aria-label={t("dashboard.show", { name: getLabel(key) })}
                  onClick={() => setHidden(key, false)}
                >
                  {getLabel(key)}
                </BaseButton>
              ))}
            </div>
          )}
        </div>
      )}

      {!metricWidgets.length && !sectionWidgets.length && !isEditing && (
        <p className="py-12 text-center text-gray-600 dark:text-gray-400">{t("dashboard.all_hidden")}</p>
      )}

      <WidgetGrid
        widgets={metricWidgets}
        isEditing={isEditing}
        onHide={hide}
        onReorder={(shown) => setOrder({ metrics: [...shown, ...metrics.filter((key) => !isShown(key))] })}
      />
      <WidgetGrid
        widgets={sectionWidgets}
        isEditing={isEditing}
        onHide={hide}
        onReorder={(shown) => setOrder({ sections: [...shown, ...sections.filter((key) => !isShown(key))] })}
      />
    </div>
  );
};

export default CmsDashboard;
