import { createCrudHooks } from "@/hooks/api/createCrudHooks";
import { tagService } from "@/services/tag.service";

export const {
  keys: tagKeys,
  useList: useTags,
  useDetail: useTagDetail,
  useCreate: useCreateTag,
  useUpdate: useUpdateTag,
  useRemove: useDeleteTags,
} = createCrudHooks({
  key: "tags",
  label: ["Tag", "tags"],
  service: tagService,
});
