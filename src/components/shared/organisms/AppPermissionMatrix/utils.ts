export interface MatrixModule {
  key: string;
  label: string;
  actions: readonly string[];
}

const toPermission = (module: MatrixModule, action: string) => `${module.key}.${action}`;

export const getModulePermissions = (module: MatrixModule) => module.actions.map((action) => toPermission(module, action));

/** Semua tindakan yang ada, urut sesuai kemunculannya. */
export const getActions = (modules: readonly MatrixModule[]) => [...new Set(modules.flatMap(({ actions }) => actions))];

/**
 * Beri atau cabut beberapa izin. Tindakan lain tidak berguna tanpa bisa melihat halamannya, jadi `view`
 * ikut diberikan, dan mencabut `view` mencabut semuanya di modul itu.
 */
export const setPermissions = (
  value: readonly string[],
  modules: readonly MatrixModule[],
  permissions: readonly string[],
  isGranted: boolean
) => {
  const next = new Set(value);

  permissions.forEach((permission) => {
    const module = modules.find((item) => permission.startsWith(`${item.key}.`));
    if (!module) return;
    const view = module.actions.includes("view") ? toPermission(module, "view") : undefined;

    if (isGranted) {
      next.add(permission);
      if (view) next.add(view);
    } else {
      next.delete(permission);
      if (permission === view) getModulePermissions(module).forEach((item) => next.delete(item));
    }
  });

  // Urutannya tetap, supaya form tidak dianggap berubah setelah dikembalikan seperti semula.
  // Izin yang tidak dikenal di sini dipertahankan, supaya tidak hilang saat disimpan.
  const known = modules.flatMap(getModulePermissions);
  return [...known.filter((item) => next.has(item)), ...value.filter((item) => !known.includes(item))];
};
