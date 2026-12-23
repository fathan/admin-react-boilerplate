import UICodeSnippet from "@/components/shared/molecules/UICodeSnippet";

type JsonPreviewProps = {
  value: unknown;
  label?: string;
  /** Teks saat `value` masih `undefined`. */
  emptyText?: string;
};

/** Tampilkan nilai apa pun sebagai JSON yang rapi, dengan tinggi maksimal supaya kartu tidak memanjang. */
export const JsonPreview = ({ value, label, emptyText = "Belum ada data." }: JsonPreviewProps) => (
  <div className="flex min-w-0 flex-col gap-1">
    {label && <span className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">{label}</span>}
    {value === undefined ? (
      <span className="text-sm text-gray-500 dark:text-gray-400">{emptyText}</span>
    ) : (
      <UICodeSnippet code={JSON.stringify(value, null, 2)} language="json" maxHeight="20rem" />
    )}
  </div>
);
