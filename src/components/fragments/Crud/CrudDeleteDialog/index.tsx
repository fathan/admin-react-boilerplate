import { AppDialog } from "@/components/shared/organisms/AppDialog";

interface CrudDeleteDialogProps<T> {
  /** Satu data dari tombol baris, atau beberapa dari aksi massal. */
  items: T[];
  getName: (item: T) => string;
  /** Mis. `["tag", "tags"]`. */
  label: [singular: string, plural: string];
  /** Hasil hook hapus, mis. `useDeleteTags()`. */
  mutation: { isPending: boolean; mutate: (items: T[], options: { onSuccess: () => void }) => void };
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleted?: () => void;
}

const MAX_NAMES = 3;

/** Konfirmasi hapus untuk semua modul. Tetap terbuka jika servernya menolak. */
function CrudDeleteDialog<T>({
  items,
  getName,
  label: [singular, plural],
  mutation,
  open,
  onOpenChange,
  onDeleted,
}: CrudDeleteDialogProps<T>) {
  const names = items.slice(0, MAX_NAMES).map(getName).join(", ");
  const hiddenCount = items.length - MAX_NAMES;

  return (
    <AppDialog
      variant="danger"
      open={open}
      onOpenChange={onOpenChange}
      title={items.length > 1 ? `Delete ${items.length} ${plural}?` : `Delete ${singular}?`}
      description={
        items.length > 0 &&
        `${names}${hiddenCount > 0 ? `, and ${hiddenCount} more` : ""} will be deleted. This cannot be undone.`
      }
      confirmText="Delete"
      isLoading={mutation.isPending}
      onConfirm={() =>
        mutation.mutate(items, {
          onSuccess: () => {
            onOpenChange(false);
            onDeleted?.();
          },
        })
      }
    />
  );
}

export default CrudDeleteDialog;
