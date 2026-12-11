import { Flex } from "@chakra-ui/react";
import { ReactNode } from "react";

import BaseText from "@/components/shared/atoms/BaseText";

export interface UIPageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  /** Action buttons aligned to the right, e.g. "Create" or "Export". */
  actions?: ReactNode;
}

/**
 * Molecule: page title, optional description, and right-aligned actions.
 */
const UIPageHeader = ({ title, description, actions }: UIPageHeaderProps) => {
  return (
    <Flex justify="space-between" align="center" gap={4} wrap="wrap" mb={8}>
      <div>
        <BaseText as="h1" display="block" fontSize="3xl" fontWeight="bold">
          {title}
        </BaseText>
        {description && (
          <BaseText display="block" color="gray.600" mt={1}>
            {description}
          </BaseText>
        )}
      </div>
      {actions && <Flex gap={2} align="center">{actions}</Flex>}
    </Flex>
  );
};

export default UIPageHeader;
