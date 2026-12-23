import type { CreateTagPayload, Tag, UpdateTagPayload } from "@/types/tag.types";
import { createCrudService } from "./crud.service";

export const tagService = createCrudService<Tag, CreateTagPayload, UpdateTagPayload>("/cms/tags");
