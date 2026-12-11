export const formComplexKeys = {
  all: ["form-complex"] as const,

  options: () => [...formComplexKeys.all, "options"] as const,
};
