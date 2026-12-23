export interface Tag {
  id: number;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
}

export type CreateTagPayload = Omit<Tag, "id" | "created_at">;

export type UpdateTagPayload = Partial<CreateTagPayload>;
