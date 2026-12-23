import BaseBadge, { type BaseBadgeProps } from "@/components/shared/atoms/BaseBadge";
import type { Role } from "@/types/auth.types";
import type { User } from "@/types/user.types";
import { getRoleLabel } from "@/utils/access.utils";

const ROLE_COLORS: Record<Role, BaseBadgeProps["colorPalette"]> = {
  superadmin: "red",
  admin: "purple",
  editor: "blue",
  viewer: "gray",
};

export const UserRoleBadge = ({ role }: { role: string }) => (
  <BaseBadge colorPalette={(ROLE_COLORS as Record<string, BaseBadgeProps["colorPalette"]>)[role] ?? "teal"}>{getRoleLabel(role)}</BaseBadge>
);

export const UserStatusBadge = ({ status }: { status: User["status"] }) => (
  <BaseBadge colorPalette={status === "active" ? "green" : "gray"}>
    {status === "active" ? "Active" : "Inactive"}
  </BaseBadge>
);
