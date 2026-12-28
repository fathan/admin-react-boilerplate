import { describe, expect, it } from "vitest";

import { navGroups } from "@/components/layouts/Sidebar/menu";
import {
  canAccessPath,
  canManageRole,
  getAccess,
  getAssignableRoles,
  getRoleLabel,
  getUserRole,
  hasAccess,
  isRoleAtLeast,
} from "./access.utils";

const as = (role: string, permissions?: string[]) => getAccess({ role, permissions });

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
    expect(canAccessPath(navGroups, "/users/list", as("admin"))).toBe(true);
    expect(canAccessPath(navGroups, "/users/update/7", as("viewer"))).toBe(false);
  });

  it("applies the child menu roles on top of its parent", () => {
    expect(canAccessPath(navGroups, "/roles/list", as("admin"))).toBe(false);
    expect(canAccessPath(navGroups, "/roles/list", as("superadmin"))).toBe(true);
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
    expect(canAccessPath(groups, "/a/b/c", as("admin"))).toBe(true);
    expect(canAccessPath(groups, "/a/b/c", as("viewer"))).toBe(false);
  });

  it("does not confuse paths that only share a prefix", () => {
    const groups = [{ items: [{ icon: () => null, label: "Posts", path: "/posts", roles: ["admin" as const] }] }];
    expect(canAccessPath(groups, "/posts-archive", as("viewer"))).toBe(true);
  });

  it("allows pages without role restrictions", () => {
    expect(canAccessPath(navGroups, "/dashboard", as("viewer"))).toBe(true);
  });
});

describe("getAccess", () => {
  it("always allows superadmin, whatever the API sends", () => {
    expect(as("superadmin", []).can("roles.delete")).toBe(true);
  });

  it("uses the permissions from the API, also for custom roles", () => {
    const { role, can } = as("kasir", ["tags.view", "tags.create"]);
    expect(role).toBe("viewer");
    expect(can("tags.create")).toBe(true);
    expect(can(["tags.view", "tags.delete"])).toBe(false);
    // Bawaan viewer tidak ikut ditambahkan
    expect(can("comments.view")).toBe(false);
  });

  it("falls back to the defaults of the role, and allows nothing without a user", () => {
    expect(as("admin").can("tags.delete")).toBe(true);
    expect(as("admin").can("roles.view")).toBe(false);
    expect(as("kasir").can("tags.view")).toBe(false);
    expect(getAccess(null).can("comments.view")).toBe(false);
  });
});

describe("page permissions", () => {
  it("asks for more than viewing on the create and edit pages", () => {
    const clerk = as("kasir", ["tags.view", "tags.create"]);
    expect(canAccessPath(navGroups, "/tags/list", clerk)).toBe(true);
    expect(canAccessPath(navGroups, "/tags/detail/3", clerk)).toBe(true);
    expect(canAccessPath(navGroups, "/tags/create", clerk)).toBe(true);
    expect(canAccessPath(navGroups, "/tags/update/3", clerk)).toBe(false);
    expect(canAccessPath(navGroups, "/users/list", clerk)).toBe(false);
  });

  it("uses the menu of its own for a create page that has one", () => {
    const groups = [
      {
        items: [
          {
            icon: () => null,
            label: "Posts",
            children: [
              { label: "All Posts", path: "/posts", permission: "posts.view" as const },
              { label: "Create Post", path: "/posts/create", permission: "posts.create" as const },
            ],
          },
        ],
      },
    ];
    expect(canAccessPath(groups, "/posts/create", as("kasir", ["posts.view"]))).toBe(false);
    expect(canAccessPath(groups, "/posts/create", as("kasir", ["posts.create"]))).toBe(true);
  });
});

it("writes role names for people", () => {
  expect(getRoleLabel("superadmin")).toBe("Superadmin");
  expect(getRoleLabel("content-writer")).toBe("Content Writer");
});
