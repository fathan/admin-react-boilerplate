import { z } from "zod";

import type { Role } from "@/types/auth.types";

const STATUSES = ["active", "inactive"] as const;

/** Satu baris file import. Role dan status boleh ditulis dengan huruf besar. */
export const createUserImportSchema = (assignableRoles: Role[]) =>
  z.object({
    name: z.string().min(1, "Name is required").max(255, "Name is too long"),
    email: z.string().min(1, "Email is required").email("Email format is not valid"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    role: z
      .string()
      .toLowerCase()
      .pipe(z.enum(assignableRoles, { error: `Role must be one of: ${assignableRoles.join(", ")}` })),
    status: z
      .string()
      .toLowerCase()
      .transform((status) => status || "active")
      .pipe(z.enum(STATUSES, { error: "Status must be active or inactive" })),
  });
