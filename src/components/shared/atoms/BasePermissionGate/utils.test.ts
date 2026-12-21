import { describe, expect, it } from "vitest";

import type { Role } from "@/types/auth.types";

import { checkAccess, getDeniedReason, type AccessContext } from "./utils";

const as = (role: Role, isAuthenticated = true): AccessContext => ({
  role,
  isAuthenticated,
  user: isAuthenticated ? { id: 7, name: "User", email: "user@example.com", role } : null,
});

describe("checkAccess", () => {
  it("allows everyone without rules", () => {
    expect(checkAccess({}, as("viewer"))).toBe(true);
  });

  it("checks listed roles", () => {
    expect(checkAccess({ roles: ["admin", "editor"] }, as("editor"))).toBe(true);
    expect(checkAccess({ roles: ["admin", "editor"] }, as("superadmin"))).toBe(false);
  });

  it("checks the minimum role", () => {
    expect(checkAccess({ minRole: "editor" }, as("superadmin"))).toBe(true);
    expect(checkAccess({ minRole: "editor" }, as("editor"))).toBe(true);
    expect(checkAccess({ minRole: "editor" }, as("viewer"))).toBe(false);
  });

  it("excludes roles", () => {
    expect(checkAccess({ exceptRoles: ["viewer"] }, as("viewer"))).toBe(false);
    expect(checkAccess({ exceptRoles: ["viewer"] }, as("editor"))).toBe(true);
  });

  it("checks a custom condition with the user", () => {
    expect(checkAccess({ allow: false }, as("superadmin"))).toBe(false);
    expect(checkAccess({ allow: ({ user }) => user?.id === 7 }, as("viewer"))).toBe(true);
    expect(checkAccess({ allow: ({ user }) => user?.id === 8 }, as("viewer"))).toBe(false);
  });

  it("requires every rule to pass", () => {
    expect(checkAccess({ minRole: "editor", allow: true }, as("viewer"))).toBe(false);
    expect(checkAccess({ minRole: "editor", allow: false }, as("admin"))).toBe(false);
    expect(checkAccess({ minRole: "editor", exceptRoles: ["admin"] }, as("admin"))).toBe(false);
  });

  it("can require a signed-in user", () => {
    expect(checkAccess({ requireAuth: true }, as("viewer", false))).toBe(false);
    expect(checkAccess({ requireAuth: true }, as("viewer"))).toBe(true);
    expect(checkAccess({}, as("viewer", false))).toBe(true);
  });
});

describe("getDeniedReason", () => {
  it("explains the rule that failed", () => {
    expect(getDeniedReason({ minRole: "admin" }, as("viewer"))).toBe("Hanya untuk Admin ke atas");
    expect(getDeniedReason({ minRole: "superadmin" }, as("admin"))).toBe("Hanya untuk Superadmin");
    expect(getDeniedReason({ roles: ["admin", "editor", "viewer"] }, as("superadmin"))).toBe(
      "Hanya untuk Admin, Editor dan Viewer",
    );
    expect(getDeniedReason({ roles: ["admin"] }, as("viewer"))).toBe("Hanya untuk Admin");
    expect(getDeniedReason({ exceptRoles: ["viewer"] }, as("viewer"))).toBe("Tidak tersedia untuk Viewer");
    expect(getDeniedReason({ requireAuth: true }, as("viewer", false))).toBe("Silakan login terlebih dahulu");
  });

  it("falls back to a general sentence for custom conditions", () => {
    expect(getDeniedReason({ minRole: "viewer", allow: false }, as("admin"))).toBe("Anda tidak punya akses");
  });
});
