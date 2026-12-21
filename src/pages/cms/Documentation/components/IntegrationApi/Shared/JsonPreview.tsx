import { DocCode } from "@/pages/cms/Documentation/components/Shared/DocCode";

type JsonPreviewProps = {
  value: unknown;
  label?: string;
  /** Teks saat `value` masih `undefined`. */
  emptyText?: string;
};

/** Tampilkan nilai apa pun sebagai JSON yang rapi, dengan tinggi maksimal supaya kartu tidak memanjang. */
export const JsonPreview = ({ value, label, emptyText = "Belum ada data." }: JsonPreviewProps) => (
  <div className="flex min-w-0 flex-col gap-1">
    {label && <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</span>}
    {value === undefined ? (
      <span className="text-sm text-gray-500">{emptyText}</span>
    ) : (
      <div className="max-h-80 overflow-auto rounded-lg">
        <DocCode code={JSON.stringify(value, null, 2)} language="json" />
      </div>
    )}
  </div>
);
