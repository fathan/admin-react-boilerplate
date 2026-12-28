import { BookOpen, FilePlus2, PenLine, Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import { navGroups } from "@/components/layouts/Sidebar/menu";
import UIQuickAction from "@/components/shared/molecules/UIQuickAction";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { canAccessPath } from "@/utils/access.utils";
import { CARD } from "./styles";

const ACTIONS = [
  { key: "new_page", icon: FilePlus2, path: "/pages/create" },
  { key: "new_post", icon: PenLine, path: "/posts/create" },
  { key: "manage_users", icon: Users, path: "/users" },
  { key: "documentation", icon: BookOpen, path: "/documentations/module-generator" },
] as const;

/** Jalan pintas ke halaman yang boleh dibuka user ini. */
export const QuickActions = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const access = usePermissions();

  return (
    <section aria-label={t("dashboard.quick_actions")} className={CARD}>
      <h2 className="mb-4 text-lg font-semibold">{t("dashboard.quick_actions")}</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {ACTIONS.filter(({ path }) => canAccessPath(navGroups, path, access)).map(({ key, icon, path }) => (
          <UIQuickAction key={key} icon={icon} label={t(`dashboard.actions.${key}`)} onClick={() => navigate(path)} />
        ))}
      </div>
    </section>
  );
};
