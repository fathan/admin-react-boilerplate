import { Button, Flex } from "@chakra-ui/react";
import { ReactNode } from "react";

import { AppModal, AppModalProps } from "@/components/shared/organisms/AppModal";
import BaseText from "@/components/shared/atoms/BaseText";
import UIModalStatusIcon, {
  UIModalStatusTone,
} from "@/components/shared/molecules/UIModalStatusIcon";

/* -------------------------------------------------- */
/* Types */
/* -------------------------------------------------- */

/** "default" has no status icon and uses a blue confirm button. */
export type AppDialogVariant = "default" | UIModalStatusTone;

/**
 * - confirm: Cancel + Confirm buttons
 * - alert:   single OK button (no cancel)
 * - form:    Cancel + submit button; children must contain a <form id={formId}>
 */
export type AppDialogMode = "confirm" | "alert" | "form";

export interface AppDialogProps
  extends Omit<AppModalProps, "title" | "footer" | "children"> {
  variant?: AppDialogVariant;
  mode?: AppDialogMode;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  /** Shows a spinner on the confirm button and disables the actions. */
  isLoading?: boolean;
  /** Required in form mode: id of the <form> rendered in children. */
  formId?: string;
}

const CONFIRM_PALETTE: Record<AppDialogVariant, string> = {
  default: "primary",
  info: "blue",
  success: "green",
  warning: "orange",
  danger: "red",
};

/* -------------------------------------------------- */
/* AppDialog Organism */
/* -------------------------------------------------- */

/**
 * Organism: dialog with status variants and action modes.
 * Built on AppModal, UIModalStatusIcon, and BaseText.
 * The consumer controls `open`; close it inside onConfirm/onCancel when done.
 */
export const AppDialog = ({
  variant = "default",
  mode = "confirm",
  title,
  description,
  children,
  confirmText,
  cancelText = "Cancel",
  onConfirm,
  onCancel,
  isLoading = false,
  formId,
  open,
  onOpenChange,
  ...modalProps
}: AppDialogProps) => {
  const isForm = mode === "form";
  const showCancel = mode !== "alert";
  const defaultConfirm = mode === "alert" ? "OK" : "Confirm";

  const handleCancel = () => {
    onCancel?.();
    onOpenChange(false);
  };

  const footer = (
    <>
      {showCancel && (
        <Button
          variant="ghost"
          onClick={handleCancel}
          disabled={isLoading}
        >
          {cancelText}
        </Button>
      )}
      <Button
        colorPalette={CONFIRM_PALETTE[variant]}
        loading={isLoading}
        type={isForm ? "submit" : "button"}
        form={isForm ? formId : undefined}
        onClick={isForm ? undefined : onConfirm}
      >
        {confirmText ?? defaultConfirm}
      </Button>
    </>
  );

  return (
    <AppModal
      {...modalProps}
      open={open}
      onOpenChange={onOpenChange}
      title={
        <Flex as="span" align="center" gap={3}>
          {variant !== "default" && <UIModalStatusIcon tone={variant} />}
          <span>{title}</span>
        </Flex>
      }
      footer={footer}
    >
      <Flex direction="column" gap={3}>
        {description && (
          <BaseText display="block" fontSize="sm" color="fg.muted">
            {description}
          </BaseText>
        )}
        {children}
      </Flex>
    </AppModal>
  );
};

export default AppDialog;
