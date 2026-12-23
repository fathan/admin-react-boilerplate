import type { Tag } from "@/types/tag.types";
import { createMockCrud } from "./createMockCrud";

/** Data karangan untuk development. */
const createTagSamples = (): Tag[] =>
  Array.from({ length: 24 }, (_, index) => {
    const number = index + 1;

    return {
      id: number,
      name: `Tag ${number}`,
      description: `Description tag ${number}`,
      is_active: number % 4 !== 0,
      created_at: `2026-${String((index % 12) + 1).padStart(2, "0")}-10T03:00:00.000Z`,
    };
  });

export const tagsMock = createMockCrud<Tag>({
  path: "/cms/tags",
  label: "Tag",
  createItems: createTagSamples,
  searchIn: ["name"],
  unique: ["name"],
});
