import { Button, Stack } from "@chakra-ui/react";

import UIPopover from "@/components/shared/molecules/UIPopover";

const DocOtherPopover = () => {
  return (
    <Stack gap={6} align="flex-start">
      <UIPopover
        trigger={<Button variant="outline">Info</Button>}
        title="About this page"
      >
        Popovers show extra details next to the element that opened them.
      </UIPopover>

      <UIPopover
        trigger={<Button colorPalette="blue">Placement top</Button>}
        placement="top"
        title="Top"
      >
        This popover opens above the trigger.
      </UIPopover>

      <UIPopover
        trigger={<Button variant="subtle">No title</Button>}
        placement="right"
        width="56"
      >
        Title is optional.
      </UIPopover>
    </Stack>
  );
};

export default DocOtherPopover;
