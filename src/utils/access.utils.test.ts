import { describe, expect, it } from "vitest";

import { navGroups } from "@/components/layouts/Sidebar/menu";
import { canAccessPath, canManageRole, getAssignableRoles, getUserRole, hasAccess, isRoleAtLeast } from "./access.utils";

describe("getUserRole", () => {
  it("returns the role sent by the API", () => {
    expect(getUserRole({ role: "editor" })).toBe("editor");
  });

  it("falls back to the lowest role when it is missing or unknown", () => {
    expect(getUserRole(null)).toBe("viewer");
    expect(getUserRole({})).toBe("viewer");
    expect(getUserRole({ role: "root" })).toBe("viewer");
  });
});

describe("hasAccess", () => {
  it("allows everyone when no roles are listed", () => {
    expect(hasAccess(undefined, "viewer")).toBe(true);
    expect(hasAccess([], "viewer")).toBe(true);
  });

  it("allows only the listed roles", () => {
    expect(hasAccess(["admin"], "admin")).toBe(true);
    expect(hasAccess(["admin"], "viewer")).toBe(false);
  });
});

describe("isRoleAtLeast", () => {
  it("accepts the same or a higher role", () => {
    expect(isRoleAtLeast("editor", "editor")).toBe(true);
    expect(isRoleAtLeast("superadmin", "editor")).toBe(true);
    expect(isRoleAtLeast("viewer", "editor")).toBe(false);
  });
});

describe("managing other users", () => {
  it("offers only roles up to the user's own level", () => {
    expect(getAssignableRoles("superadmin")).toEqual(["superadmin", "admin", "editor", "viewer"]);
    expect(getAssignableRoles("admin")).toEqual(["admin", "editor", "viewer"]);
  });

  it("does not let a user manage a higher role", () => {
    expect(canManageRole("admin", "superadmin")).toBe(false);
    expect(canManageRole("admin", "admin")).toBe(true);
    expect(canManageRole("superadmin", "admin")).toBe(true);
  });
});

describe("canAccessPath", () => {
  it("follows the roles of the matching menu, including nested pages", () => {
    expect(canAccessPath(navGroups, "/users/list", "admin")).toBe(true);
    expect(canAccessPath(navGroups, "/users/update/7", "viewer")).toBe(false);
  });

  it("applies the child menu roles on top of its parent", () => {
    expect(canAccessPath(navGroups, "/roles/list", "admin")).toBe(false);
    expect(canAccessPath(navGroups, "/roles/list", "superadmin")).toBe(true);
  });

  it("applies the roles of every parent in nested menus", () => {
    const groups = [
      {
        items: [
          {
            icon: () => null,
            label: "A",
            roles: ["admin" as const],
            children: [{ label: "B", children: [{ label: "C", path: "/a/b/c" }] }],
          },
        ],
      },
    ];
    expect(canAccessPath(groups, "/a/b/c", "admin")).toBe(true);
    expect(canAccessPath(groups, "/a/b/c", "viewer")).toBe(false);
  });

  it("does not confuse paths that only share a prefix", () => {
    const groups = [{ items: [{ icon: () => null, label: "Posts", path: "/posts", roles: ["admin" as const] }] }];
    expect(canAccessPath(groups, "/posts-archive", "viewer")).toBe(true);
  });

  it("allows pages without role restrictions", () => {
    expect(canAccessPath(navGroups, "/dashboard", "viewer")).toBe(true);
  });
});
