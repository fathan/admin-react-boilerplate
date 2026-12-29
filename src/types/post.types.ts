export interface Post {
  id: number;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
}

export type CreatePostPayload = Omit<Post, "id" | "created_at">;

export type UpdatePostPayload = Partial<CreatePostPayload>;
