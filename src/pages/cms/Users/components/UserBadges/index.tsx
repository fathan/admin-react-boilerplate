import BaseBadge, { type BaseBadgeProps } from "@/components/shared/atoms/BaseBadge";
import { ROLE_LABELS, type Role } from "@/types/auth.types";
import type { User } from "@/types/user.types";

const ROLE_COLORS: Record<Role, BaseBadgeProps["colorPalette"]> = {
  superadmin: "red",
  admin: "purple",
  editor: "blue",
  viewer: "gray",
};

export const UserRoleBadge = ({ role }: { role: Role }) => (
  <BaseBadge colorPalette={ROLE_COLORS[role]}>{ROLE_LABELS[role] ?? role}</BaseBadge>
);

export const UserStatusBadge = ({ status }: { status: User["status"] }) => (
  <BaseBadge colorPalette={status === "active" ? "green" : "gray"}>
    {status === "active" ? "Active" : "Inactive"}
  </BaseBadge>
);
