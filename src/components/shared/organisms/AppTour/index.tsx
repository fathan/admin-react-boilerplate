import { useEffect, type ReactNode } from "react";
import { Tour, useTour, type TourStepDetails, type TourStepPlacement } from "@ark-ui/react/tour";
import { Button, CloseButton, HStack, Portal, chakra } from "@chakra-ui/react";

export interface AppTourStep {
  /** Harus unik di dalam satu tour. */
  id: string;
  /** Elemen yang disorot: selector CSS atau fungsi. Kosong berarti tampil di tengah layar. */
  target?: string | (() => HTMLElement | null);
  title: ReactNode;
  description?: ReactNode;
  /** Posisi kotak terhadap `target`. Default: `"bottom"`. */
  placement?: TourStepPlacement;
}

/** `not-found` berarti `target` tidak muncul di halaman dalam 3 detik. */
export type AppTourCloseReason = "completed" | "dismissed" | "not-found";

export interface AppTourLabels {
  next: string;
  previous: string;
  finish: string;
  close: string;
  progress: (current: number, total: number) => string;
}

export interface AppTourProps {
  steps: AppTourStep[];
  isOpen: boolean;
  /** Dipanggil sekali saat tour berakhir. Ubah `isOpen` menjadi `false` di sini. */
  onClose: (reason: AppTourCloseReason) => void;
  onStepChange?: (stepId: string, index: number) => void;
  /** Tampilkan "1 dari 4". Default: `true`. */
  showProgress?: boolean;
  /** Klik di luar kotak menutup tour. Default: `false`. */
  closeOnOverlayClick?: boolean;
  /** Tombol Escape menutup tour. Default: `true`. */
  closeOnEscape?: boolean;
  /** Halaman, termasuk elemen yang disorot, tidak bisa diklik selama tour. Default: `true`. */
  preventInteraction?: boolean;
  /** Jarak sorotan dari elemen dalam piksel. Default: `8`. */
  spotlightPadding?: number;
  /** Lengkung sudut sorotan dalam piksel. Default: `8`. */
  spotlightRadius?: number;
  labels?: Partial<AppTourLabels>;
}

const DEFAULT_LABELS: AppTourLabels = {
  next: "Lanjut",
  previous: "Kembali",
  finish: "Selesai",
  close: "Tutup tour",
  progress: (current, total) => `${current} dari ${total}`,
};

const LAYER = { "--tour-z-index": "zIndex.modal", zIndex: "calc(var(--tour-z-index) + var(--tour-layer))" };

const Backdrop = chakra(Tour.Backdrop, { base: { ...LAYER, bg: "blackAlpha.700" } });

const Spotlight = chakra(Tour.Spotlight, {
  base: { ...LAYER, outline: "2px solid", outlineColor: "primary.solid" },
});

const Positioner = chakra(Tour.Positioner, {
  base: {
    ...LAYER,
    "&[data-type=dialog]": { position: "fixed", inset: 0, display: "grid", placeItems: "center", p: 4 },
  },
});

const Content = chakra(Tour.Content, {
  base: {
    position: "relative",
    width: "sm",
    maxW: "calc(100vw - 2rem)",
    p: 4,
    bg: "bg.panel",
    color: "fg",
    rounded: "lg",
    shadow: "lg",
    outline: "none",
  },
});

const Arrow = chakra(Tour.Arrow, {
  base: { "--arrow-size": "sizes.2.5", "--arrow-background": "colors.bg.panel" },
});

const Title = chakra(Tour.Title, { base: { pe: 8, fontWeight: "semibold" } });
const Description = chakra(Tour.Description, { base: { mt: 1, color: "fg.muted", textStyle: "sm" } });
const ProgressText = chakra(Tour.ProgressText, { base: { color: "fg.muted", textStyle: "xs" } });

const toTourSteps = (steps: AppTourStep[], labels: AppTourLabels): TourStepDetails[] =>
  steps.map(({ target, placement = "bottom", ...step }, index) => ({
    ...step,
    description: step.description ?? "",
    type: target ? "tooltip" : "dialog",
    target: typeof target === "string" ? () => document.querySelector<HTMLElement>(target) : target,
    placement: target ? placement : "center",
    actions: [
      ...(index > 0 ? [{ label: labels.previous, action: "prev" as const }] : []),
      index === steps.length - 1
        ? { label: labels.finish, action: "dismiss" as const }
        : { label: labels.next, action: "next" as const },
    ],
  }));

const ActiveTour = ({
  steps,
  onClose,
  onStepChange,
  showProgress = true,
  closeOnOverlayClick = false,
  closeOnEscape = true,
  preventInteraction = true,
  spotlightPadding = 8,
  spotlightRadius = 8,
  labels,
}: Omit<AppTourProps, "isOpen">) => {
  const text = { ...DEFAULT_LABELS, ...labels };
  const tour = useTour({
    steps: toTourSteps(steps, text),
    closeOnInteractOutside: closeOnOverlayClick,
    closeOnEscape,
    preventInteraction,
    spotlightOffset: { x: spotlightPadding, y: spotlightPadding },
    spotlightRadius,
    scrollToTargetFn: ({ target }) => target.scrollIntoView({ block: "center", inline: "nearest" }),
    translations: { close: text.close, progressText: ({ current, total }) => text.progress(current + 1, total) },
    onStepChange: ({ stepId, stepIndex }) => {
      if (stepId) onStepChange?.(stepId, stepIndex);
    },
    onStatusChange: ({ status, stepIndex }) => {
      // Di langkah terakhir, "dismissed" selalu disusul "completed".
      if (status === "dismissed" && stepIndex < steps.length - 1) onClose("dismissed");
      if (status === "completed" || status === "not-found") onClose(status);
    },
  });

  const { start } = tour;
  useEffect(() => {
    start();
    // Cukup sekali saat dipasang
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Tour.Root tour={tour} lazyMount unmountOnExit>
      <Portal>
        <Backdrop />
        <Spotlight />
        <Positioner>
          <Content>
            <Arrow>
              <Tour.ArrowTip />
            </Arrow>
            <Tour.CloseTrigger asChild>
              <CloseButton size="xs" position="absolute" top={2} insetEnd={2} />
            </Tour.CloseTrigger>
            <Title />
            <Description />
            <HStack mt={4} justify="space-between">
              <div>{showProgress && <ProgressText />}</div>
              <HStack gap={2}>
                <Tour.Actions>
                  {(actions) =>
                    actions.map((action) => (
                      <Tour.ActionTrigger key={action.label} action={action} asChild>
                        <Button size="xs" {...(action.action === "prev" ? { variant: "outline" } : { colorPalette: "primary" })}>
                          {action.label}
                        </Button>
                      </Tour.ActionTrigger>
                    ))
                  }
                </Tour.Actions>
              </HStack>
            </HStack>
          </Content>
        </Positioner>
      </Portal>
    </Tour.Root>
  );
};

/**
 * Organism: panduan langkah demi langkah dengan overlay gelap dan sorotan pada elemen halaman.
 */
const AppTour = ({ isOpen, ...props }: AppTourProps) => (isOpen ? <ActiveTour {...props} /> : null);

export default AppTour;
