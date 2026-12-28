import { useEffect, useState } from "react";
import { CheckCircle2, Download } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import type { ZodType } from "zod";

import BaseButton from "@/components/shared/atoms/BaseButton";
import { BaseFileUpload } from "@/components/shared/atoms/BaseFileUpload";
import { AppModal } from "@/components/shared/organisms/AppModal";
import { getErrorMessage } from "@/utils/error.utils";
import { createSpreadsheet, downloadBlob, readSpreadsheet } from "@/utils/spreadsheet.utils";
import ImportPreview from "./ImportPreview";
import { parseImport, type ImportColumn, type ParsedRow } from "./parseImport";

export type { ImportColumn } from "./parseImport";

export interface ImportRow<T> {
  rowNumber: number;
  data: T;
}

export interface ImportFailure {
  rowNumber: number;
  message: string;
}

export interface AppImportDialogProps<T> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  columns: ImportColumn[];
  /** Validasi satu baris. Semua sel masuk sebagai teks, jadi ubah tipenya di sini bila perlu. */
  schema: ZodType<T>;
  /** Kolom yang isinya tidak boleh sama antarbaris, misalnya email */
  uniqueKey?: string;
  /** Default: 1000 */
  maxRows?: number;
  /** Nama file template tanpa ekstensi. Default: "import-template". */
  templateName?: string;
  /**
   * Simpan baris yang valid. Kembalikan baris yang ditolak server, atau array kosong.
   * Panggil `onProgress` dengan jumlah baris yang sudah diproses.
   */
  onImport: (rows: ImportRow<T>[], onProgress: (doneCount: number) => void) => Promise<ImportFailure[]>;
}

const countRows = (count: number) => `${count} ${count === 1 ? "row" : "rows"}`;

type ImportFlowProps<T> = Omit<AppImportDialogProps<T>, "open" | "onOpenChange" | "title"> & {
  onClose: () => void;
  onBusyChange: (isBusy: boolean) => void;
};

const ImportFlow = <T,>({
  columns,
  schema,
  uniqueKey,
  maxRows = 1000,
  templateName = "import-template",
  onImport,
  onClose,
  onBusyChange,
}: ImportFlowProps<T>) => {
  const { control, reset } = useForm<{ file?: File }>();
  const file = useWatch({ control, name: "file" });

  const [rows, setRows] = useState<ParsedRow<T>[]>();
  const [error, setError] = useState("");
  const [doneCount, setDoneCount] = useState<number>();
  const [failures, setFailures] = useState<ImportFailure[]>();

  const validRows = (rows ?? []).flatMap(({ rowNumber, data }) => (data ? [{ rowNumber, data }] : []));
  const isImporting = doneCount !== undefined;

  useEffect(() => {
    setRows(undefined);
    setError("");
    if (!file) return;

    let isCurrent = true; // Abaikan hasil file lama jika user sudah memilih file lain

    readSpreadsheet(file)
      .then((cells) => parseImport(cells, { columns, schema, uniqueKey, maxRows }))
      .then((parsedRows) => isCurrent && setRows(parsedRows))
      .catch((reason) => isCurrent && setError(getErrorMessage(reason)));

    return () => {
      isCurrent = false;
    };
    // Hanya file baru yang perlu dibaca ulang, bukan setiap kali parent dirender.
  }, [file]);

  const downloadTemplate = async () => {
    const template = await createSpreadsheet(
      columns.map(({ header }) => header),
      [columns.map(({ example = "" }) => example)]
    );
    downloadBlob(template, `${templateName}.xlsx`);
  };

  const startImport = async () => {
    setError("");
    setDoneCount(0);
    onBusyChange(true);

    try {
      setFailures(await onImport(validRows, setDoneCount));
    } catch (reason) {
      setError(getErrorMessage(reason));
    } finally {
      setDoneCount(undefined);
      onBusyChange(false);
    }
  };

  // ── Langkah 3: hasil ──
  if (failures) {
    const importedCount = validRows.length - failures.length;

    return (
      <div className="space-y-5">
        <div className="flex items-center gap-3">
          <CheckCircle2 className={`h-6 w-6 shrink-0 ${importedCount ? "text-green-500" : "text-gray-400"}`} />
          <p className="font-medium">{`${countRows(importedCount)} imported`}</p>
        </div>

        {failures.length > 0 && (
          <div>
            <p className="text-sm font-medium text-red-600 dark:text-red-400">
              {`${countRows(failures.length)} could not be imported`}
            </p>
            <ul className="mt-2 max-h-60 space-y-1 overflow-auto text-sm text-gray-600 dark:text-gray-300">
              {failures.map(({ rowNumber, message }) => (
                <li key={rowNumber}>{`Row ${rowNumber}: ${message}`}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex justify-end">
          <BaseButton colorPalette="primary" onClick={onClose}>
            Done
          </BaseButton>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* ── Langkah 1: pilih file ── */}
      {!rows && (
        <>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            {`Use an Excel (.xlsx) or CSV file with these columns: ${columns.map(({ header }) => header).join(", ")}.`}
          </p>
          <BaseFileUpload name="file" control={control} accept=".xlsx,.csv" />
        </>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300"
        >
          {error}
        </p>
      )}

      {/* ── Langkah 2: periksa isinya ── */}
      {rows && <ImportPreview columns={columns} rows={rows} />}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        {rows ? (
          <>
            <BaseButton variant="ghost" disabled={isImporting} onClick={() => reset({ file: undefined })}>
              Choose another file
            </BaseButton>
            <BaseButton
              colorPalette="primary"
              disabled={!validRows.length}
              isLoading={isImporting}
              loadingText={`Importing ${doneCount} of ${validRows.length}`}
              onClick={() => void startImport()}
            >
              {`Import ${countRows(validRows.length)}`}
            </BaseButton>
          </>
        ) : (
          <BaseButton variant="outline" leftIcon={<Download />} onClick={() => void downloadTemplate()}>
            Download template
          </BaseButton>
        )}
      </div>
    </div>
  );
};

/**
 * Organism: import data dari Excel atau CSV dalam tiga langkah: pilih file, periksa
 * isinya beserta kesalahannya, lalu simpan baris yang valid.
 */
const AppImportDialog = <T,>({ open, onOpenChange, title, ...flowProps }: AppImportDialogProps<T>) => {
  const [isBusy, setIsBusy] = useState(false);

  return (
    <AppModal
      open={open}
      // Selama menyimpan, dialog tidak bisa ditutup supaya hasilnya tetap terlihat.
      onOpenChange={(isOpen) => {
        if (!isBusy) onOpenChange(isOpen);
      }}
      title={title}
      size="xl"
      closeOnInteractOutside={false}
    >
      <ImportFlow {...flowProps} onClose={() => onOpenChange(false)} onBusyChange={setIsBusy} />
    </AppModal>
  );
};

export default AppImportDialog;
