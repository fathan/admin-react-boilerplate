export interface Category {
  id: number;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
}

export type CreateCategoryPayload = Omit<Category, "id" | "created_at">;

export type UpdateCategoryPayload = Partial<CreateCategoryPayload>;
