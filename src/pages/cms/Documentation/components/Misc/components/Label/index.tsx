import { Card, Field, Stack } from "@chakra-ui/react";

import BaseLabel from "@/components/shared/atoms/BaseLabel";

const DocMiscLabel = () => {
  return (
    <Stack gap={4}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Default</Card.Title>
        </Card.Header>
        <Card.Body>
          <Field.Root>
            <BaseLabel>Email</BaseLabel>
            <input className="border rounded px-2 py-1" />
          </Field.Root>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Required</Card.Title>
        </Card.Header>
        <Card.Body>
          <Field.Root>
            <BaseLabel isRequired>Full name</BaseLabel>
            <input className="border rounded px-2 py-1" />
          </Field.Root>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Helper text</Card.Title>
        </Card.Header>
        <Card.Body>
          <Field.Root>
            <BaseLabel helper="Optional">Nickname</BaseLabel>
            <input className="border rounded px-2 py-1" />
          </Field.Root>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default DocMiscLabel;
