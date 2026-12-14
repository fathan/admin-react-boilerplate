import { Stack } from "@chakra-ui/react";

import AppChart from "@/components/shared/organisms/AppChart";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const DAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

const DocPanelChart = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Line chart"
        description={
          <>
            Grafik garis untuk melihat tren. Isi <code>labels</code> untuk sumbu X dan <code>series</code> untuk
            satu atau lebih garis. Setiap series punya <code>name</code> dan <code>values</code>.
          </>
        }
        code={`import AppChart from "@/components/shared/organisms/AppChart";

<AppChart
  type="line"
  labels={["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"]}
  series={[
    { name: "Penjualan", values: [120, 180, 150, 210, 260, 240, 300] },
    { name: "Target", values: [150, 160, 170, 180, 190, 200, 210], color: "#ef4444" },
  ]}
  ariaLabel="Grafik penjualan mingguan"
/>`}
      >
        <AppChart
          type="line"
          labels={DAYS}
          series={[
            { name: "Penjualan", values: [120, 180, 150, 210, 260, 240, 300] },
            { name: "Target", values: [150, 160, 170, 180, 190, 200, 210], color: "#ef4444" },
          ]}
          ariaLabel="Grafik penjualan mingguan"
        />
      </DocExample>

      <DocExample
        title="2. Bar chart"
        description={
          <>
            Grafik batang untuk membandingkan nilai antar kategori. Gunakan beberapa series untuk membandingkan periode.
          </>
        }
        code={`<AppChart
  type="bar"
  labels={["Jan", "Feb", "Mar", "Apr"]}
  series={[
    { name: "2025", values: [40, 55, 38, 62] },
    { name: "2026", values: [48, 60, 52, 70] },
  ]}
/>`}
      >
        <AppChart
          type="bar"
          labels={["Jan", "Feb", "Mar", "Apr"]}
          series={[
            { name: "2025", values: [40, 55, 38, 62] },
            { name: "2026", values: [48, 60, 52, 70] },
          ]}
        />
      </DocExample>

      <DocExample
        title="3. Pie chart"
        description={
          <>
            Diagram lingkaran untuk proporsi. Isi <code>data</code> dengan <code>label</code> dan <code>value</code>{" "}
            untuk setiap irisan.
          </>
        }
        code={`<AppChart
  type="pie"
  data={[
    { label: "Online", value: 540 },
    { label: "Toko", value: 310 },
    { label: "Partner", value: 150 },
  ]}
/>`}
      >
        <AppChart
          type="pie"
          data={[
            { label: "Online", value: 540 },
            { label: "Toko", value: 310 },
            { label: "Partner", value: 150 },
          ]}
        />
      </DocExample>

      <DocExample
        title="4. Warna, tinggi, dan legenda"
        description={
          <>
            Warna default mengikuti palet. Timpa dengan <code>color</code> per series atau irisan. <code>height</code>{" "}
            default 280 piksel. <code>showLegend={"{false}"}</code> menyembunyikan legenda.
          </>
        }
        code={`<AppChart type="bar" labels={labels} series={series} height={200} showLegend={false} />`}
      >
        <AppChart
          type="bar"
          labels={["Q1", "Q2", "Q3"]}
          series={[{ name: "Pendapatan", values: [30, 45, 38], color: "#10b981" }]}
          height={200}
          showLegend={false}
        />
      </DocExample>

      <DocExample
        title="5. Props"
        description="Ringkasan props AppChart. Bentuk props bergantung pada type."
        code={`type AppChartProps = {
  height?: number;        // default 280
  showLegend?: boolean;   // default true
  ariaLabel?: string;     // default "Grafik"
  className?: string;
} & (
  | { type: "line" | "bar"; labels: string[]; series: { name: string; values: number[]; color?: string }[] }
  | { type: "pie"; data: { label: string; value: number; color?: string }[] }
);`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700">
          <li>Grafik dibuat dengan SVG sendiri, tanpa library chart tambahan.</li>
          <li>Pastikan jumlah <code>values</code> sama dengan jumlah <code>labels</code> agar garis dan batang sejajar.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocPanelChart;
