import { Children, type ReactNode } from "react";
import { Marquee, type MarqueeRootProps } from "@chakra-ui/react";

export interface UIMarqueeProps
  extends Pick<MarqueeRootProps, "speed" | "delay" | "loopCount" | "spacing" | "reverse" | "className"> {
  /** Setiap anak menjadi satu item yang berjalan. */
  children: ReactNode;
  /** Nama marquee untuk pembaca layar, mis. `"Mitra kami"`. */
  ariaLabel: string;
  /** Arah gerak. `up` dan `down` butuh `height`. Default: `"left"`. */
  direction?: "left" | "right" | "up" | "down";
  /** Ulangi item sampai memenuhi lebar kontainer. Default: `true`. */
  autoFill?: boolean;
  /** Berhenti saat kursor di atasnya atau isinya difokus. Default: `true`. */
  pauseOnInteraction?: boolean;
  /** Kontrol berhenti/jalan dari luar komponen. */
  isPaused?: boolean;
  /** Pudarkan kedua ujung. Default: `false`. */
  showEdges?: boolean;
  /** Warna pudar, samakan dengan latar kontainer. Default: token `bg`. */
  edgeColor?: string;
  /** Tinggi area. Wajib untuk `up` dan `down`. */
  height?: MarqueeRootProps["height"];
}

const SIDES = { left: "start", right: "end", up: "top", down: "bottom" } as const;

/**
 * Molecule: isi yang berjalan terus, mis. deretan logo atau pengumuman.
 * Berhenti otomatis jika pengguna meminta animasi dikurangi.
 */
const UIMarquee = ({
  children,
  ariaLabel,
  direction = "left",
  autoFill = true,
  pauseOnInteraction = true,
  isPaused,
  showEdges = false,
  edgeColor,
  spacing = "2rem",
  ...rest
}: UIMarqueeProps) => {
  const edges = direction === "left" || direction === "right" ? (["start", "end"] as const) : (["top", "bottom"] as const);

  return (
    <Marquee.Root
      {...rest}
      side={SIDES[direction]}
      autoFill={autoFill}
      pauseOnInteraction={pauseOnInteraction}
      paused={isPaused}
      spacing={spacing}
      translations={{ root: ariaLabel }}
      css={edgeColor ? { "--marquee-edge-color": edgeColor } : undefined}
    >
      {showEdges && <Marquee.Edge side={edges[0]} />}
      <Marquee.Viewport>
        <Marquee.Content>
          {Children.map(children, (child) => (
            <Marquee.Item>{child}</Marquee.Item>
          ))}
        </Marquee.Content>
      </Marquee.Viewport>
      {showEdges && <Marquee.Edge side={edges[1]} />}
    </Marquee.Root>
  );
};

export default UIMarquee;
