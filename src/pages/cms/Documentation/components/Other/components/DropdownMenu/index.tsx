import { Button } from "@chakra-ui/react";
import { Pencil, Trash } from "lucide-react";

import UIDropdownMenu from "@/components/shared/molecules/UIDropdownMenu";

const DocOtherDropdownMenu = () => {
  return (
    <div className="flex flex-col gap-6">
      <UIDropdownMenu
        trigger={<Button variant="outline">Actions</Button>}
        groupLabel="Row actions"
        items={[
          { value: "edit", label: "Edit", icon: <Pencil size={14} />, onSelect: () => console.log("edit") },
          { value: "disabled", label: "Duplicate", disabled: true },
          { value: "delete", label: "Delete", color: "red.500", icon: <Trash size={14} />, onSelect: () => console.log("delete") },
        ]}
      />

      <UIDropdownMenu
        trigger={<Button variant="subtle" colorPalette="blue">Hidden items</Button>}
        items={[
          { value: "admin", label: "Admin only", hidden: true },
          { value: "public", label: "Visible to everyone" },
        ]}
      />
    </div>
  );
};

export default DocOtherDropdownMenu;
