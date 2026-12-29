import { createCrudHooks } from "@/hooks/api/createCrudHooks";
import { categoryService } from "@/services/category.service";

export const {
  keys: categoryKeys,
  useList: useCategories,
  useDetail: useCategoryDetail,
  useCreate: useCreateCategory,
  useUpdate: useUpdateCategory,
  useRemove: useDeleteCategories,
} = createCrudHooks({
  key: "categories",
  label: ["Category", "categories"],
  service: categoryService,
});
