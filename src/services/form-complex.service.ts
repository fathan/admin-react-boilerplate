import { api } from "./api";
import type {
  FormComplexOptions,
  FormComplexValues,
} from "@/types/form-complex.types";

/**
 * Ubah seluruh nilai form (semua tab) menjadi FormData.
 * Array dikirim sebagai key yang berulang (contoh: interests=a&interests=b).
 */
export const toFormComplexFormData = (values: FormComplexValues) => {
  const formData = new FormData();

  const flat = {
    ...values.personal,
    ...values.address,
    ...values.preferences,
    ...values.attachments,
  };

  Object.entries(flat).forEach(([key, value]) => {
    if (value === undefined || value === null) return;

    if (Array.isArray(value)) {
      value.forEach((item) => {
        formData.append(key, item instanceof File ? item : String(item));
      });
      return;
    }

    if (value instanceof File) {
      formData.append(key, value);
      return;
    }

    formData.append(key, String(value));
  });

  return formData;
};

export const formComplexService = {
  async getOptions(): Promise<FormComplexOptions> {
    const response = await api.get<FormComplexOptions>(
      "/cms/form-complex/options",
    );
    return response.data;
  },

  async submit(values: FormComplexValues) {
    const response = await api.post(
      "/cms/form-complex",
      toFormComplexFormData(values),
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    );
    return response.data;
  },
};
