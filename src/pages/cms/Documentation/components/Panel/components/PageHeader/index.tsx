import { Button } from "@chakra-ui/react";
import { Plus } from "lucide-react";

import UIPageHeader from "@/components/shared/molecules/UIPageHeader";

const DocPanelPageHeader = () => {
  return (
    <div className="flex flex-col gap-8">
      <UIPageHeader title="Users" description="Manage the users of this application." />

      <UIPageHeader
        title="Posts"
        description="With action buttons on the right."
        actions={
          <>
            <Button variant="outline">Export</Button>
            <Button colorPalette="blue">
              <Plus size={16} /> New Post
            </Button>
          </>
        }
      />
    </div>
  );
};

export default DocPanelPageHeader;
