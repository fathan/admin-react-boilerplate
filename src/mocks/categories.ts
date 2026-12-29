import type { Category } from "@/types/category.types";
import { createMockCrud } from "./createMockCrud";

/** Data karangan untuk development. */
const createCategorySamples = (): Category[] =>
  Array.from({ length: 24 }, (_, index) => {
    const number = index + 1;

    return {
      id: number,
      name: `Category ${number}`,
      description: `Description category ${number}`,
      is_active: number % 4 !== 0,
      created_at: `2026-${String((index % 12) + 1).padStart(2, "0")}-10T03:00:00.000Z`,
    };
  });

export const categoriesMock = createMockCrud<Category>({
  path: "/cms/categories",
  label: "Category",
  createItems: createCategorySamples,
  searchIn: ["name"],
  unique: ["name"],
});
