import { useState } from "react";

import BaseColorPicker from "@/components/shared/atoms/BaseColorPicker";
import type { SkeletonAnimation } from "@/components/shared/atoms/BaseSkeleton";
import BaseSegmentedControl from "@/components/shared/atoms/BaseSegmentedControl";
import UICodeSnippet from "@/components/shared/molecules/UICodeSnippet";
import UIFilterChips from "@/components/shared/molecules/UIFilterChips";
import UISkeletonLayout, { type SkeletonLayoutVariant } from "@/components/shared/molecules/UISkeletonLayout";

const LAYOUTS: { value: SkeletonLayoutVariant; label: string }[] = [
  { value: "dashboard", label: "Dashboard" },
  { value: "table", label: "Tabel" },
  { value: "list", label: "Daftar" },
  { value: "card", label: "Kartu" },
  { value: "stats", label: "Statistik" },
  { value: "chart", label: "Grafik" },
  { value: "form", label: "Form" },
  { value: "detail", label: "Detail" },
  { value: "profile", label: "Profil" },
  { value: "article", label: "Artikel" },
  { value: "product", label: "Produk" },
  { value: "gallery", label: "Galeri" },
  { value: "timeline", label: "Timeline" },
  { value: "comment", label: "Komentar" },
  { value: "chat", label: "Percakapan" },
  { value: "calendar", label: "Kalender" },
  { value: "kanban", label: "Kanban" },
];

const ANIMATIONS: { value: SkeletonAnimation; label: string }[] = [
  { value: "pulse", label: "Pulse" },
  { value: "shine", label: "Shine" },
  { value: "none", label: "Diam" },
];

const COLORS = ["#93c5fd", "#86efac", "#fcd34d", "#f9a8d4", "#c4b5fd"];
const WITHOUT_COUNT: SkeletonLayoutVariant[] = ["dashboard", "profile", "article"];

/** Coba semua susunan, lalu salin kodenya. */
export const LayoutPlayground = () => {
  const [variant, setVariant] = useState<SkeletonLayoutVariant>("dashboard");
  const [animation, setAnimation] = useState<SkeletonAnimation>("pulse");
  const [count, setCount] = useState("default");
  const [hasColor, setHasColor] = useState(false);
  const [color, setColor] = useState(COLORS[0]!);

  const hasCount = !WITHOUT_COUNT.includes(variant);
  const countValue = hasCount && count !== "default" ? Number(count) : undefined;
  const code = [
    `variant="${variant}"`,
    countValue && `count={${countValue}}`,
    animation !== "pulse" && `animation="${animation}"`,
    hasColor && `color="${color}"`,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex flex-col gap-5">
      <UIFilterChips
        label="Pilih susunan"
        className="flex-wrap"
        options={LAYOUTS}
        value={variant}
        onChange={(value) => setVariant(value as SkeletonLayoutVariant)}
      />

      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <div role="group" aria-label="Animasi">
          <BaseSegmentedControl
            size="sm"
            options={ANIMATIONS}
            value={animation}
            onChange={(value) => setAnimation(value as SkeletonAnimation)}
          />
        </div>
        {hasCount && (
          <div role="group" aria-label="Jumlah">
            <BaseSegmentedControl
              size="sm"
              options={[
                { value: "default", label: "Jumlah bawaan" },
                { value: "2", label: "2" },
                { value: "8", label: "8" },
              ]}
              value={count}
              onChange={setCount}
            />
          </div>
        )}
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" checked={hasColor} onChange={(event) => setHasColor(event.target.checked)} />
          Warna sendiri
        </label>
      </div>
      {hasColor && <BaseColorPicker value={color} onChange={setColor} presets={COLORS} />}

      <div className="rounded-xl border border-dashed border-gray-300 p-4 dark:border-white/20 sm:p-6">
        <UISkeletonLayout
          key={variant}
          variant={variant}
          count={countValue}
          animation={animation}
          color={hasColor ? color : undefined}
        />
      </div>
      <UICodeSnippet code={`<UISkeletonLayout ${code} />`} showLineNumbers={false} />
    </div>
  );
};
