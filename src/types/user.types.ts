// ─── Entity ───────────────────────────────────────────────────────────────────

export interface User {
  id: number;
  name: string;
  email: string;
  /** Role bawaan, atau nama role buatan sendiri. */
  role: string;
  status: "active" | "inactive";
  join_date: string;  // Laravel convention: snake_case
  score: number;
}

// ─── Payload ──────────────────────────────────────────────────────────────────

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  role: string;
  /** Jika kosong, nilai default ditentukan backend. */
  status?: User["status"];
}

export type UpdateUserPayload = Partial<CreateUserPayload>;