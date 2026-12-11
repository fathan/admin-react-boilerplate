import { useState } from "react";
import { Button, Card, Field, HStack, Stack } from "@chakra-ui/react";

import { AppDialog, AppDialogProps } from "@/components/shared/organisms/AppDialog";
import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";

type DemoProps = {
  trigger: string;
  triggerColor?: string;
  triggerVariant?: "solid" | "outline" | "ghost";
  /** When true, confirm shows a loading state for 1.5s before closing. */
  simulateLoading?: boolean;
  dialog: Omit<AppDialogProps, "open" | "onOpenChange" | "isLoading">;
};

/** Trigger button + AppDialog, with local open state for the docs. */
const DialogDemo = ({
  trigger,
  triggerColor = "blue",
  triggerVariant = "solid",
  simulateLoading = false,
  dialog,
}: DemoProps) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleConfirm = () => {
    dialog.onConfirm?.();

    if (simulateLoading) {
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        setOpen(false);
      }, 1500);
    } else {
      setOpen(false);
    }
  };

  return (
    <>
      <Button
        colorPalette={triggerColor}
        variant={triggerVariant}
        onClick={() => setOpen(true)}
      >
        {trigger}
      </Button>

      <AppDialog
        {...dialog}
        open={open}
        onOpenChange={setOpen}
        isLoading={loading}
        onConfirm={dialog.mode === "form" ? undefined : handleConfirm}
        onCancel={dialog.onCancel}
      />
    </>
  );
};

const DocOtherDialog = () => {
  return (
    <div className="flex flex-col gap-4">
      {/* Variant */}
      <Card.Root>
        <Card.Header>
          <Card.Title>Variant</Card.Title>
        </Card.Header>
        <Card.Body>
          <HStack gap={4} flexWrap="wrap">
            <DialogDemo
              trigger="Default"
              dialog={{
                title: "Default Dialog",
                description: "Neutral dialog with no status icon.",
                children: "Are you sure you want to continue?",
              }}
            />
            <DialogDemo
              trigger="Info"
              triggerColor="blue"
              triggerVariant="outline"
              dialog={{
                variant: "info",
                title: "New version available",
                description: "A new version of the app is ready.",
                children: "Refresh the page to load the latest changes.",
                confirmText: "Refresh",
              }}
            />
            <DialogDemo
              trigger="Success"
              triggerColor="green"
              triggerVariant="outline"
              dialog={{
                variant: "success",
                title: "Saved successfully",
                description: "Your changes have been saved.",
                children: "You can keep editing or go back to the list.",
                confirmText: "Got it",
              }}
            />
            <DialogDemo
              trigger="Warning"
              triggerColor="orange"
              triggerVariant="outline"
              dialog={{
                variant: "warning",
                title: "Unsaved changes",
                description: "You have unsaved changes.",
                children: "Leaving now will discard them.",
                confirmText: "Leave",
              }}
            />
            <DialogDemo
              trigger="Danger"
              triggerColor="red"
              triggerVariant="outline"
              dialog={{
                variant: "danger",
                title: "Delete item",
                description: "This action cannot be undone.",
                children: "Are you sure you want to delete this item?",
                confirmText: "Delete",
              }}
            />
          </HStack>
        </Card.Body>
      </Card.Root>

      {/* Mode */}
      <Card.Root>
        <Card.Header>
          <Card.Title>Mode</Card.Title>
        </Card.Header>
        <Card.Body>
          <HStack gap={4} flexWrap="wrap">
            <DialogDemo
              trigger="Confirm"
              triggerColor="red"
              dialog={{
                variant: "danger",
                mode: "confirm",
                title: "Confirm action",
                description: "Cancel and confirm buttons.",
                children: "Do you want to proceed?",
                confirmText: "Proceed",
              }}
            />
            <DialogDemo
              trigger="Alert"
              triggerColor="gray"
              triggerVariant="outline"
              dialog={{
                variant: "info",
                mode: "alert",
                title: "Heads up",
                description: "Single OK button, no cancel.",
                children: "Your session will expire in 5 minutes.",
              }}
            />
            <DialogDemo
              trigger="Form"
              triggerColor="teal"
              dialog={{
                mode: "form",
                formId: "docs-rename-form",
                title: "Rename folder",
                description: "Form mode: the submit button is linked to the form.",
                confirmText: "Save",
                children: (
                  <form
                    id="docs-rename-form"
                    onSubmit={(e) => {
                      e.preventDefault();
                    }}
                  >
                    <Field.Root>
                      <Field.Label>Folder name</Field.Label>
                      <BaseTextInput name="folderName" placeholder="e.g. Invoices" />
                    </Field.Root>
                  </form>
                ),
              }}
            />
          </HStack>
        </Card.Body>
      </Card.Root>

      {/* Size & placement */}
      <Card.Root>
        <Card.Header>
          <Card.Title>Size &amp; Placement</Card.Title>
        </Card.Header>
        <Card.Body>
          <Stack gap={4}>
            <HStack gap={4} flexWrap="wrap">
              <DialogDemo trigger="Size sm" triggerVariant="outline" dialog={{ size: "sm", title: "Small dialog", children: "size=\"sm\"" }} />
              <DialogDemo trigger="Size md" triggerVariant="outline" dialog={{ size: "md", title: "Medium dialog", children: "size=\"md\" (default)" }} />
              <DialogDemo trigger="Size xl" triggerVariant="outline" dialog={{ size: "xl", title: "Extra large dialog", children: "size=\"xl\"" }} />
            </HStack>
            <HStack gap={4} flexWrap="wrap">
              <DialogDemo trigger="Top" triggerVariant="outline" dialog={{ placement: "top", title: "Top placement", children: "placement=\"top\"" }} />
              <DialogDemo trigger="Center" triggerVariant="outline" dialog={{ placement: "center", title: "Center placement", children: "placement=\"center\" (default)" }} />
              <DialogDemo trigger="Bottom" triggerVariant="outline" dialog={{ placement: "bottom", title: "Bottom placement", children: "placement=\"bottom\"" }} />
            </HStack>
          </Stack>
        </Card.Body>
      </Card.Root>

      {/* Behavior */}
      <Card.Root>
        <Card.Header>
          <Card.Title>Behavior</Card.Title>
        </Card.Header>
        <Card.Body>
          <HStack gap={4} flexWrap="wrap">
            <DialogDemo
              trigger="Loading confirm"
              triggerColor="red"
              simulateLoading
              dialog={{
                variant: "danger",
                title: "Delete item",
                description: "Confirm shows a loading state for 1.5s.",
                children: "The dialog closes when the request finishes.",
                confirmText: "Delete",
              }}
            />
            <DialogDemo
              trigger="No close button"
              triggerVariant="outline"
              dialog={{
                title: "Locked dialog",
                description: "showCloseButton=false, closeOnInteractOutside=false",
                showCloseButton: false,
                closeOnInteractOutside: false,
                children: "Use the footer buttons to close.",
              }}
            />
          </HStack>
        </Card.Body>
      </Card.Root>
    </div>
  );
};

export default DocOtherDialog;
