import { describe, expect, it } from "vitest";

import type { NavChild } from ".";
import { navGroups } from "./menu";
import { getAccess } from "@/utils/access.utils";
import { getActiveMenuPath, getMenuPages, getVisibleItems, hasActivePage } from "./menu.utils";

const as = (role: string) => getAccess({ role });

describe("getActiveMenuPath", () => {
  const pages = getMenuPages(navGroups, as("superadmin"));

  it("picks only the most specific menu", () => {
    const postPages = [
      { label: "All Posts", path: "/posts" },
      { label: "Create Post", path: "/posts/create" },
    ];
    expect(getActiveMenuPath(postPages, "/posts/create")).toBe("/posts/create");
    expect(getActiveMenuPath(postPages, "/posts/list")).toBe("/posts");
  });

  it("keeps the parent menu active on pages that are not in the menu", () => {
    expect(getActiveMenuPath(pages, "/users/detail/7")).toBe("/users");
    expect(getActiveMenuPath(pages, "/posts/create")).toBe("/posts");
  });

  it("does not match paths that only share a prefix", () => {
    expect(getActiveMenuPath(pages, "/posts-archive")).toBeUndefined();
  });
});

describe("getMenuPages", () => {
  it("leaves out hidden pages, even for a superadmin", () => {
    const groups = [{ items: [{ icon: () => null, label: "Tasks", path: "/projects/detail/:id/tasks", isHidden: true }] }];
    expect(getMenuPages(groups, as("superadmin"))).toEqual([]);
  });

  it("lists only the pages the role may open", () => {
    const viewerPaths = getMenuPages(navGroups, as("viewer")).map((page) => page.path);

    expect(viewerPaths).toContain("/dashboard");
    expect(viewerPaths).toContain("/documentations/button/basic");
    expect(viewerPaths).not.toContain("/posts");
    expect(viewerPaths).not.toContain("/roles");
  });

  it("keeps the parent label so that child pages can be found by it", () => {
    expect(getMenuPages(navGroups, as("superadmin"))).toContainEqual(
      expect.objectContaining({ label: "Roles & Permissions", path: "/roles", parent: "Users" })
    );
  });

  it("names the whole trail of nested pages, since labels like Basic repeat", () => {
    expect(getMenuPages(navGroups, as("viewer"))).toContainEqual(
      expect.objectContaining({
        path: "/documentations/table/datatable/filter",
        parent: "Datatable",
        group: "Documentations / Tables / Datatable",
      })
    );
  });

  it("lists every page once", () => {
    const paths = getMenuPages(navGroups, as("superadmin")).map((page) => page.path);
    expect(new Set(paths).size).toBe(paths.length);
  });
});

describe("nested menus", () => {
  const items: NavChild[] = [
    {
      label: "A",
      children: [{ label: "B", children: [{ label: "C", path: "/a/b/c", roles: ["admin"] }] }],
    },
  ];

  it("removes parents left without any page", () => {
    expect(getVisibleItems(items, as("viewer"))).toEqual([]);
    expect(getVisibleItems(items, as("admin"))).toEqual(items);
  });

  it("finds the active page at any depth", () => {
    expect(hasActivePage(items, "/a/b/c")).toBe(true);
    expect(hasActivePage(items, "/a")).toBe(false);
    expect(hasActivePage(items, undefined)).toBe(false);
  });
});
