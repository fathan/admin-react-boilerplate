import { useState } from "react";
import { Button, Card, HStack, Stack } from "@chakra-ui/react";

import UIStepper, { UIStepperStep } from "@/components/shared/molecules/UIStepper";

const steps: UIStepperStep[] = [
  { label: "Account", description: "Basic info" },
  { label: "Profile", description: "Details" },
  { label: "Review", description: "Confirm" },
  { label: "Done" },
];

const DocOtherStepper = () => {
  const [current, setCurrent] = useState(0);
  const last = steps.length - 1;

  return (
    <Stack gap={4}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Interactive</Card.Title>
        </Card.Header>
        <Card.Body>
          <Stack gap={6}>
            <UIStepper steps={steps} currentStep={current} />
            <HStack justify="flex-end">
              <Button variant="outline" disabled={current === 0} onClick={() => setCurrent((c) => c - 1)}>
                Back
              </Button>
              <Button colorPalette="blue" disabled={current === last} onClick={() => setCurrent((c) => c + 1)}>
                Next
              </Button>
            </HStack>
          </Stack>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Color palette</Card.Title>
        </Card.Header>
        <Card.Body>
          <UIStepper steps={steps.slice(0, 3)} currentStep={1} colorPalette="green" />
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default DocOtherStepper;
