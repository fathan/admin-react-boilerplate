import { useFormContext } from "react-hook-form";

import type { FormComplexValues } from "@/types/form-complex.types";
import { useFormComplexOptions } from "@/hooks/api/form-complex";
import { THEME_OPTIONS } from "../constants";

import { BaseTextArea } from "@/components/shared/atoms/BaseTextarea";
import { BaseRadioGroup } from "@/components/shared/atoms/BaseRadioGroup";
import { BaseSwitchInput } from "@/components/shared/atoms/BaseSwitchInput";
import BaseRating from "@/components/shared/atoms/BaseRating";
import { CheckboxCardField } from "@/components/shared/molecules/UICheckboxCardField";
import UIFormField from "@/components/shared/molecules/UIFormField";

export default function PreferencesTab() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<FormComplexValues>();

  const { data: options } = useFormComplexOptions();
  const interests = options?.interests ?? [];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 pt-4">
      <div className="md:col-span-2">
        <UIFormField label="Minat" error={errors.preferences?.interests?.message}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {interests.map((item) => (
              <CheckboxCardField<FormComplexValues>
                key={item.value}
                name="preferences.interests"
                control={control}
                value={item.value}
                label={item.label}
                description={item.description ?? ""}
              />
            ))}
          </div>
        </UIFormField>
      </div>

      <UIFormField label="Tema" error={errors.preferences?.theme?.message}>
        <BaseRadioGroup
          name="preferences.theme"
          control={control}
          options={THEME_OPTIONS}
          error={errors.preferences?.theme?.message}
        />
      </UIFormField>

      <UIFormField label="Newsletter" helperText="Terima info produk terbaru">
        <BaseSwitchInput<FormComplexValues>
          name="preferences.newsletter"
          control={control}
        />
      </UIFormField>

      <UIFormField label="Rating" helperText="Seberapa puas dengan layanan kami">
        <BaseRating name="preferences.rating" control={control} />
      </UIFormField>

      <div className="md:col-span-2">
        <UIFormField label="Catatan" error={errors.preferences?.notes?.message}>
          <BaseTextArea
            name="preferences.notes"
            placeholder="Catatan tambahan (opsional)"
            registration={register("preferences.notes")}
          />
        </UIFormField>
      </div>
    </div>
  );
}
