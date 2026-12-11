import { Card, HStack, Stack } from "@chakra-ui/react";

import BaseLoaderSpiner from "@/components/shared/atoms/BaseLoaderSpiner";

const DocMiscLoaderSpiner = () => {
  return (
    <Stack gap={4}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Size</Card.Title>
        </Card.Header>
        <Card.Body>
          <HStack gap={6}>
            <BaseLoaderSpiner size="xs" />
            <BaseLoaderSpiner size="sm" />
            <BaseLoaderSpiner size="md" />
            <BaseLoaderSpiner size="lg" />
            <BaseLoaderSpiner size="xl" />
          </HStack>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>With label</Card.Title>
        </Card.Header>
        <Card.Body>
          <BaseLoaderSpiner label="Loading data..." />
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Centered</Card.Title>
        </Card.Header>
        <Card.Body>
          <BaseLoaderSpiner centered color="green.500" label="Saving..." />
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default DocMiscLoaderSpiner;
