import { create } from "zustand";
import { devtools } from "zustand/middleware";

import type { FormComplexValues, TabKey } from "@/types/form-complex.types";

export const initialFormComplexValues: FormComplexValues = {
  personal: {
    fullName: "",
    email: "",
    phone: "",
    birthDate: "",
    gender: "",
  },
  address: {
    address: "",
    province: "",
    city: "",
    postalCode: "",
  },
  preferences: {
    interests: [],
    newsletter: true,
    theme: "system",
    notes: "",
    rating: 0,
  },
  attachments: {
    avatar: [],
    documents: [],
  },
};

type FormComplexState = {
  /** Tab yang sedang aktif */
  activeTab: TabKey;
  /** Nilai semua tab, dipisah per key tab */
  values: FormComplexValues;
  setActiveTab: (tab: TabKey) => void;
  /** Update nilai satu tab saja, tab lain tidak ikut berubah */
  setTabValues: <K extends TabKey>(tab: K, values: FormComplexValues[K]) => void;
  reset: () => void;
};

export const useFormComplexStore = create<FormComplexState>()(
  devtools(
    (set) => ({
      activeTab: "personal",
      values: initialFormComplexValues,

      setActiveTab: (activeTab) => set({ activeTab }, false, "setActiveTab"),

      setTabValues: (tab, values) =>
        set(
          (state) => ({
            values: { ...state.values, [tab]: values },
          }),
          false,
          `setTabValues/${tab}`,
        ),

      reset: () =>
        set(
          {
            activeTab: "personal",
            values: initialFormComplexValues,
          },
          false,
          "reset",
        ),
    }),
    { name: "FormComplexStore" },
  ),
);
