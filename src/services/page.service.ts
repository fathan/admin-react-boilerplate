import type { CreatePagePayload, Page, UpdatePagePayload } from "@/types/page.types";
import { createCrudService } from "./crud.service";

export const pageService = createCrudService<Page, CreatePagePayload, UpdatePagePayload>("/cms/pages");
