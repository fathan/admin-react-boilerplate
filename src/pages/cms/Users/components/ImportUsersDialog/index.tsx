import { useMemo } from "react";

import AppImportDialog, { type ImportColumn } from "@/components/shared/organisms/AppImportDialog";
import { useAssignableRoles } from "@/hooks/api/roles";
import { useImportUsers } from "@/hooks/api/users";
import { createUserImportSchema } from "./importSchema";

const COLUMNS: ImportColumn[] = [
  { key: "name", header: "Name", example: "Andi Pratama" },
  { key: "email", header: "Email", example: "andi@company.com" },
  { key: "password", header: "Password", example: "min. 8 characters", isSecret: true },
  { key: "role", header: "Role", example: "editor" },
  { key: "status", header: "Status", example: "active", isRequired: false },
];

interface ImportUsersDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ImportUsersDialog = ({ open, onOpenChange }: ImportUsersDialogProps) => {
  const roles = useAssignableRoles();
  const { mutateAsync } = useImportUsers();
  const schema = useMemo(() => createUserImportSchema(roles.map(({ value }) => value)), [roles]);

  return (
    <AppImportDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Import users"
      columns={COLUMNS}
      schema={schema}
      uniqueKey="email"
      // Satu request per baris, jadi dibatasi supaya tidak terkena rate limit server.
      maxRows={200}
      templateName="users-template"
      onImport={(rows, onProgress) => mutateAsync({ rows, onProgress })}
    />
  );
};

export default ImportUsersDialog;
