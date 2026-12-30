import { useState } from "react";
import { Clipboard } from "@chakra-ui/react";
import { Check, Copy, FileCode, Terminal, WrapText } from "lucide-react";
import { Highlight } from "prism-react-renderer";

import { monokaiTheme } from "./monokaiTheme";

export interface UICodeSnippetProps {
  code: string;
  /** Bahasa Prism, mis. `"tsx"`, `"json"`, `"bash"`, atau `"markup"` untuk HTML. Default: `"tsx"`. */
  language?: string;
  /** Teks di tab, mis. `"src/App.tsx"`. Default: nama bahasanya. */
  fileName?: string;
  /** Default: `true`. */
  showLineNumbers?: boolean;
  /** Nomor baris yang disorot, dimulai dari 1. */
  highlightLines?: number[];
  /** Lipat baris yang panjang sejak awal. Pengguna tetap bisa menggantinya. Default: `false`. */
  isWrappedByDefault?: boolean;
  /** Tinggi maksimal area kode, mis. `"20rem"`. Sisanya bisa di-scroll. */
  maxHeight?: string | number;
}

const LANGUAGE_LABELS: Record<string, string> = {
  bash: "Terminal",
  css: "CSS",
  js: "JavaScript",
  json: "JSON",
  jsx: "JSX",
  markup: "HTML",
  ts: "TypeScript",
  tsx: "TSX",
};

const toolClass =
  "flex h-7 items-center gap-1.5 rounded px-2 text-xs transition-colors hover:bg-white/10 hover:text-white " +
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-digital-blue-400";

/**
 * Potongan kode dengan tampilan code editor: tab nama file, nomor baris, tombol salin,
 * dan tombol untuk melipat baris panjang. Selalu gelap, juga di mode terang.
 */
const UICodeSnippet = ({
  code,
  language = "tsx",
  fileName,
  showLineNumbers = true,
  isWrappedByDefault = false,
  highlightLines = [],
  maxHeight,
}: UICodeSnippetProps) => {
  const [isWrapped, setIsWrapped] = useState(isWrappedByDefault);
  const source = code.trim();
  const title = fileName ?? LANGUAGE_LABELS[language] ?? language;
  const FileIcon = language === "bash" ? Terminal : FileCode;

  return (
    <Clipboard.Root
      value={source}
      timeout={2000}
      className="min-w-0 overflow-hidden rounded-lg border border-black/20 bg-[#272822] text-gray-300 dark:border-white/10"
    >
      <div className="flex items-stretch justify-between gap-2 bg-[#1b1c18]">
        <div className="flex min-w-0 items-center gap-2 border-t-2 border-digital-blue-400 bg-[#272822] px-3 py-2 text-xs text-gray-100">
          <FileIcon className="h-3.5 w-3.5 shrink-0 text-digital-blue-300" aria-hidden="true" />
          <span className="truncate" title={title}>
            {title}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1 pr-2">
          <button
            type="button"
            aria-label="Lipat baris panjang"
            title="Lipat baris panjang"
            aria-pressed={isWrapped}
            onClick={() => setIsWrapped((value) => !value)}
            className={`${toolClass} ${isWrapped ? "bg-white/10 text-white" : ""}`}
          >
            <WrapText className="h-3.5 w-3.5" />
          </button>
          <Clipboard.Context>
            {({ copied }) => (
              <Clipboard.Trigger className={toolClass} aria-label={copied ? "Kode tersalin" : "Salin kode"}>
                {copied ? <Check className="h-3.5 w-3.5 text-green-400" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? "Tersalin" : "Salin"}</span>
              </Clipboard.Trigger>
            )}
          </Clipboard.Context>
        </div>
      </div>

      <Highlight theme={monokaiTheme} code={source} language={language}>
        {({ style, tokens, getLineProps, getTokenProps }) => (
          <pre
            dir="ltr"
            style={{ ...style, maxHeight }}
            className="overflow-auto py-3 text-[13px] leading-relaxed [&::-webkit-scrollbar-corner]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-white/20 [&::-webkit-scrollbar-track]:bg-transparent"
          >
            {/* `w-max` membuat padding kanan tetap ada saat baris panjang digeser */}
            <code className={`block min-w-full font-mono ${isWrapped ? "" : "w-max"}`}>
              {tokens.map((line, lineIndex) => {
                const { className, style: lineStyle } = getLineProps({ line });
                const isHighlighted = highlightLines.includes(lineIndex + 1);

                return (
                  <span
                    key={lineIndex}
                    data-highlighted={isHighlighted || undefined}
                    className={`flex ${isHighlighted ? "bg-[#32312a]" : ""} ${className}`}
                    style={lineStyle}
                  >
                    {/* Nomor diam saat kode digeser, dan tidak ikut terpilih saat teks diblok */}
                    {showLineNumbers && (
                      <span
                        aria-hidden="true"
                        style={{ minWidth: `calc(${String(tokens.length).length}ch + 2rem)` }}
                        className={`sticky left-0 shrink-0 select-none pl-4 pr-4 text-right text-[#a0a09a] ${
                          isHighlighted ? "bg-[#32312a]" : "bg-[#272822]"
                        }`}
                      >
                        {lineIndex + 1}
                      </span>
                    )}
                    <span
                      className={`min-w-0 flex-1 pr-4 ${showLineNumbers ? "" : "pl-4"} ${
                        isWrapped ? "whitespace-pre-wrap [overflow-wrap:anywhere]" : ""
                      }`}
                    >
                      {line.map((token, tokenIndex) => (
                        <span key={tokenIndex} {...getTokenProps({ token })} />
                      ))}
                    </span>
                  </span>
                );
              })}
            </code>
          </pre>
        )}
      </Highlight>
    </Clipboard.Root>
  );
};

export default UICodeSnippet;
