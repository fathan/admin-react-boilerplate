import type { ApiResponse } from "@/types/api.types";
import type { CreateUserPayload, UpdateUserPayload, User } from "@/types/user.types";
import { postFormData } from "./api";
import { createCrudService } from "./crud.service";

const PATH = "/cms/users";

export const userService = {
  ...createCrudService<User, CreateUserPayload, UpdateUserPayload>(PATH),

  createFormData: async (payload: CreateUserPayload) => {
    const { data } = await postFormData<ApiResponse<User>>(PATH, { ...payload });
    return data;
  },
};
