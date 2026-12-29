import { createCrudHooks } from "@/hooks/api/createCrudHooks";
import { pageService } from "@/services/page.service";

export const {
  keys: pageKeys,
  useList: usePages,
  useDetail: usePageDetail,
  useCreate: useCreatePage,
  useUpdate: useUpdatePage,
  useRemove: useDeletePages,
} = createCrudHooks({
  key: "pages",
  label: ["Page", "pages"],
  service: pageService,
});
