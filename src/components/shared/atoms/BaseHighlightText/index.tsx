import { Fragment } from "react";

export interface BaseHighlightTextProps {
  text: string;
  /** Kata yang ditandai, mis. isi kolom pencarian. Huruf besar dan kecil dianggap sama. */
  highlight?: string;
}

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Atom: teks dengan kata yang cocok ditandai. */
const BaseHighlightText = ({ text, highlight }: BaseHighlightTextProps) => {
  const query = highlight?.trim();
  if (!query) return <>{text}</>;

  // Bagian ganjil adalah kata yang cocok
  return (
    <>
      {text.split(new RegExp(`(${escapeRegExp(query)})`, "gi")).map((part, index) =>
        index % 2 ? (
          <mark key={index} className="rounded-sm bg-yellow-300 text-gray-900">
            {part}
          </mark>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        )
      )}
    </>
  );
};

export default BaseHighlightText;
