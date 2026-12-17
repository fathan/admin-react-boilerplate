import { ReactNode } from "react";
import { Timeline, type TimelineRootProps } from "@chakra-ui/react";

export type BaseTimelineStatus = "default" | "info" | "success" | "warning" | "error";

export interface BaseTimelineItem {
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  /** Keterangan waktu, mis. `"12 Jan 2026, 10:30"`. */
  time?: string;
  status?: BaseTimelineStatus;
  /** Ikon atau angka di dalam penanda. Jika kosong, titik berwarna dipakai. */
  icon?: ReactNode;
  /** Isi tambahan di bawah deskripsi, mis. kartu, gambar, atau tombol. */
  content?: ReactNode;
}

export interface BaseTimelineProps {
  items: BaseTimelineItem[];
  /** Gaya penanda. Default: `"solid"`. */
  variant?: TimelineRootProps["variant"];
  /** Ukuran penanda dan judul. Default: `"lg"`. */
  size?: TimelineRootProps["size"];
  /** Posisi isi terhadap garis. `alternate` bergantian kanan dan kiri. Default: `"end"`. */
  contentPlacement?: "start" | "end" | "alternate";
  className?: string;
}

const COLOR_PALETTES: Record<BaseTimelineStatus, string> = {
  default: "gray",
  info: "blue",
  success: "green",
  warning: "yellow",
  error: "red",
};

/**
 * Atom riwayat/aktivitas vertikal, mis. status pesanan atau log perubahan.
 */
const BaseTimeline = ({
  items,
  variant = "solid",
  size = "lg",
  contentPlacement = "end",
  className,
}: BaseTimelineProps) => {
  return (
    <Timeline.Root as="ol" variant={variant} size={size} className={className}>
      {items.map((item, index) => {
        const isStart = contentPlacement === "start" || (contentPlacement === "alternate" && index % 2 === 1);
        const spacer = contentPlacement === "alternate" && <Timeline.Content flex={1} aria-hidden />;
        const content = (
          <Timeline.Content flex={1} minW={0} gap={0.5} textAlign={isStart ? "end" : undefined}>
            <Timeline.Title justifyContent={isStart ? "flex-end" : undefined}>{item.title}</Timeline.Title>
            {item.description && <Timeline.Description textStyle="sm">{item.description}</Timeline.Description>}
            {item.time && <Timeline.Description>{item.time}</Timeline.Description>}
            {item.content && <div className="mt-2">{item.content}</div>}
          </Timeline.Content>
        );

        return (
          <Timeline.Item key={item.id ?? index} as="li" colorPalette={COLOR_PALETTES[item.status ?? "default"]}>
            {isStart ? content : spacer}
            <Timeline.Connector>
              <Timeline.Separator />
              <Timeline.Indicator>{item.icon}</Timeline.Indicator>
            </Timeline.Connector>
            {isStart ? spacer : content}
          </Timeline.Item>
        );
      })}
    </Timeline.Root>
  );
};

export default BaseTimeline;
