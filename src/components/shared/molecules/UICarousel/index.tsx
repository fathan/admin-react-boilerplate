import { Children, type ReactNode } from "react";
import { Box, Carousel, IconButton, useMediaQuery, type CarouselRootProps } from "@chakra-ui/react";
import { LuChevronDown, LuChevronLeft, LuChevronRight, LuChevronUp, LuPause, LuPlay } from "react-icons/lu";

export interface UICarouselProps
  extends Pick<
    CarouselRootProps,
    "slidesPerPage" | "slidesPerMove" | "spacing" | "loop" | "allowMouseDrag" | "page" | "defaultPage" | "className"
  > {
  /** Setiap anak menjadi satu slide. */
  children: ReactNode;
  /** Nama carousel untuk pembaca layar, mis. `"Promo bulan ini"`. */
  ariaLabel: string;
  onPageChange?: (page: number) => void;
  /** Jeda putar otomatis dalam milidetik. Kosong berarti tidak otomatis. */
  autoplayDelay?: number;
  /** Default: `"horizontal"`. */
  orientation?: "horizontal" | "vertical";
  /** Tinggi area slide. Wajib untuk `vertical`. */
  height?: CarouselRootProps["height"];
  /** Tampilkan tombol sebelumnya/berikutnya. Default: `true`. */
  showArrows?: boolean;
  /** `inside` di atas slide (cocok untuk gambar), `bottom` di bawahnya (cocok untuk kartu). Default: `"inside"`. */
  arrowPlacement?: "inside" | "bottom";
  /** Tampilkan titik halaman. Default: `true`. */
  showIndicators?: boolean;
}

/** Molecule: deretan slide yang bisa digeser, dengan panah, titik halaman, dan putar otomatis. */
const UICarousel = ({
  children,
  ariaLabel,
  onPageChange,
  autoplayDelay,
  orientation = "horizontal",
  height,
  showArrows = true,
  arrowPlacement = "inside",
  showIndicators = true,
  spacing = "16px",
  ...rest
}: UICarouselProps) => {
  const slides = Children.toArray(children);
  const isVertical = orientation === "vertical";
  // Pengguna yang meminta animasi dikurangi tidak mendapat putar otomatis.
  const [prefersReducedMotion] = useMediaQuery(["(prefers-reduced-motion: reduce)"], { ssr: false });
  const isAutoplay = !!autoplayDelay && !prefersReducedMotion;

  const renderArrow = (direction: "previous" | "next") => {
    const isPrevious = direction === "previous";
    const Trigger = isPrevious ? Carousel.PrevTrigger : Carousel.NextTrigger;
    const PreviousIcon = isVertical ? LuChevronUp : LuChevronLeft;
    const NextIcon = isVertical ? LuChevronDown : LuChevronRight;

    return (
      <Trigger asChild>
        <IconButton
          size="sm"
          variant={arrowPlacement === "inside" ? "surface" : "ghost"}
          rounded="full"
          {...(arrowPlacement === "inside" && {
            position: "absolute",
            zIndex: 1,
            ...(isVertical
              ? { insetStart: "50%", translate: "-50% 0", [isPrevious ? "top" : "bottom"]: 2 }
              : { top: "50%", translate: "0 -50%", [isPrevious ? "insetStart" : "insetEnd"]: 2 }),
          })}
        >
          {isPrevious ? <PreviousIcon /> : <NextIcon />}
        </IconButton>
      </Trigger>
    );
  };

  const hasBottomArrows = showArrows && arrowPlacement === "bottom";

  return (
    <Carousel.Root
      {...rest}
      aria-label={ariaLabel}
      slideCount={slides.length}
      orientation={orientation}
      spacing={spacing}
      autoplay={isAutoplay ? { delay: autoplayDelay } : false}
      minW={0}
      onPageChange={(details) => onPageChange?.(details.page)}
      translations={{
        prevTrigger: "Slide sebelumnya",
        nextTrigger: "Slide berikutnya",
        indicator: (index) => `Ke halaman ${index + 1}`,
        item: (index, count) => `Slide ${index + 1} dari ${count}`,
        autoplayStart: "Mulai putar otomatis",
        autoplayStop: "Hentikan putar otomatis",
      }}
    >
      <Box position="relative" minW={0} flex={1}>
        <Carousel.ItemGroup height={height}>
          {slides.map((slide, index) => (
            <Carousel.Item key={index} index={index}>
              {slide}
            </Carousel.Item>
          ))}
        </Carousel.ItemGroup>
        {showArrows && arrowPlacement === "inside" && (
          <>
            {renderArrow("previous")}
            {renderArrow("next")}
          </>
        )}
      </Box>

      {(hasBottomArrows || showIndicators || isAutoplay) && (
        <Carousel.Control justifyContent="center" gap={3} width={isVertical ? "auto" : undefined}>
          {hasBottomArrows && renderArrow("previous")}
          {showIndicators && <Carousel.Indicators bg="border.emphasized" _current={{ bg: "colorPalette.solid" }} />}
          {hasBottomArrows && renderArrow("next")}
          {isAutoplay && (
            <Carousel.AutoplayTrigger asChild>
              <IconButton size="xs" variant="ghost">
                <Carousel.AutoplayIndicator play={<LuPlay />} paused={<LuPause />} />
              </IconButton>
            </Carousel.AutoplayTrigger>
          )}
        </Carousel.Control>
      )}
    </Carousel.Root>
  );
};

export default UICarousel;
