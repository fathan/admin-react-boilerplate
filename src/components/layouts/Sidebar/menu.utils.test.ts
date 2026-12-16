import { describe, expect, it } from "vitest";

import { navGroups } from "./menu";
import { getActiveMenuPath, getMenuPages } from "./menu.utils";

describe("getActiveMenuPath", () => {
  const pages = getMenuPages(navGroups, "superadmin");

  it("picks only the most specific menu", () => {
    expect(getActiveMenuPath(pages, "/posts/create")).toBe("/posts/create");
    expect(getActiveMenuPath(pages, "/posts/list")).toBe("/posts");
  });

  it("keeps the parent menu active on pages that are not in the menu", () => {
    expect(getActiveMenuPath(pages, "/users/detail/7")).toBe("/users");
  });

  it("does not match paths that only share a prefix", () => {
    expect(getActiveMenuPath(pages, "/posts-archive")).toBeUndefined();
  });
});

describe("getMenuPages", () => {
  it("lists only the pages the role may open", () => {
    const viewerPaths = getMenuPages(navGroups, "viewer").map((page) => page.path);

    expect(viewerPaths).toContain("/dashboard");
    expect(viewerPaths).toContain("/documentations");
    expect(viewerPaths).not.toContain("/posts");
    expect(viewerPaths).not.toContain("/roles");
  });

  it("keeps the parent label so that child pages can be found by it", () => {
    expect(getMenuPages(navGroups, "superadmin")).toContainEqual(
      expect.objectContaining({ label: "Create Post", path: "/posts/create", parent: "Posts" })
    );
  });
});
