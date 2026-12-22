import type { KeyboardEvent } from "react";

import BaseHighlightText from "@/components/shared/atoms/BaseHighlightText";
import { formatListTime, getSnippet } from "@/components/shared/molecules/UIChatListItem/utils";

import type { ChatMessageResult } from "./types";

type MessageResultsProps = {
  results: ChatMessageResult[];
  query: string;
  onSelect: (result: ChatMessageResult) => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
};

/** Pesan yang cocok dengan pencarian, dari semua percakapan. */
export const MessageResults = ({ results, query, onSelect, onKeyDown }: MessageResultsProps) => (
  <ul aria-label="Pesan yang cocok" className="m-0 list-none p-0">
    {results.map((result) => (
      <li key={result.id}>
        <button
          type="button"
          data-chat-row
          onClick={() => onSelect(result)}
          onKeyDown={onKeyDown}
          className="flex w-full cursor-pointer flex-col gap-0.5 rounded-lg px-3 py-2 text-left hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-digital-blue-500 dark:hover:bg-white/5"
        >
          <span className="flex w-full items-center gap-2">
            <span className="truncate text-sm font-medium">{result.conversationName}</span>
            <span className="ml-auto shrink-0 text-xs text-gray-600 dark:text-gray-400">{formatListTime(result.sentAt)}</span>
          </span>
          <span className="block w-full truncate text-xs text-gray-600 dark:text-gray-400">
            {result.authorName && `${result.authorName}: `}
            <BaseHighlightText text={getSnippet(result.text, query)} highlight={query} />
          </span>
        </button>
      </li>
    ))}
  </ul>
);
