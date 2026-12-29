import type { CreateCategoryPayload, Category, UpdateCategoryPayload } from "@/types/category.types";
import { createCrudService } from "./crud.service";

export const categoryService = createCrudService<Category, CreateCategoryPayload, UpdateCategoryPayload>("/cms/categories");
