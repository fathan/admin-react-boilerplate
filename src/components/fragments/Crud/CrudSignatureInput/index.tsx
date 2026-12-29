import { useState } from "react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseSignaturePad from "@/components/shared/atoms/BaseSignaturePad";
import UIFormField from "@/components/shared/molecules/UIFormField";

interface CrudSignatureInputProps {
  label: string;
  /** Gambar tanda tangan dalam bentuk data URL. `""` berarti kosong. */
  value: string;
  onChange: (dataUrl: string) => void;
  error?: string;
  isRequired?: boolean;
}

/** Tanda tangan. Yang sudah tersimpan tampil sebagai gambar sampai pengguna memilih untuk menggantinya. */
const CrudSignatureInput = ({ label, value, onChange, error, isRequired }: CrudSignatureInputProps) => {
  const [saved, setSaved] = useState(value);

  if (saved) {
    return (
      <UIFormField label={label} isRequired={isRequired} error={error}>
        <img src={saved} alt={label} className="h-32 max-w-full rounded-md border border-gray-300 bg-white object-contain" />
        <BaseButton
          size="sm"
          variant="outline"
          className="mt-2 self-start"
          onClick={() => {
            setSaved("");
            onChange("");
          }}
        >
          Sign again
        </BaseButton>
      </UIFormField>
    );
  }

  return (
    <BaseSignaturePad
      label={label}
      required={isRequired}
      error={error}
      placeholder="Sign here"
      onChange={(dataUrl) => onChange(dataUrl ?? "")}
      className="mb-4"
    />
  );
};

export default CrudSignatureInput;
