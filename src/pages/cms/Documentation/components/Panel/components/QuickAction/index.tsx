import { FileText, Folder, Users } from "lucide-react";

import UIQuickAction from "@/components/shared/molecules/UIQuickAction";

const DocPanelQuickAction = () => {
  return (
    <div className="grid grid-cols-2 gap-4 max-w-xl">
      <UIQuickAction icon={FileText} label="New Page" onClick={() => console.log("New Page")} />
      <UIQuickAction icon={FileText} label="New Posts" onClick={() => console.log("New Posts")} />
      <UIQuickAction icon={Users} label="Manage Users" onClick={() => console.log("Manage Users")} />
      <UIQuickAction icon={Folder} label="Documentations" onClick={() => console.log("Documentations")} />
    </div>
  );
};

export default DocPanelQuickAction;
