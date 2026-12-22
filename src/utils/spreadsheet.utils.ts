// Library-nya dimuat saat dibutuhkan saja, supaya tidak menambah ukuran halaman lain.

const toText = (cell: unknown) => {
  if (cell === null || cell === undefined) return "";
  if (cell instanceof Date) return cell.toISOString().slice(0, 10);
  return String(cell).trim();
};

const readExcel = async (file: File): Promise<unknown[][]> => {
  const { readSheet } = await import("read-excel-file/universal");

  try {
    return await readSheet(file);
  } catch {
    throw new Error("This Excel file could not be read. Try saving it again as .xlsx.");
  }
};

/** Pemisah yang paling banyak di baris judul. Excel berbahasa Indonesia memakai titik koma. */
const detectDelimiter = (text: string) => {
  const headerLine = text.split(/\r?\n/, 1)[0]!;
  const countOf = (delimiter: string) => headerLine.split(delimiter).length;

  return [",", ";", "\t"].reduce((best, delimiter) => (countOf(delimiter) > countOf(best) ? delimiter : best));
};

const readCsv = async (file: File): Promise<unknown[][]> => {
  const { default: Papa } = await import("papaparse");
  const text = (await file.text()).replace(/^\uFEFF/, "");

  return Papa.parse<string[]>(text, { delimiter: detectDelimiter(text) }).data;
};

/**
 * Baca sheet pertama dari file .xlsx atau .csv. Semua sel menjadi teks, dan tanggal
 * menjadi `yyyy-MM-dd`. Baris kosong di tengah tetap ada, supaya nomor barisnya cocok.
 */
export const readSpreadsheet = async (file: File): Promise<string[][]> => {
  const extension = file.name.split(".").pop()?.toLowerCase();

  if (extension !== "xlsx" && extension !== "csv") {
    throw new Error("Only .xlsx and .csv files are supported.");
  }

  const rows = extension === "xlsx" ? await readExcel(file) : await readCsv(file);
  const texts = rows.map((row) => row.map(toText));

  while (texts.length && texts[texts.length - 1]!.every((cell) => !cell)) texts.pop();
  return texts;
};

/** Buat file .xlsx dengan judul kolom tebal. Semua sel ditulis sebagai teks. */
export const createSpreadsheet = async (headers: string[], rows: string[][]): Promise<Blob> => {
  const { default: writeExcelFile } = await import("write-excel-file/universal");

  return writeExcelFile(
    [
      headers.map((value) => ({ value, type: String, fontWeight: "bold" as const })),
      ...rows.map((row) => row.map((value) => ({ value, type: String }))),
    ],
    { columns: headers.map((header) => ({ width: Math.max(18, header.length + 4) })) }
  ).toBlob();
};

export const downloadBlob = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
};
