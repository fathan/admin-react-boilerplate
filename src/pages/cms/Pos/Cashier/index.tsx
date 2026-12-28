import { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "@chakra-ui/react";
import { Clock, ShoppingBag } from "lucide-react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import { formatRupiah } from "@/components/shared/atoms/BaseRupiahInput";
import { AppDrawer } from "@/components/shared/organisms/AppDrawer";
import { toaster } from "@/components/ui/toaster";
import { useCreatePosOrder } from "@/hooks/api/pos";
import { usePageTitle } from "@/hooks/shared/usePageTitle";
import { usePosStore } from "@/stores/posStore";
import type { PosOrder, PosPayment, PosProduct } from "@/types/pos.types";
import { CartPanel } from "./components/CartPanel";
import { HeldOrdersDialog } from "./components/HeldOrdersDialog";
import { HoldDialog } from "./components/HoldDialog";
import { PaymentDialog } from "./components/PaymentDialog";
import { ProductCatalog } from "./components/ProductCatalog";
import { ProductOptionsDialog, type ProductSelection } from "./components/ProductOptionsDialog";
import { SuccessDialog } from "./components/SuccessDialog";
import { useCart, type CartLine } from "./useCart";

type Dialog =
  | { name: "options"; product: PosProduct; line?: CartLine }
  | { name: "hold" }
  | { name: "held" }
  | { name: "payment" }
  | { name: "success"; order: PosOrder };

const CmsPosCashier = () => {
  usePageTitle("Kasir");

  const cart = useCart();
  const { lines, totals, getProductQuantity, shortages } = cart;
  const addItem = usePosStore((state) => state.addItem);
  const replaceItem = usePosStore((state) => state.replaceItem);
  const clearDraft = usePosStore((state) => state.clearDraft);
  const holdDraft = usePosStore((state) => state.holdDraft);
  const heldCount = usePosStore((state) => state.heldOrders.length);
  const createOrder = useCreatePosOrder();

  const searchRef = useRef<HTMLInputElement>(null);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isDesktop] = useMediaQuery(["(min-width: 1024px)"], { ssr: false });

  const closeDialog = () => setDialog(null);
  const canPay = lines.length > 0 && shortages.length === 0;

  const selectProduct = (product: PosProduct) => {
    if (getProductQuantity(product.id) >= product.stock) {
      toaster.create({ title: `Stok ${product.name} habis`, type: "warning" });
      return;
    }
    if (product.options.length) setDialog({ name: "options", product });
    else addItem({ productId: product.id, choiceIds: [], note: "", quantity: 1 });
  };

  const submitOptions = (product: PosProduct, line: CartLine | undefined, selection: ProductSelection) => {
    const item = { productId: product.id, ...selection };
    if (line) replaceItem(line.key, item);
    else addItem(item);
    closeDialog();
  };

  const submitPayment = (payments: PosPayment[]) => {
    const { customerId, orderType, tableNumber, discount } = usePosStore.getState();
    createOrder.mutate(
      {
        items: lines.map(({ productId, choiceIds, note, quantity }) => ({ product_id: productId, choice_ids: choiceIds, note, quantity })),
        customer_id: customerId,
        order_type: orderType,
        table_number: tableNumber.trim(),
        discount,
        payments,
      },
      {
        onSuccess: (order) => {
          clearDraft();
          setIsCartOpen(false);
          setDialog({ name: "success", order });
        },
      }
    );
  };

  const shortcuts = useRef<Record<string, () => void>>({});
  shortcuts.current = {
    F2: () => searchRef.current?.focus(),
    F8: () => lines.length > 0 && setDialog({ name: "hold" }),
    F9: () => canPay && setDialog({ name: "payment" }),
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const run = shortcuts.current[event.key];
      // Tidak berlaku saat ada dialog, supaya isinya tidak hilang
      if (!run || document.querySelector('[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"]')) return;
      event.preventDefault();
      run();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const panel = (
    <CartPanel
      cart={cart}
      onEditLine={(line) => setDialog({ name: "options", product: line.product, line })}
      onHold={() => setDialog({ name: "hold" })}
      onPay={() => setDialog({ name: "payment" })}
    />
  );

  return (
    <div className="pb-20 lg:pb-0">
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_24rem]">
        <ProductCatalog
          searchRef={searchRef}
          getProductQuantity={getProductQuantity}
          onSelect={selectProduct}
          action={
            <BaseButton
              size="lg"
              variant="outline"
              className="bg-white dark:bg-dark-surface"
              leftIcon={<Clock />}
              aria-label={`Pesanan ditahan (${heldCount})`}
              title="Pesanan ditahan"
              onClick={() => setDialog({ name: "held" })}
            >
              {heldCount}
            </BaseButton>
          }
        />

        {isDesktop && (
          <aside
            aria-label="Pesanan"
            className="sticky top-[5.5rem] h-[calc(100vh_-_7rem)] min-h-[30rem] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-white/10 dark:bg-dark-surface"
          >
            {panel}
          </aside>
        )}
      </div>

      {!isDesktop && (
        <>
          <div className="fixed inset-x-0 bottom-0 z-20 border-t border-gray-200 bg-white p-3 dark:border-white/10 dark:bg-dark-surface">
            <BaseButton size="lg" width="full" colorPalette="primary" leftIcon={<ShoppingBag />} onClick={() => setIsCartOpen(true)}>
              {totals.itemCount ? `Lihat pesanan (${totals.itemCount}) · ${formatRupiah(totals.total)}` : "Pesanan masih kosong"}
            </BaseButton>
          </div>
          <AppDrawer open={isCartOpen} onOpenChange={setIsCartOpen} title="Detail pesanan" className="[&_.chakra-drawer__body]:p-0">
            {panel}
          </AppDrawer>
        </>
      )}

      {dialog?.name === "options" && (
        <ProductOptionsDialog
          product={dialog.product}
          initial={dialog.line}
          maxQuantity={dialog.product.stock - getProductQuantity(dialog.product.id, dialog.line?.key)}
          onSubmit={(selection) => submitOptions(dialog.product, dialog.line, selection)}
          onClose={closeDialog}
        />
      )}
      {dialog?.name === "hold" && (
        <HoldDialog
          onSubmit={(label) => {
            holdDraft(label);
            setIsCartOpen(false);
            closeDialog();
          }}
          onClose={closeDialog}
        />
      )}
      {dialog?.name === "held" && <HeldOrdersDialog onClose={closeDialog} />}
      {dialog?.name === "payment" && (
        <PaymentDialog total={totals.total} isSubmitting={createOrder.isPending} onSubmit={submitPayment} onClose={closeDialog} />
      )}
      {dialog?.name === "success" && <SuccessDialog order={dialog.order} onClose={closeDialog} />}
    </div>
  );
};

export default CmsPosCashier;
