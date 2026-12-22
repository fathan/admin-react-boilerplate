import { ReactNode, useEffect, useRef, useState } from "react";
import { Dialog, Portal, Spinner } from "@chakra-ui/react";
import { ChevronLeft, ChevronRight, ImageOff, X, ZoomIn, ZoomOut } from "lucide-react";

export interface ViewerImage {
  src: string;
  alt: string;
  caption?: ReactNode;
}

export interface AppImageViewerProps {
  images: ViewerImage[];
  /** Gambar yang sedang ditampilkan, mulai dari 0. */
  index: number;
  onIndexChange: (index: number) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const SWIPE_DISTANCE = 50;

const controlClass =
  "h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors duration-200 hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-30";

interface ImageStageProps {
  image: ViewerImage;
  isZoomed: boolean;
  onToggleZoom: () => void;
  onSwipe: (direction: 1 | -1) => void;
}

/** Satu gambar beserta status muat, zoom, dan geserannya. */
const ImageStage = ({ image, isZoomed, onToggleZoom, onSwipe }: ImageStageProps) => {
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [origin, setOrigin] = useState("50% 50%");
  const touchStartX = useRef<number | null>(null);

  // Saat diperbesar, bagian yang terlihat mengikuti posisi mouse atau jari.
  const moveOrigin = (event: React.PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 100;
    const y = ((event.clientY - box.top) / box.height) * 100;
    setOrigin(`${x}% ${y}%`);
  };

  const handleTouchStart = (event: React.TouchEvent) => {
    touchStartX.current = event.changedTouches[0]!.clientX;
  };

  const handleTouchEnd = (event: React.TouchEvent) => {
    const start = touchStartX.current;
    touchStartX.current = null;
    if (start === null || isZoomed) return;

    const distance = event.changedTouches[0]!.clientX - start;
    if (Math.abs(distance) > SWIPE_DISTANCE) onSwipe(distance < 0 ? 1 : -1);
  };

  return (
    <div
      className={`relative flex min-h-0 min-w-0 flex-1 items-center justify-center overflow-hidden ${
        isZoomed ? "touch-none" : ""
      }`}
      onPointerMove={isZoomed ? moveOrigin : undefined}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {status === "loading" && <Spinner position="absolute" size="lg" color="white" />}

      {status === "failed" ? (
        <div className="flex flex-col items-center gap-3 text-white/70">
          <ImageOff className="h-10 w-10" />
          Image could not be loaded
        </div>
      ) : (
        // Untuk keyboard, zoom ada di tombol "Zoom in"
        // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
        <img
          src={image.src}
          alt={image.alt}
          draggable={false}
          onLoad={() => setStatus("ready")}
          onError={() => setStatus("failed")}
          onClick={onToggleZoom}
          style={{ transform: isZoomed ? "scale(2)" : undefined, transformOrigin: origin }}
          className={`max-h-full max-w-full select-none object-contain transition-transform duration-200 motion-reduce:transition-none ${
            isZoomed ? "cursor-zoom-out" : "cursor-zoom-in"
          }`}
        />
      )}
    </div>
  );
};

/**
 * Organism: gambar layar penuh dengan tombol, tombol panah keyboard, geser di layar
 * sentuh, dan zoom. Untuk thumbnail yang bisa diklik, pakai `AppImageGallery`.
 */
const AppImageViewer = ({ images, index, onIndexChange, open, onOpenChange }: AppImageViewerProps) => {
  const [isZoomed, setIsZoomed] = useState(false);
  const image = images[index];
  const hasMany = images.length > 1;

  const goTo = (nextIndex: number) => {
    if (!images[nextIndex]) return;
    setIsZoomed(false);
    onIndexChange(nextIndex);
  };

  const changeOpen = (isOpen: boolean) => {
    setIsZoomed(false);
    onOpenChange(isOpen);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowRight") goTo(index + 1);
    if (event.key === "ArrowLeft") goTo(index - 1);
  };

  // Gambar di sebelahnya dimuat lebih dulu, supaya perpindahannya tidak terasa menunggu.
  useEffect(() => {
    if (!open) return;

    [images[index + 1], images[index - 1]].forEach((neighbor) => {
      if (neighbor) new Image().src = neighbor.src;
    });
  }, [open, images, index]);

  if (!image) return null;

  return (
    <Dialog.Root open={open} onOpenChange={(event) => changeOpen(event.open)} size="full">
      <Portal>
        <Dialog.Positioner>
          <Dialog.Content
            onKeyDown={handleKeyDown}
            bg="blackAlpha.900"
            className="flex h-dvh flex-col gap-3 p-4 backdrop-blur-md"
          >
            <Dialog.Title className="sr-only">Image viewer</Dialog.Title>

            <div className="flex shrink-0 items-center justify-between gap-3">
              <span className="text-sm tabular-nums text-white/80" aria-live="polite">
                {hasMany && `${index + 1} / ${images.length}`}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  aria-label={isZoomed ? "Zoom out" : "Zoom in"}
                  onClick={() => setIsZoomed(!isZoomed)}
                  className={`flex ${controlClass}`}
                >
                  {isZoomed ? <ZoomOut className="h-5 w-5" /> : <ZoomIn className="h-5 w-5" />}
                </button>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => changeOpen(false)}
                  className={`flex ${controlClass}`}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Di HP tombol panah disembunyikan, karena gambar bisa digeser */}
            <div className="flex min-h-0 flex-1 items-center gap-3">
              {hasMany && (
                <button
                  type="button"
                  aria-label="Previous image"
                  disabled={index === 0}
                  onClick={() => goTo(index - 1)}
                  className={`hidden sm:flex ${controlClass}`}
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
              )}

              <div className="flex h-full min-w-0 flex-1">
                <ImageStage
                  key={`${index}-${image.src}`}
                  image={image}
                  isZoomed={isZoomed}
                  onToggleZoom={() => setIsZoomed(!isZoomed)}
                  onSwipe={(direction) => goTo(index + direction)}
                />
              </div>

              {hasMany && (
                <button
                  type="button"
                  aria-label="Next image"
                  disabled={index === images.length - 1}
                  onClick={() => goTo(index + 1)}
                  className={`hidden sm:flex ${controlClass}`}
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              )}
            </div>

            {image.caption && <p className="shrink-0 text-center text-sm text-white/80">{image.caption}</p>}
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
};

export default AppImageViewer;
