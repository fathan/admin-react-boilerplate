import { Stack } from "@chakra-ui/react";

import AppDataTable from "@/components/shared/organisms/AppDataTable";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { createColumns } from "@/types/createColumns";
import type { TableFilter } from "@/types/datatable.types";

interface Order {
  id: number;
  customer: string;
  status: "paid" | "pending" | "cancelled";
  date: string;
}

const CUSTOMERS = ["Andi", "Budi", "Citra", "Dewi", "Eko"];
const STATUSES: Order["status"][] = ["paid", "pending", "cancelled"];

const ORDERS: Order[] = Array.from({ length: 40 }, (_, index) => ({
  id: index + 1,
  customer: CUSTOMERS[index % CUSTOMERS.length]!,
  status: STATUSES[index % STATUSES.length]!,
  date: `2026-${String((index % 12) + 1).padStart(2, "0")}-10`,
}));

const columns = createColumns<Order>({
  id: { header: "ID", size: 60 },
  customer: { header: "Customer" },
  status: { header: "Status" },
  date: { header: "Date" },
});

const filters: TableFilter[] = [
  {
    key: "status",
    label: "Status",
    type: "select",
    options: [
      { label: "Paid", value: "paid" },
      { label: "Pending", value: "pending" },
      { label: "Cancelled", value: "cancelled" },
    ],
  },
  { key: "date", label: "Date", type: "dateRange" },
];

const DocTableDatatableFilter = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Dasar"
      description={
        <>
          Isi <code>filters</code> untuk menampilkan tombol Filter. Filter yang aktif muncul di bawah toolbar dan bisa
          dihapus satu per satu. <code>key</code> harus sama dengan nama field pada data.
        </>
      }
      code={`const filters: TableFilter[] = [
  {
    key: "status",
    label: "Status",
    type: "select",
    options: [
      { label: "Paid", value: "paid" },
      { label: "Pending", value: "pending" },
    ],
  },
  { key: "date", label: "Date", type: "dateRange" },
];

<AppDataTable data={orders} columns={columns} rowKey="id" filters={filters} pagination />`}
    >
      <AppDataTable<Order>
        data={ORDERS}
        columns={columns}
        rowKey="id"
        filters={filters}
        searchable
        sortable
        pagination
        pageSizeOptions={[5, 10, 25]}
        defaultPageSize={5}
      />
    </DocExample>

    <DocExample
      title="2. Server-side"
      description={
        <>
          Nilai filter ikut di <code>onParamsChange</code>, lalu <code>toListParams</code> mengirimnya sebagai query
          param. Rentang tanggal menjadi <code>&lt;key&gt;_from</code> dan <code>&lt;key&gt;_to</code>. Contoh lengkapnya
          ada di halaman Users.
        </>
      }
      code={`<AppDataTable serverSide filters={filters} onParamsChange={setParams} ... />

// GET /cms/orders?status=paid&date_from=2026-01-01&date_to=2026-03-31&page=1&per_page=10

// Laravel
$query
  ->when($request->status, fn ($q, $status) => $q->where('status', $status))
  ->when($request->date_from, fn ($q, $date) => $q->whereDate('date', '>=', $date))
  ->when($request->date_to, fn ($q, $date) => $q->whereDate('date', '<=', $date));`}
    >
      <p className="text-sm text-gray-600 dark:text-gray-300">
        Definisikan <code>filters</code> di luar komponen, supaya tidak dibuat ulang setiap render.
      </p>
    </DocExample>
  </Stack>
);

export default DocTableDatatableFilter;
