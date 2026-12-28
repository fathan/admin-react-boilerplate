import { useState, type FormEvent } from "react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { AppModal } from "@/components/shared/organisms/AppModal";

/** Beri nama pesanan sebelum ditahan, supaya mudah dicari lagi. */
export const HoldDialog = ({ onSubmit, onClose }: { onSubmit: (label: string) => void; onClose: () => void }) => {
  const [label, setLabel] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit(label);
  };

  return (
    <AppModal
      open
      size="sm"
      onOpenChange={(open) => !open && onClose()}
      title="Tahan pesanan"
      footer={
        <BaseButton type="submit" form="pos-hold" width="full" colorPalette="primary">
          Tahan pesanan
        </BaseButton>
      }
    >
      <form id="pos-hold" onSubmit={handleSubmit}>
        <UIFormField label="Nama atau keterangan" helperText="Boleh dikosongkan">
          <BaseTextInput name="label" autoComplete="off" maxLength={40} placeholder="Mis. Budi, baju merah" value={label} onChange={(event) => setLabel(event.target.value)} />
        </UIFormField>
      </form>
    </AppModal>
  );
};
