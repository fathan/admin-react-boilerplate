import { Card, Stack } from "@chakra-ui/react";

import BaseSkeleton from "@/components/shared/atoms/BaseSkeleton";

const DocMiscSkeleton = () => {
  return (
    <Stack gap={4}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Text (default)</Card.Title>
        </Card.Header>
        <Card.Body>
          <BaseSkeleton />
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Circle</Card.Title>
        </Card.Header>
        <Card.Body>
          <BaseSkeleton variant="circle" width={12} />
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Rect</Card.Title>
        </Card.Header>
        <Card.Body>
          <BaseSkeleton variant="rect" height={24} />
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default DocMiscSkeleton;
