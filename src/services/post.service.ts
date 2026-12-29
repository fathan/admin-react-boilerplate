import type { CreatePostPayload, Post, UpdatePostPayload } from "@/types/post.types";
import { createCrudService } from "./crud.service";

export const postService = createCrudService<Post, CreatePostPayload, UpdatePostPayload>("/cms/posts");
