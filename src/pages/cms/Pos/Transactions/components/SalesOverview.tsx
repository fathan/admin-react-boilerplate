import { Banknote, Package, ReceiptText, TrendingUp } from "lucide-react";

import BaseSkeleton from "@/components/shared/atoms/BaseSkeleton";
import { formatRupiah } from "@/components/shared/atoms/BaseRupiahInput";
import UIErrorState from "@/components/shared/molecules/UIErrorState";
import UIStatCard from "@/components/shared/molecules/UIStatCard";
import AppChart from "@/components/shared/organisms/AppChart";
import { usePosSummary } from "@/hooks/api/pos";

const CARD = "rounded-lg border border-gray-200 bg-white p-6 dark:border-white/10 dark:bg-dark-surface";
const formatDay = (date: string) => new Intl.DateTimeFormat("id-ID", { weekday: "short", day: "numeric" }).format(new Date(`${date}T00:00:00`));

/** Penjualan hari ini, grafik tujuh hari, dan produk terlaris. Transaksi yang dikembalikan tidak dihitung. */
export const SalesOverview = () => {
  const { data: summary, error, refetch } = usePosSummary();

  if (error) return <UIErrorState title="Ringkasan gagal dimuat" error={error} onRetry={() => void refetch()} retryLabel="Coba lagi" />;
  if (!summary) return <BaseSkeleton variant="rect" height="420px" rounded="lg" />;

  const topQuantity = summary.top_products[0]?.quantity ?? 1;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <UIStatCard icon={Banknote} label="Omzet hari ini" value={formatRupiah(summary.revenue)} change={summary.revenue_change ?? undefined} changeLabel="dari kemarin" />
        <UIStatCard icon={ReceiptText} label="Transaksi hari ini" value={summary.order_count} />
        <UIStatCard icon={TrendingUp} label="Rata-rata per transaksi" value={formatRupiah(summary.average)} />
        <UIStatCard icon={Package} label="Item terjual hari ini" value={summary.item_count} />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <section aria-label="Penjualan 7 hari terakhir" className={`${CARD} min-w-0 xl:col-span-2`}>
          <h2 className="mb-4 font-semibold">Penjualan 7 hari terakhir</h2>
          <AppChart
            type="bar"
            height={240}
            showLegend={false}
            ariaLabel="Grafik penjualan 7 hari terakhir"
            labels={summary.daily.map(({ date }) => formatDay(date))}
            series={[{ name: "Omzet", values: summary.daily.map(({ total }) => total) }]}
            formatValue={formatRupiah}
          />
        </section>

        <section aria-label="Produk terlaris" className={CARD}>
          <h2 className="mb-4 font-semibold">Produk terlaris</h2>
          <ol className="m-0 list-none space-y-4 p-0">
            {summary.top_products.map(({ name, emoji, quantity }) => (
              <li key={name}>
                <div className="mb-1 flex justify-between gap-2 text-sm">
                  <span className="truncate">
                    <span aria-hidden="true">{emoji}</span> {name}
                  </span>
                  <span className="shrink-0 tabular-nums text-gray-600 dark:text-gray-400">{quantity} terjual</span>
                </div>
                <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
                  <div className="h-full rounded-full bg-digital-blue-500" style={{ width: `${(quantity / topQuantity) * 100}%` }} />
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
};
