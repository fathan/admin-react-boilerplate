import type { ZodType } from "zod";

export interface ImportColumn {
  /** Nama field pada `schema` */
  key: string;
  /** Judul kolom di file. Huruf besar dan kecil dianggap sama. */
  header: string;
  /** `false` jika kolomnya boleh tidak ada di file. Default: `true`. */
  isRequired?: boolean;
  /** Contoh isi di file template */
  example?: string;
  /** Isinya disembunyikan di pratinjau, misalnya password */
  isSecret?: boolean;
}

export interface ParsedRow<T> {
  /** Nomor baris seperti di Excel, jadi baris data pertama adalah 2 */
  rowNumber: number;
  cells: Record<string, string>;
  /** Kosong jika barisnya bermasalah */
  data?: T;
  /** Pesan error per `key` kolom */
  errors: Record<string, string>;
}

interface ParseImportOptions<T> {
  columns: ImportColumn[];
  schema: ZodType<T>;
  uniqueKey?: string;
  maxRows: number;
}

const normalize = (text: string) => text.trim().toLowerCase();

/** Cocokkan kolom, lalu validasi setiap baris. Melempar Error jika file-nya tidak bisa dipakai. */
export const parseImport = <T>(
  [headerRow = [], ...dataRows]: string[][],
  { columns, schema, uniqueKey, maxRows }: ParseImportOptions<T>
): ParsedRow<T>[] => {
  const headers = headerRow.map(normalize);
  const positions = columns.map(({ key, header }) => ({ key, position: headers.indexOf(normalize(header)) }));

  const missingColumns = columns.filter(
    ({ header, isRequired = true }) => isRequired && !headers.includes(normalize(header))
  );
  if (missingColumns.length) {
    throw new Error(`Missing columns: ${missingColumns.map(({ header }) => header).join(", ")}`);
  }

  const filledRows = dataRows
    .map((row, index) => ({ row, rowNumber: index + 2 }))
    .filter(({ row }) => row.some(Boolean));

  if (!filledRows.length) throw new Error("This file has no data below the column titles.");
  if (filledRows.length > maxRows) {
    throw new Error(`This file has ${filledRows.length} rows. The limit is ${maxRows} rows per import.`);
  }

  const firstRowByValue = new Map<string, number>();

  return filledRows.map(({ row, rowNumber }) => {
    const cells = Object.fromEntries(positions.map(({ key, position }) => [key, row[position] ?? ""]));
    const result = schema.safeParse(cells);
    const errors: Record<string, string> = {};

    result.error?.issues.forEach(({ path, message }) => {
      errors[String(path[0])] ??= message;
    });

    const uniqueValue = uniqueKey && normalize(cells[uniqueKey] ?? "");
    if (uniqueKey && uniqueValue) {
      const firstRow = firstRowByValue.get(uniqueValue);
      if (firstRow) errors[uniqueKey] ??= `Same as row ${firstRow}`;
      else firstRowByValue.set(uniqueValue, rowNumber);
    }

    return { rowNumber, cells, errors, data: Object.keys(errors).length ? undefined : result.data };
  });
};
