import { useState } from "react";
import { Eye, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";

import BaseBadge from "@/components/shared/atoms/BaseBadge";
import BaseButton from "@/components/shared/atoms/BaseButton";
import { formatRupiah } from "@/components/shared/atoms/BaseRupiahInput";
import UIContentCard from "@/components/shared/molecules/UIContentCard";
import AppDataTable from "@/components/shared/organisms/AppDataTable";
import { usePosOrders } from "@/hooks/api/pos";
import { usePageTitle } from "@/hooks/shared/usePageTitle";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { createColumns } from "@/types/createColumns";
import type { ServerSideParams, TableFilter } from "@/types/datatable.types";
import type { PosOrder } from "@/types/pos.types";
import { formatDateTime, ORDER_TYPE_LABELS, PAYMENT_LABELS, STATUS_LABELS } from "@/utils/pos.utils";
import { OrderDetailDialog } from "./components/OrderDetailDialog";
import { SalesOverview } from "./components/SalesOverview";

const columns = createColumns<PosOrder>({
  number: { header: "Nomor", size: 160 },
  created_at: { header: "Waktu", format: formatDateTime },
  customer_name: { header: "Pelanggan", format: (value) => value ?? "Umum" },
  order_type: { header: "Jenis", format: (value) => ORDER_TYPE_LABELS[value] },
  item_count: { header: "Item", size: 70 },
  payment_method: { header: "Pembayaran", format: (value) => PAYMENT_LABELS[value] },
  total: { header: "Total", format: (value) => formatRupiah(value) },
  status: {
    header: "Status",
    cell: ({ row: { original: order } }) => (
      <BaseBadge colorPalette={order.status === "paid" ? "green" : "red"}>{STATUS_LABELS[order.status]}</BaseBadge>
    ),
  },
  cashier: { header: "Kasir" },
});

const toOptions = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }));

const filters: TableFilter[] = [
  { key: "status", label: "Status", type: "select", options: toOptions(STATUS_LABELS) },
  { key: "payment_method", label: "Pembayaran", type: "select", options: toOptions(PAYMENT_LABELS) },
  { key: "order_type", label: "Jenis", type: "select", options: toOptions(ORDER_TYPE_LABELS) },
  { key: "created_at", label: "Tanggal", type: "dateRange" },
];

const CmsPosTransactions = () => {
  usePageTitle("Transaksi");

  const navigate = useNavigate();
  const { can } = usePermissions();
  const [params, setParams] = useState<ServerSideParams>({ page: 1, pageSize: 10, search: "", sorting: [] });
  const [selected, setSelected] = useState<PosOrder | null>(null);
  const { data, error, isFetching, refetch } = usePosOrders(params);

  return (
    <div className="space-y-6">
      <SalesOverview />

      <UIContentCard>
        <AppDataTable<PosOrder>
          title="Riwayat transaksi"
          data={data?.data ?? []}
          totalRows={data?.meta.total ?? 0}
          loading={isFetching}
          error={error}
          onRetry={() => void refetch()}
          columns={columns}
          rowKey="id"
          serverSide
          onParamsChange={setParams}
          searchable
          searchPlaceholder="Cari nomor, pelanggan, kasir..."
          filters={filters}
          sortable
          pagination
          defaultPageSize={10}
          pageSizeOptions={[10, 25, 50]}
          columnToggle
          exportCsv
          exportFilename="transaksi.csv"
          highlightOnHover
          rowActions={[{ label: "Detail", icon: <Eye className="h-3.5 w-3.5" />, onClick: setSelected }]}
          rightToolbarContent={
            can("pos.create") && (
              <BaseButton colorPalette="primary" leftIcon={<Plus />} onClick={() => navigate("/pos/cashier")}>
                Transaksi baru
              </BaseButton>
            )
          }
        />
      </UIContentCard>

      {selected && <OrderDetailDialog order={selected} onClose={() => setSelected(null)} />}
    </div>
  );
};

export default CmsPosTransactions;
