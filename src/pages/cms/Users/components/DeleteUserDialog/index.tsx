import { AppDialog } from "@/components/shared/organisms/AppDialog";
import { useBulkDeleteUsers, useDeleteUser } from "@/hooks/api/users";
import type { User } from "@/types/user.types";

interface DeleteUserDialogProps {
  /** Satu user dari tombol baris, atau beberapa dari aksi massal. */
  users: User[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleted?: () => void;
}

const MAX_NAMES = 3;

const describe = (users: User[]) => {
  const [first] = users;
  if (users.length === 1) return `${first!.name} (${first!.email})`;

  const names = users.slice(0, MAX_NAMES).map(({ name }) => name).join(", ");
  const hiddenCount = users.length - MAX_NAMES;
  return hiddenCount > 0 ? `${names}, and ${hiddenCount} more` : names;
};

const DeleteUserDialog = ({ users, open, onOpenChange, onDeleted }: DeleteUserDialogProps) => {
  const { mutate: deleteOne, isPending: isDeletingOne } = useDeleteUser();
  const { mutate: deleteMany, isPending: isDeletingMany } = useBulkDeleteUsers();

  const handleConfirm = () => {
    const onSuccess = () => {
      onOpenChange(false);
      onDeleted?.();
    };

    if (users.length === 1) deleteOne(String(users[0]!.id), { onSuccess });
    else deleteMany(users, { onSuccess });
  };

  return (
    <AppDialog
      variant="danger"
      open={open}
      onOpenChange={onOpenChange}
      title={users.length > 1 ? `Delete ${users.length} users?` : "Delete user?"}
      description={
        users.length > 0 && `${describe(users)} will no longer be able to sign in. This cannot be undone.`
      }
      confirmText="Delete"
      isLoading={isDeletingOne || isDeletingMany}
      onConfirm={handleConfirm}
    />
  );
};

export default DeleteUserDialog;
