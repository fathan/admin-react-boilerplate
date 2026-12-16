const toFormDataValue = (value: unknown) => {
  if (value instanceof File) return value;
  if (typeof value === "boolean") return value ? "1" : "0";
  return String(value);
};

/**
 * Ubah object menjadi FormData dengan format yang dibaca Laravel:
 * - array memakai `key[]` (interests[]=a&interests[]=b), karena PHP hanya mengambil
 *   nilai terakhir dari key yang berulang
 * - boolean menjadi "1" / "0", karena aturan `boolean` menolak "true" / "false"
 * - nilai kosong (`undefined` / `null`) dilewati
 */
export const objectToFormData = (obj: Record<string, unknown>) => {
  const formData = new FormData();

  Object.entries(obj).forEach(([key, value]) => {
    const isArray = Array.isArray(value);
    const items: unknown[] = isArray ? value : [value];

    items.forEach((item) => {
      if (item === undefined || item === null) return;
      formData.append(isArray ? `${key}[]` : key, toFormDataValue(item));
    });
  });

  return formData;
};

export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));