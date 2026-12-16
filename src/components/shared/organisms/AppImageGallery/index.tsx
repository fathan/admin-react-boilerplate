import { useState } from "react";

import AppImageViewer, { type ViewerImage } from "@/components/shared/organisms/AppImageViewer";

export interface AppImageGalleryProps {
  images: ViewerImage[];
  /** Jumlah thumbnail yang ditampilkan. Sisanya menjadi "+N" di thumbnail terakhir. */
  maxVisible?: number;
  className?: string;
}

/** Organism: kumpulan thumbnail yang terbuka layar penuh saat diklik. */
const AppImageGallery = ({ images, maxVisible = images.length, className = "" }: AppImageGalleryProps) => {
  const [index, setIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  const visibleImages = images.slice(0, maxVisible);
  const hiddenCount = images.length - visibleImages.length;

  const openAt = (imageIndex: number) => {
    setIndex(imageIndex);
    setIsOpen(true);
  };

  return (
    <>
      <ul className={`grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 ${className}`}>
        {visibleImages.map((image, imageIndex) => (
          <li key={`${imageIndex}-${image.src}`}>
            <button
              type="button"
              aria-label={`Open image: ${image.alt}`}
              onClick={() => openAt(imageIndex)}
              className="group relative block aspect-square w-full overflow-hidden rounded-lg bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-digital-blue-500 dark:bg-white/5"
            >
              <img
                src={image.src}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
              />
              {hiddenCount > 0 && imageIndex === visibleImages.length - 1 && (
                <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-2xl font-semibold text-white">
                  +{hiddenCount}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>

      <AppImageViewer
        images={images}
        index={index}
        onIndexChange={setIndex}
        open={isOpen}
        onOpenChange={setIsOpen}
      />
    </>
  );
};

export default AppImageGallery;
