import type { Page } from "@/types/page.types";
import { createMockCrud } from "./createMockCrud";

/** Data karangan untuk development. */
const createPageSamples = (): Page[] =>
  Array.from({ length: 24 }, (_, index) => {
    const number = index + 1;

    return {
      id: number,
      name: `Page ${number}`,
      description: `Description page ${number}`,
      is_active: number % 4 !== 0,
      created_at: `2026-${String((index % 12) + 1).padStart(2, "0")}-10T03:00:00.000Z`,
    };
  });

export const pagesMock = createMockCrud<Page>({
  path: "/cms/pages",
  label: "Page",
  createItems: createPageSamples,
  searchIn: ["name"],
  unique: ["name"],
});
