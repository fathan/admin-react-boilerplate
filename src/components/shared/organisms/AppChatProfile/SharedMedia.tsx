import { useMemo, useState, type ReactNode } from "react";
import { Tabs } from "@chakra-ui/react";
import { Download, FileText, Link2 } from "lucide-react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import { formatFileSize } from "@/components/shared/atoms/BaseNumberFormat/utils";
import type { ChatMessage } from "@/components/shared/organisms/AppChatRoom";
import AppImageViewer from "@/components/shared/organisms/AppImageViewer";

import { getSharedItems } from "./utils";

const LIMIT = 6;
const TAB = "whitespace-nowrap px-1 text-xs";
const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-digital-blue-500";
const ROW = "flex items-center gap-3 rounded-lg p-2 text-sm";

interface LimitedProps<T> {
  items: T[];
  emptyText: string;
  className?: string;
  render: (item: T, index: number) => ReactNode;
}

/** Enam pertama, lalu sisanya setelah diminta. */
const Limited = <T,>({ items, emptyText, className, render }: LimitedProps<T>) => {
  const [isExpanded, setIsExpanded] = useState(false);
  if (!items.length) return <p className="py-6 text-center text-sm text-gray-600 dark:text-gray-400">{emptyText}</p>;

  return (
    <>
      <div className={className}>{(isExpanded ? items : items.slice(0, LIMIT)).map(render)}</div>
      {items.length > LIMIT && (
        <BaseButton size="xs" variant="ghost" width="full" mt={2} onClick={() => setIsExpanded(!isExpanded)}>
          {isExpanded ? "Tampilkan lebih sedikit" : `Lihat semua (${items.length})`}
        </BaseButton>
      )}
    </>
  );
};

/** Foto, file, dan tautan yang pernah dikirim di percakapan ini. */
export const SharedMedia = ({ messages }: { messages: ChatMessage[] }) => {
  const { images, files, links } = useMemo(() => getSharedItems(messages), [messages]);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  return (
    <>
      <Tabs.Root defaultValue="images" size="sm" fitted lazyMount colorPalette="primary">
        <Tabs.List>
          <Tabs.Trigger value="images" className={TAB}>Foto ({images.length})</Tabs.Trigger>
          <Tabs.Trigger value="files" className={TAB}>File ({files.length})</Tabs.Trigger>
          <Tabs.Trigger value="links" className={TAB}>Tautan ({links.length})</Tabs.Trigger>
        </Tabs.List>

        <Tabs.Content value="images">
          <Limited
            items={images}
            emptyText="Belum ada foto"
            className="grid grid-cols-3 gap-1.5"
            render={({ src, alt }, index) => (
              <button
                key={`${index}-${src}`}
                type="button"
                aria-label={`Buka gambar: ${alt}`}
                onClick={() => setViewerIndex(index)}
                className={`aspect-square cursor-pointer overflow-hidden rounded-lg bg-gray-100 dark:bg-white/10 ${FOCUS}`}
              >
                <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            )}
          />
        </Tabs.Content>

        <Tabs.Content value="files">
          <Limited
            items={files}
            emptyText="Belum ada file"
            render={({ name, size, url }, index) => {
              const content = (
                <>
                  <FileText className="h-5 w-5 shrink-0 text-gray-500 dark:text-gray-400" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{name}</span>
                    {size !== undefined && (
                      <span className="block text-xs text-gray-600 dark:text-gray-400">{formatFileSize(size)}</span>
                    )}
                  </span>
                  {url && <Download className="h-4 w-4 shrink-0" aria-hidden="true" />}
                </>
              );
              return url ? (
                <a
                  key={index}
                  href={url}
                  download={name}
                  aria-label={`Unduh ${name}`}
                  className={`${ROW} hover:bg-gray-50 dark:hover:bg-white/5 ${FOCUS}`}
                >
                  {content}
                </a>
              ) : (
                <div key={index} className={ROW}>
                  {content}
                </div>
              );
            }}
          />
        </Tabs.Content>

        <Tabs.Content value="links">
          <Limited
            items={links}
            emptyText="Belum ada tautan"
            render={({ url, title }) => (
              <a
                key={url}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className={`${ROW} hover:bg-gray-50 dark:hover:bg-white/5 ${FOCUS}`}
              >
                <Link2 className="h-5 w-5 shrink-0 text-gray-500 dark:text-gray-400" aria-hidden="true" />
                <span className="min-w-0 truncate">{title}</span>
              </a>
            )}
          />
        </Tabs.Content>
      </Tabs.Root>

      <AppImageViewer
        images={images}
        index={viewerIndex ?? 0}
        onIndexChange={setViewerIndex}
        open={viewerIndex !== null}
        onOpenChange={(open) => {
          if (!open) setViewerIndex(null);
        }}
      />
    </>
  );
};
