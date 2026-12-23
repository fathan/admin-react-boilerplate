import { useEffect, useRef } from "react";

import { getActions, getModulePermissions, setPermissions, type MatrixModule } from "./utils";

export type { MatrixModule } from "./utils";

export interface AppPermissionMatrixProps {
  modules: readonly MatrixModule[];
  /** Izin yang diberikan, mis. `["tags.view", "tags.create"]`. */
  value: readonly string[];
  onChange?: (value: string[]) => void;
  /** Hanya untuk dilihat. Default: `false`. */
  isReadOnly?: boolean;
  /** Izin yang boleh diubah user ini. Default: semua. */
  canGrant?: (permission: string) => boolean;
  /** Judul tindakan, mis. `{ update: "Edit" }`. */
  actionLabels?: Record<string, string>;
  labels?: Partial<typeof DEFAULT_LABELS>;
  className?: string;
}

const DEFAULT_LABELS = { caption: "Izin", module: "Modul", all: "Semua" };

interface CheckboxProps {
  label: string;
  /** Izin yang diwakili kotak ini. */
  permissions: string[];
  value: readonly string[];
  isDisabled: boolean;
  onToggle: (isGranted: boolean) => void;
}

const MatrixCheckbox = ({ label, permissions, value, isDisabled, onToggle }: CheckboxProps) => {
  const ref = useRef<HTMLInputElement>(null);
  const count = permissions.filter((permission) => value.includes(permission)).length;
  const isChecked = permissions.length > 0 && count === permissions.length;
  const isPartial = count > 0 && !isChecked;

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = isPartial;
  }, [isPartial]);

  return (
    // Area kliknya selebar sel, bukan hanya kotaknya
    <label className={`flex h-11 items-center justify-center ${isDisabled ? "cursor-not-allowed" : "cursor-pointer"}`}>
      <input
        ref={ref}
        type="checkbox"
        aria-label={label}
        checked={isChecked}
        disabled={isDisabled}
        onChange={() => onToggle(!isChecked)}
        className="h-4 w-4 cursor-[inherit] accent-digital-blue-500 disabled:opacity-50 dark:accent-digital-blue-400 dark:[color-scheme:dark]"
      />
    </label>
  );
};

const HEAD = "bg-gray-50 px-3 py-2.5 text-xs font-semibold uppercase tracking-wide text-gray-600 dark:bg-dark-raised dark:text-gray-300";
const LINE = "border-gray-200 dark:border-white/10";

/**
 * Organism: tabel centang izin, satu baris per modul dan satu kolom per tindakan. Kotak di judul kolom
 * dan di kolom "Semua" mencentang sekaligus.
 */
const AppPermissionMatrix = ({
  modules,
  value,
  onChange,
  isReadOnly = false,
  canGrant = () => true,
  actionLabels = {},
  labels,
  className = "",
}: AppPermissionMatrixProps) => {
  const text = { ...DEFAULT_LABELS, ...labels };
  const actions = getActions(modules);
  const getLabel = (action: string) => actionLabels[action] ?? action;

  const renderCheckbox = (label: string, permissions: string[]) => {
    const grantable = permissions.filter(canGrant);
    // Yang tidak boleh diubah tidak ikut dihitung, supaya "Semua" tetap bisa tercentang penuh
    const shown = grantable.length ? grantable : permissions;
    return (
      <MatrixCheckbox
        label={label}
        permissions={shown}
        value={value}
        isDisabled={isReadOnly || grantable.length === 0}
        onToggle={(isGranted) => {
          const next = setPermissions(value, modules, grantable, isGranted);
          // Mencabut `view` bisa ikut mencabut izin yang tidak boleh diubah user ini; kembalikan
          const isLocked = (permission: string) => !canGrant(permission) && value.includes(permission);
          onChange?.([...next, ...value.filter((permission) => isLocked(permission) && !next.includes(permission))]);
        }}
      />
    );
  };

  return (
    <div className={`overflow-x-auto rounded-xl border ${LINE} ${className}`}>
      <table className="w-full border-separate border-spacing-0 text-sm">
        <caption className="sr-only">{text.caption}</caption>
        <thead>
          <tr>
            <th scope="col" className={`${HEAD} sticky left-0 z-[1] text-left`}>{text.module}</th>
            {actions.map((action) => (
              <th key={action} scope="col" className={`${HEAD} min-w-20 text-center`}>{getLabel(action)}</th>
            ))}
            <th scope="col" className={`${HEAD} min-w-20 border-l ${LINE} text-center`}>{text.all}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row" className={`sticky left-0 z-[1] border-b bg-white px-3 text-left font-semibold dark:bg-dark-surface ${LINE}`}>
              {text.all}
            </th>
            {actions.map((action) => (
              <td key={action} className={`border-b ${LINE}`}>
                {renderCheckbox(
                  `${text.all}: ${getLabel(action)}`,
                  modules.filter((module) => module.actions.includes(action)).map((module) => `${module.key}.${action}`)
                )}
              </td>
            ))}
            <td className={`border-b border-l ${LINE}`}>
              {renderCheckbox(text.all, modules.flatMap(getModulePermissions))}
            </td>
          </tr>
          {modules.map((module) => (
            <tr key={module.key} className="group">
              <th
                scope="row"
                className={`sticky left-0 z-[1] whitespace-nowrap border-b bg-white px-3 text-left font-medium transition-colors group-last:border-b-0 group-hover:bg-gray-50 dark:bg-dark-surface dark:group-hover:bg-dark-hover ${LINE}`}
              >
                {module.label}
              </th>
              {actions.map((action) => (
                <td key={action} className={`border-b text-center transition-colors group-last:border-b-0 group-hover:bg-gray-50 dark:group-hover:bg-dark-hover ${LINE}`}>
                  {module.actions.includes(action) ? (
                    renderCheckbox(`${module.label}: ${getLabel(action)}`, [`${module.key}.${action}`])
                  ) : (
                    <span aria-hidden="true" className="text-gray-300 dark:text-gray-600">-</span>
                  )}
                </td>
              ))}
              <td className={`border-b border-l transition-colors group-last:border-b-0 group-hover:bg-gray-50 dark:group-hover:bg-dark-hover ${LINE}`}>
                {renderCheckbox(`${module.label}: ${text.all}`, getModulePermissions(module))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AppPermissionMatrix;
