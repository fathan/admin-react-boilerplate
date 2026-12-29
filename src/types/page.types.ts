export interface Page {
  id: number;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
}

export type CreatePagePayload = Omit<Page, "id" | "created_at">;

export type UpdatePagePayload = Partial<CreatePagePayload>;
