import type { ApiResponse } from "@/types/api.types";
import type { CreateRolePayload, RoleItem, RoleOption, UpdateRolePayload } from "@/types/role.types";
import { api } from "./api";
import { createCrudService } from "./crud.service";

const PATH = "/cms/roles";

export const roleService = {
  ...createCrudService<RoleItem, CreateRolePayload, UpdateRolePayload>(PATH),

  /** Terbuka untuk yang boleh membuat atau mengubah user, walau tidak boleh membuka halaman Roles. */
  options: async () => {
    const { data } = await api.get<ApiResponse<RoleOption[]>>(`${PATH}/options`);
    return data;
  },
};
