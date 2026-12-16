import { jsPDF } from "jspdf";

/** PDF contoh untuk demo, dibuat di browser supaya tidak perlu menyimpan file PDF di proyek. */
export const createSamplePdf = (pageCount = 3) => {
  const doc = new jsPDF();
  doc.setProperties({ title: "Laporan Contoh" }); // tampil sebagai judul di toolbar viewer

  for (let page = 1; page <= pageCount; page++) {
    if (page > 1) doc.addPage();
    doc.setFontSize(22).text(`Laporan Contoh, Halaman ${page}`, 20, 30);
    doc.setFontSize(12).text("Dokumen ini dibuat otomatis untuk mencoba komponen UIPdfPreview.", 20, 45);

    for (let row = 1; row <= 12; row++) {
      doc.text(`${row}. Baris contoh ke-${row} di halaman ${page}`, 20, 55 + row * 10);
    }
  }

  return doc.output("blob");
};
