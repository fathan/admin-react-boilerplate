import { Flex } from "@chakra-ui/react";
import { Check } from "lucide-react";

import BaseIcon from "@/components/shared/atoms/BaseIcon";
import BaseText from "@/components/shared/atoms/BaseText";

export interface UIStepperStep {
  label: string;
  description?: string;
}

export interface UIStepperProps {
  steps: UIStepperStep[];
  /** Zero-based index of the active step. */
  currentStep: number;
  colorPalette?: string;
}

/**
 * Molecule: horizontal progress indicator for multi-step flows.
 * Steps before currentStep show a check mark; the active step is highlighted.
 */
const UIStepper = ({ steps, currentStep, colorPalette = "primary" }: UIStepperProps) => {
  return (
    <Flex align="flex-start" w="full">
      {steps.map((step, index) => {
        const isDone = index < currentStep;
        const isActive = index === currentStep;
        const isLast = index === steps.length - 1;

        return (
          <Flex key={step.label} flex={isLast ? "0 0 auto" : "1"} direction="column" align="center" minW={0}>
            <Flex align="center" w="full">
              <Flex
                align="center"
                justify="center"
                w={8}
                h={8}
                rounded="full"
                flexShrink={0}
                borderWidth="2px"
                borderColor={isDone || isActive ? `${colorPalette}.500` : "border.emphasized"}
                bg={isDone ? `${colorPalette}.500` : "transparent"}
                color={isDone ? "white" : isActive ? `${colorPalette}.fg` : "fg.muted"}
                fontWeight="semibold"
              >
                {isDone ? <BaseIcon icon={Check} size={16} /> : index + 1}
              </Flex>
              {!isLast && (
                <Flex
                  flex="1"
                  h="2px"
                  mx={2}
                  bg={isDone ? `${colorPalette}.500` : "bg.emphasized"}
                />
              )}
            </Flex>
            <BaseText
              display="block"
              mt={2}
              fontSize="sm"
              fontWeight={isActive ? "semibold" : "medium"}
              color={isActive ? "fg" : "fg.muted"}
              textAlign="center"
            >
              {step.label}
            </BaseText>
            {step.description && (
              <BaseText display="block" fontSize="xs" color="fg.muted" textAlign="center">
                {step.description}
              </BaseText>
            )}
          </Flex>
        );
      })}
    </Flex>
  );
};

export default UIStepper;
