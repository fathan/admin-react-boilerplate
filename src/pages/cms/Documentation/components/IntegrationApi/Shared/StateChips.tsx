type StateChipsProps = {
  /** Contoh: `{ isLoading, isFetching, status }`. Boolean `true` diberi warna hijau. */
  values: Record<string, boolean | string | number | null | undefined>;
};

const chipClass = (value: StateChipsProps["values"][string]) => {
  if (value === true) return "border-green-300 bg-green-50 text-green-700 dark:border-green-500/40 dark:bg-green-500/10 dark:text-green-300";
  if (value === false || value === null || value === undefined) {
    return "border-gray-200 bg-gray-50 text-gray-500 dark:border-white/10 dark:bg-white/5 dark:text-gray-400";
  }
  return "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/40 dark:bg-blue-500/10 dark:text-blue-300";
};

/** Deretan nilai state (React Query, form, dll.) yang berubah langsung saat demo dipakai. */
export const StateChips = ({ values }: StateChipsProps) => (
  <div className="flex flex-wrap gap-1.5">
    {Object.entries(values).map(([name, value]) => (
      <code key={name} className={`rounded-md border px-2 py-0.5 text-xs ${chipClass(value)}`}>
        {name}: {String(value)}
      </code>
    ))}
  </div>
);
