import { Card, Stack } from "@chakra-ui/react";

import AppOrgChart, { type OrgNode } from "@/components/shared/organisms/AppOrgChart";

const company: OrgNode[] = [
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
        children: [
          { id: "acc", name: "Yudi Saputra", position: "Accounting Manager", department: "Finance" },
        ],
      },
      {
        id: "chro",
        name: "Ahmad Fauzi",
        position: "Chief People Officer",
        department: "HR",
        children: [
          { id: "rec", name: "Tika Ramadhani", position: "Recruiter", department: "HR" },
        ],
      },
    ],
  },
];

// Pohon linear sedalam `depth` level, untuk menunjukkan bahwa kedalaman tidak dibatasi.
const buildDeepChain = (depth: number): OrgNode[] => {
  let node: OrgNode = { id: `deep-${depth}`, name: `Level ${depth}`, position: "Staf", department: "Operasional" };
  for (let level = depth - 1; level >= 1; level--) {
    node = { id: `deep-${level}`, name: `Level ${level}`, position: "Lead", department: "Operasional", children: [node] };
  }
  return [node];
};

const usageSnippet = `import AppOrgChart, { type OrgNode } from "@/components/shared/organisms/AppOrgChart";

const data: OrgNode[] = [
  {
    id: "ceo",
    name: "Sari Wijaya",
    position: "CEO",
    department: "Direksi",
    photo: "/photos/sari.jpg",
    children: [
      { id: "cto", name: "Rudi Hartono", position: "CTO", department: "Engineering" },
    ],
  },
];

<AppOrgChart data={data} onNodeClick={(node) => console.log(node.name)} />`;

const DocPanelOrgChart = () => {
  return (
    <Stack gap={4}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Struktur perusahaan</Card.Title>
        </Card.Header>
        <Card.Body>
          <AppOrgChart data={company} />
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Kedalaman 10 level (tombol "Tutup semua" tersedia)</Card.Title>
        </Card.Header>
        <Card.Body>
          <AppOrgChart data={buildDeepChain(10)} defaultExpanded={false} />
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Penggunaan</Card.Title>
        </Card.Header>
        <Card.Body>
          <pre className="bg-gray-100 rounded-lg p-4 text-sm overflow-x-auto"><code>{usageSnippet}</code></pre>
          <ul className="mt-3 list-disc pl-5 text-sm text-gray-700">
            <li><code>data</code>: daftar node {"{ id, name, position, department?, photo?, children? }"}. Kedalaman <code>children</code> tidak dibatasi.</li>
            <li><code>photo</code> kosong: inisial nama ditampilkan. Warna badge departemen konsisten dari namanya.</li>
            <li><code>defaultExpanded</code> (default true), <code>onNodeClick(node)</code>, <code>renderNode(node)</code> untuk mengganti isi kartu.</li>
            <li>Setiap cabang punya tombol buka/tutup, plus "Buka semua" dan "Tutup semua". Bagan bisa digeser horizontal bila lebar.</li>
          </ul>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default DocPanelOrgChart;
