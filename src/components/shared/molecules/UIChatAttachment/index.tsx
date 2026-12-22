import { Download, FileText } from "lucide-react";

import { formatFileSize } from "@/components/shared/atoms/BaseNumberFormat/utils";

import { AudioPlayer } from "./AudioPlayer";

export type ChatImage = { type: "image"; src: string; alt: string };

export type ChatAttachment =
  | ChatImage
  | { type: "video"; src: string; poster?: string }
  /** `size` dalam byte. Tanpa `url`, file tampil tetapi tidak bisa diunduh. */
  | { type: "file"; name: string; size?: number; url?: string }
  /** `duration` dalam detik. */
  | { type: "audio"; src: string; duration?: number }
  | { type: "link"; url: string; title: string; description?: string; image?: string };

export interface UIChatAttachmentProps {
  attachments: ChatAttachment[];
  /** Dipanggil dengan posisi gambar di antara gambar lain. Tanpa ini, gambar tidak bisa diklik. */
  onOpenImage?: (index: number) => void;
}

const MAX_IMAGES = 4;

const getHostname = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

const Images = ({ images, onOpen }: { images: ChatImage[]; onOpen?: (index: number) => void }) => {
  const visible = images.slice(0, MAX_IMAGES);
  const hiddenCount = images.length - visible.length;
  const isSingle = images.length === 1;

  return (
    <div className={`grid w-72 max-w-full gap-0.5 ${isSingle ? "" : "grid-cols-2"}`}>
      {visible.map((image, index) => {
        const isWide = visible.length === 3 && index === 0;
        const className = `relative block w-full overflow-hidden ${isSingle || isWide ? "h-44" : "h-32"} ${isWide ? "col-span-2" : ""}`;
        const content = (
          <>
            <img src={image.src} alt={image.alt} loading="lazy" className="h-full w-full object-cover" />
            {hiddenCount > 0 && index === visible.length - 1 && (
              <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-xl font-semibold text-white">
                +{hiddenCount}
              </span>
            )}
          </>
        );

        return onOpen ? (
          <button
            key={`${index}-${image.src}`}
            type="button"
            aria-label={`Buka gambar: ${image.alt}`}
            onClick={() => onOpen(index)}
            className={`${className} cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white`}
          >
            {content}
          </button>
        ) : (
          <div key={`${index}-${image.src}`} className={className}>
            {content}
          </div>
        );
      })}
    </div>
  );
};

const FileItem = ({ name, size, url }: Extract<ChatAttachment, { type: "file" }>) => {
  const content = (
    <>
      <FileText className="h-6 w-6 shrink-0" aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{name}</span>
        {size !== undefined && <span className="block text-xs opacity-80">{formatFileSize(size)}</span>}
      </span>
      {url && <Download className="h-4 w-4 shrink-0" aria-hidden="true" />}
    </>
  );
  const className = "flex w-64 max-w-full items-center gap-3 px-4 py-3 text-sm";

  return url ? (
    <a href={url} download={name} aria-label={`Unduh ${name}`} className={`${className} hover:underline`}>
      {content}
    </a>
  ) : (
    <div className={className}>{content}</div>
  );
};

const LinkPreview = ({ url, title, description, image }: Extract<ChatAttachment, { type: "link" }>) => (
  <a href={url} target="_blank" rel="noopener noreferrer" className="block w-72 max-w-full text-sm">
    {image && <img src={image} alt="" loading="lazy" className="h-36 w-full object-cover" />}
    <span className="block bg-black/10 px-4 py-3 dark:bg-white/10">
      <span className="block text-xs opacity-80">{getHostname(url)}</span>
      <span className="mt-0.5 line-clamp-2 font-semibold">{title}</span>
      {description && <span className="mt-0.5 line-clamp-2 text-xs opacity-80">{description}</span>}
    </span>
  </a>
);

/** Molecule: lampiran pesan. Beberapa gambar digabung menjadi satu susunan. */
const UIChatAttachment = ({ attachments, onOpenImage }: UIChatAttachmentProps) => {
  const images = attachments.filter((item): item is ChatImage => item.type === "image");

  return (
    <>
      {images.length > 0 && <Images images={images} onOpen={onOpenImage} />}
      {attachments.map((item, index) => {
        switch (item.type) {
          case "file":
            return <FileItem key={index} {...item} />;
          case "audio":
            return <AudioPlayer key={index} src={item.src} duration={item.duration} />;
          case "link":
            return <LinkPreview key={index} {...item} />;
          case "video":
            return (
              // eslint-disable-next-line jsx-a11y/media-has-caption
              <video key={index} src={item.src} poster={item.poster} controls preload="metadata" className="max-h-72 w-72 max-w-full" />
            );
          default:
            return null;
        }
      })}
    </>
  );
};

export default UIChatAttachment;
