import { useFormContext } from "react-hook-form";

import type { FormComplexValues } from "@/types/form-complex.types";
import { GENDER_OPTIONS } from "../constants";

import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import { BaseRadioGroup } from "@/components/shared/atoms/BaseRadioGroup";
import UIFormField from "@/components/shared/molecules/UIFormField";

export default function PersonalTab() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<FormComplexValues>();

  const e = errors.personal;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 pt-4">
      <UIFormField label="Nama Lengkap" error={e?.fullName?.message} isRequired>
        <BaseTextInput
          name="personal.fullName"
          placeholder="Nama lengkap"
          registration={register("personal.fullName")}
        />
      </UIFormField>

      <UIFormField label="Email" error={e?.email?.message} isRequired>
        <BaseTextInput
          name="personal.email"
          type="email"
          placeholder="email@mail.com"
          registration={register("personal.email")}
        />
      </UIFormField>

      <UIFormField label="No. HP" error={e?.phone?.message} isRequired>
        <BaseTextInput
          name="personal.phone"
          type="tel"
          placeholder="08xxxxxxxxxx"
          registration={register("personal.phone")}
        />
      </UIFormField>

      <UIFormField label="Tanggal Lahir" error={e?.birthDate?.message} isRequired>
        <BaseTextInput
          name="personal.birthDate"
          type="date"
          registration={register("personal.birthDate")}
        />
      </UIFormField>

      <div className="md:col-span-2">
        <UIFormField label="Jenis Kelamin" error={e?.gender?.message} isRequired>
          <BaseRadioGroup
            name="personal.gender"
            control={control}
            options={GENDER_OPTIONS}
            error={e?.gender?.message}
          />
        </UIFormField>
      </div>
    </div>
  );
}
