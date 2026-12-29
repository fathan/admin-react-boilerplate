import type { ApiResponse } from "@/types/api.types";
import { postFormData } from "./api";

export const uploadService = {
  /** Unggah satu file (field `file`), lalu terima alamatnya. Alamat itulah yang disimpan di data. */
  upload: async (file: File) => {
    const { data } = await postFormData<ApiResponse<{ url: string }>>("/cms/uploads", { file });
    return data.data.url;
  },
};
