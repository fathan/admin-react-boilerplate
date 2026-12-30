import { Text, useMediaQuery } from "@chakra-ui/react";
import { Chart as ChartJS, registerables } from "chart.js";
import { useTheme } from "next-themes";
import { Chart } from "react-chartjs-2";

import { useIsPrinting } from "@/hooks/shared/usePrint";

import { buildChartConfig, isChartEmpty, type AppChartConfigProps } from "./utils";

export { CHART_PALETTE } from "./utils";
export type { AppChartPieSlice, AppChartPoint, AppChartSeries } from "./utils";

ChartJS.register(...registerables);
// Canvas tidak mewarisi font dari CSS; samakan dengan `body` di styles/index.css.
ChartJS.defaults.font.family = '"Plus Jakarta Sans", sans-serif';

export type AppChartProps = AppChartConfigProps & {
  /** Tinggi grafik dalam piksel; lebarnya mengikuti kontainer. Default: `280`. */
  height?: number;
  /** Nama grafik untuk pembaca layar. Default: `"Grafik"`. */
  ariaLabel?: string;
  className?: string;
};

/**
 * Organism: grafik interaktif dengan Chart.js (tooltip, animasi, klik).
 * Warna teks dan garis mengikuti mode terang/gelap.
 */
const AppChart = ({ height = 280, ariaLabel = "Grafik", className, ...chartProps }: AppChartProps) => {
  const { resolvedTheme } = useTheme();
  const isPrinting = useIsPrinting();
  const [prefersReducedMotion] = useMediaQuery(["(prefers-reduced-motion: reduce)"], { ssr: false });

  if (isChartEmpty(chartProps)) {
    return (
      <Text color="fg.muted" textStyle="sm" className={className}>
        Tidak ada data
      </Text>
    );
  }

  const config = buildChartConfig(chartProps, resolvedTheme === "dark" && !isPrinting);

  return (
    <div className={className} style={{ position: "relative", height }}>
      <Chart
        // Chart.js tidak mendukung pergantian jenis pada instance yang sama
        key={config.type}
        type={config.type}
        data={config.data}
        options={prefersReducedMotion || isPrinting ? { ...config.options, animation: false } : config.options}
        role="img"
        aria-label={ariaLabel}
      />
    </div>
  );
};

export default AppChart;
