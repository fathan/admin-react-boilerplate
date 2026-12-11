import { Card, Stack } from "@chakra-ui/react";

import AppChart from "@/components/shared/organisms/AppChart";

const usageSnippet = `import AppChart from "@/components/shared/organisms/AppChart";

<AppChart
  type="line"
  labels={["Sen", "Sel", "Rab"]}
  series={[{ name: "Penjualan", values: [10, 20, 15] }]}
/>

<AppChart type="pie" data={[{ label: "Online", value: 3 }, { label: "Offline", value: 1 }]} />`;

const days = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

const DocPanelChart = () => {
  return (
    <Stack gap={4}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Line chart</Card.Title>
        </Card.Header>
        <Card.Body>
          <AppChart
            type="line"
            labels={days}
            series={[
              { name: "Penjualan", values: [120, 180, 150, 210, 260, 240, 300] },
              { name: "Target", values: [150, 160, 170, 180, 190, 200, 210], color: "#ef4444" },
            ]}
            ariaLabel="Grafik penjualan mingguan"
          />
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Bar chart</Card.Title>
        </Card.Header>
        <Card.Body>
          <AppChart
            type="bar"
            labels={["Jan", "Feb", "Mar", "Apr"]}
            series={[
              { name: "2025", values: [40, 55, 38, 62] },
              { name: "2026", values: [48, 60, 52, 70] },
            ]}
          />
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Pie chart</Card.Title>
        </Card.Header>
        <Card.Body>
          <AppChart
            type="pie"
            data={[
              { label: "Online", value: 540 },
              { label: "Toko", value: 310 },
              { label: "Partner", value: 150 },
            ]}
          />
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Penggunaan</Card.Title>
        </Card.Header>
        <Card.Body>
          <pre className="bg-gray-100 rounded-lg p-4 text-sm overflow-x-auto"><code>{usageSnippet}</code></pre>
          <ul className="mt-3 list-disc pl-5 text-sm text-gray-700">
            <li><code>type</code>: "line" | "bar" memakai <code>labels</code> dan <code>series</code>; "pie" memakai <code>data</code>.</li>
            <li>Warna default mengikuti palet; override per series atau slice dengan <code>color</code>.</li>
            <li><code>height</code> (default 280), <code>showLegend</code>, <code>ariaLabel</code>. Grafik dibuat dengan SVG tanpa library tambahan.</li>
          </ul>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default DocPanelChart;
