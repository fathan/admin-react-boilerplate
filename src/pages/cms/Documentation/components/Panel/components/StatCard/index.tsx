import { FileText, Eye, Users } from "lucide-react";

import UIStatCard from "@/components/shared/molecules/UIStatCard";

const DocPanelStatCard = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <UIStatCard icon={Users} label="Total Users" value="1,234" change={12} changeLabel="vs last month" />
      <UIStatCard icon={FileText} label="Pages" value="56" change={8} />
      <UIStatCard icon={Eye} label="Posts" value="12.5K" change={-3} />
    </div>
  );
};

export default DocPanelStatCard;
