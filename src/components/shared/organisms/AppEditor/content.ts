import { Node, type Descendant } from "slate";

const toParagraph = (text: string): Descendant[] => [{ type: "paragraph", children: [{ text }] }];

/** Isi tersimpan menjadi dokumen Slate. Teks yang bukan JSON dari editor ini menjadi satu paragraf. */
export const parseEditorContent = (value: string): Descendant[] => {
  if (!value) return toParagraph("");
  try {
    const content: unknown = JSON.parse(value);
    if (Array.isArray(content) && content.length > 0 && Node.isNodeList(content)) return content as Descendant[];
  } catch {
    // Bukan JSON: tampilkan apa adanya
  }
  return toParagraph(value);
};

/** Dokumen Slate menjadi teks JSON untuk disimpan, atau `""` jika tidak ada tulisannya. */
export const serializeEditorContent = (content: Descendant[]) =>
  content.some((node) => Node.string(node).trim()) ? JSON.stringify(content) : "";
