import type { FormComplexOptions, FormComplexValues } from "@/types/form-complex.types";
import { api, postFormData } from "./api";

const PATH = "/cms/form-complex";

export const formComplexService = {
  getOptions: async () => {
    const { data } = await api.get<FormComplexOptions>(`${PATH}/options`);
    return data;
  },

  /** Kirim seluruh nilai form (semua tab) dalam satu request. */
  submit: async ({ personal, address, preferences, attachments }: FormComplexValues) => {
    const { data } = await postFormData(PATH, {
      ...personal,
      ...address,
      ...preferences,
      ...attachments,
    });
    return data;
  },
};
