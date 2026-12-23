import { Stack } from "@chakra-ui/react";

import AppOrgChart, { type OrgNode } from "@/components/shared/organisms/AppOrgChart";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const COMPANY: OrgNode[] = [
  {
    id: "ceo",
    name: "Sari Wijaya",
    position: "Chief Executive Officer",
    department: "Direksi",
    children: [
      {
        id: "cto",
        name: "Rudi Hartono",
        position: "Chief Technology Officer",
        department: "Engineering",
        children: [
          {
            id: "eng-mgr",
            name: "Nina Putri",
            position: "Engineering Manager",
            department: "Engineering",
            children: [
              { id: "dev-1", name: "Bagus Pratama", position: "Senior Developer", department: "Engineering" },
              { id: "dev-2", name: "Maya Sari", position: "Frontend Developer", department: "Engineering" },
            ],
          },
          { id: "qa", name: "Dewi Lestari", position: "QA Lead", department: "Engineering" },
        ],
      },
      {
        id: "cfo",
        name: "Lia Marlina",
        position: "Chief Financial Officer",
        department: "Finance",
        children: [{ id: "acc", name: "Yudi Saputra", position: "Accounting Manager", department: "Finance" }],
      },
      {
        id: "chro",
        name: "Ahmad Fauzi",
        position: "Chief People Officer",
        department: "HR",
        children: [{ id: "rec", name: "Tika Ramadhani", position: "Recruiter", department: "HR" }],
      },
    ],
  },
];

/** Rantai linear sedalam `depth` level, untuk menunjukkan bahwa kedalaman tidak dibatasi. */
const buildDeepChain = (depth: number): OrgNode[] => {
  let node: OrgNode = { id: `deep-${depth}`, name: `Level ${depth}`, position: "Staf", department: "Operasional" };
  for (let level = depth - 1; level >= 1; level--) {
    node = { id: `deep-${level}`, name: `Level ${level}`, position: "Lead", department: "Operasional", children: [node] };
  }
  return [node];
};

const DocPanelOrgChart = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>AppOrgChart</code> menampilkan struktur organisasi dari data pohon. Setiap cabang bisa dibuka dan
            ditutup.
          </>
        }
        code={`import AppOrgChart, { type OrgNode } from "@/components/shared/organisms/AppOrgChart";

const data: OrgNode[] = [
  {
    id: "ceo",
    name: "Sari Wijaya",
    position: "CEO",
    department: "Direksi",
    children: [
      { id: "cto", name: "Rudi Hartono", position: "CTO", department: "Engineering" },
    ],
  },
];

<AppOrgChart data={data} />`}
      >
        <AppOrgChart data={COMPANY} />
      </DocExample>

      <DocExample
        title="2. Tutup semua (defaultExpanded)"
        description={
          <>
            <code>defaultExpanded={"{false}"}</code> membuka chart dalam keadaan tertutup. Tombol <strong>Buka semua</strong>{" "}
            dan <strong>Tutup semua</strong> tersedia di atas bagan.
          </>
        }
        code={`<AppOrgChart data={data} defaultExpanded={false} />`}
      >
        <AppOrgChart data={buildDeepChain(10)} defaultExpanded={false} />
      </DocExample>

      <DocExample
        title="3. Kustom klik dan isi kartu"
        description={
          <>
            <code>onNodeClick</code> dipanggil saat kartu diklik. <code>renderNode</code> mengganti isi kartu
            sepenuhnya.
          </>
        }
        code={`<AppOrgChart
  data={data}
  onNodeClick={(node) => openProfile(node.id)}
  renderNode={(node) => <span>{node.name} ({node.position})</span>}
/>`}
      >
        <AppOrgChart
          data={COMPANY}
          onNodeClick={(node) => window.alert(`Dipilih: ${node.name}`)}
          renderNode={(node) => (
            <span className="text-sm">
              <strong>{node.name}</strong> · {node.position}
            </span>
          )}
        />
      </DocExample>

      <DocExample
        title="4. Props"
        description="Ringkasan props dan tipe node."
        code={`interface OrgNode {
  id: string;
  name: string;
  position: string;
  department?: string;   // menentukan warna badge
  photo?: string;        // kosong = tampilkan inisial
  children?: OrgNode[];
}

interface AppOrgChartProps {
  data: OrgNode[];
  defaultExpanded?: boolean;          // default true
  onNodeClick?: (node: OrgNode) => void;
  renderNode?: (node: OrgNode) => ReactNode;
  className?: string;
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Kedalaman <code>children</code> tidak dibatasi.</li>
          <li>Warna badge departemen konsisten untuk nama departemen yang sama.</li>
          <li>Bagan bisa digeser horizontal jika lebarnya melebihi layar.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocPanelOrgChart;
