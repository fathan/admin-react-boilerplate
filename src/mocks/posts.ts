import type { Post } from "@/types/post.types";
import { createMockCrud } from "./createMockCrud";

/** Data karangan untuk development. */
const createPostSamples = (): Post[] =>
  Array.from({ length: 24 }, (_, index) => {
    const number = index + 1;

    return {
      id: number,
      name: `Post ${number}`,
      description: `Description post ${number}`,
      is_active: number % 4 !== 0,
      created_at: `2026-${String((index % 12) + 1).padStart(2, "0")}-10T03:00:00.000Z`,
    };
  });

export const postsMock = createMockCrud<Post>({
  path: "/cms/posts",
  label: "Post",
  createItems: createPostSamples,
  searchIn: ["name"],
  unique: ["name"],
});
