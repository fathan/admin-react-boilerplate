import { createCrudHooks } from "@/hooks/api/createCrudHooks";
import { postService } from "@/services/post.service";

export const {
  keys: postKeys,
  useList: usePosts,
  useDetail: usePostDetail,
  useCreate: useCreatePost,
  useUpdate: useUpdatePost,
  useRemove: useDeletePosts,
} = createCrudHooks({
  key: "posts",
  label: ["Post", "posts"],
  service: postService,
});
