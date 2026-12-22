import { Fragment } from "react";

import BaseHighlightText from "@/components/shared/atoms/BaseHighlightText";

type ChatTextProps = {
  text: string;
  /** Nama yang ditebalkan saat ditulis dengan `@`. */
  mentions?: string[];
  /** Kata yang ditandai, mis. hasil pencarian. */
  highlight?: string;
};

const URL_PATTERN = "https?:\\/\\/[^\\s<]+[^\\s<.,:;!?\"')\\]]";
const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Teks pesan. Link dan sebutan dikenali otomatis, HTML tidak dijalankan. */
export const ChatText = ({ text, mentions = [], highlight }: ChatTextProps) => {
  // Nama terpanjang dulu, supaya "@Rani Kusuma" tidak terpotong menjadi "@Rani"
  const names = [...mentions].sort((a, b) => b.length - a.length).map(escapeRegExp);
  const patterns = [URL_PATTERN, ...(names.length ? [`@(?:${names.join("|")})(?!\\p{L})`] : [])];

  return (
    <>
      {text.split(new RegExp(`(${patterns.join("|")})`, "gu")).map((part, index) => {
        const content = <BaseHighlightText text={part} highlight={highlight} />;
        if (index % 2 === 0) return <Fragment key={index}>{content}</Fragment>;
        if (part.startsWith("@")) {
          return (
            <span key={index} className="font-semibold">
              {content}
            </span>
          );
        }
        return (
          <a key={index} href={part} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
            {content}
          </a>
        );
      })}
    </>
  );
};
