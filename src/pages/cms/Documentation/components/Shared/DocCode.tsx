import { Highlight } from "prism-react-renderer";

import { monokaiTheme } from "./monokaiTheme";

type DocCodeProps = {
  code: string;
  /** Bahasa Prism. Default: `"tsx"`. */
  language?: string;
};

/** Blok kode dengan syntax highlight bertema Monokai */
export const DocCode = ({ code, language = "tsx" }: DocCodeProps) => (
  <Highlight theme={monokaiTheme} code={code.trim()} language={language}>
    {({ style, tokens, getLineProps, getTokenProps }) => (
      <pre
        style={style}
        className="overflow-x-auto rounded-lg p-4 text-[13px] leading-relaxed [&::-webkit-scrollbar-thumb]:bg-white/20 [&::-webkit-scrollbar-track]:bg-transparent"
      >
        {/* `w-max` membuat padding kanan tetap ada saat baris panjang digeser */}
        <code className="block w-max min-w-full font-mono">
          {tokens.map((line, lineIndex) => {
            const { className, style: lineStyle } = getLineProps({ line });

            return (
              <span key={lineIndex} className={`block ${className}`} style={lineStyle}>
                {line.map((token, tokenIndex) => (
                  <span key={tokenIndex} {...getTokenProps({ token })} />
                ))}
              </span>
            );
          })}
        </code>
      </pre>
    )}
  </Highlight>
);
