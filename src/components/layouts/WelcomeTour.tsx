import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

import AppTour, { type AppTourStep } from "@/components/shared/organisms/AppTour";
import { useAppStore } from "@/stores/appStore";
import { useAuthStore } from "@/stores/authStore";
import { useTourStore } from "@/stores/tourStore";

const isVisible = (selector: string) => !!document.querySelector(selector)?.getClientRects().length;

/**
 * Tur perkenalan. Muncul sendiri sekali untuk setiap user saat membuka dashboard, dan bisa diulang dari menu akun atau
 * pencarian. Elemen yang disorot ditandai `data-tour`; langkah yang elemennya tidak tampil dilewati.
 */
const WelcomeTour = () => {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const userId = useAuthStore((state) => state.user?.id);
  const isRtl = useAppStore((state) => state.direction === "rtl");
  const { isOpen, seenBy, startTour, finishTour } = useTourStore();
  const isNewUser = userId !== undefined && !seenBy.includes(userId);

  useEffect(() => {
    if (isNewUser && pathname === "/dashboard") startTour();
  }, [isNewUser, pathname, startTour]);

  const steps = useMemo<AppTourStep[]>(() => {
    if (!isOpen) return [];
    const getStep = (id: string, step: Partial<AppTourStep> = {}) => ({
      id,
      title: t(`tour.${id}.title`),
      description: t(`tour.${id}.description`),
      ...step,
    });

    return [
      getStep("welcome"),
      // Di layar kecil, sidebar dan top bar diganti tombol pembuka menu
      isVisible("#cms-sidebar")
        ? getStep("menu", { target: "#cms-sidebar", placement: isRtl ? "left" : "right" })
        : isVisible("#cms-topbar")
          ? getStep("menu", { target: "#cms-topbar", placement: "bottom" })
          : getStep("menu", { target: '[data-tour="mobile-menu"]' }),
      getStep("search", { target: '[data-tour="search"]' }),
      // Tombolnya ada di top bar dan di header, tetapi hanya satu yang tampil
      getStep("appearance", {
        target: `${isVisible("#cms-topbar") ? "#cms-topbar" : "header"} [data-tour="appearance"]`,
      }),
      getStep("dashboard", { target: '[data-tour="dashboard-customize"]' }),
    ].filter(({ target }) => !target || isVisible(target as string));
  }, [isOpen, isRtl, t]);

  return (
    <AppTour
      isOpen={isOpen}
      steps={steps}
      onClose={() => finishTour(userId)}
      labels={{
        next: t("tour.next"),
        previous: t("tour.previous"),
        finish: t("tour.finish"),
        close: t("tour.close"),
        progress: (current, total) => t("tour.progress", { current, total }),
      }}
    />
  );
};

export default WelcomeTour;
