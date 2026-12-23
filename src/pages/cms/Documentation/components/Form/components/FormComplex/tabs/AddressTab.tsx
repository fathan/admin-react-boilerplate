import { useFormContext } from "react-hook-form";
import { Spinner, Text } from "@chakra-ui/react";

import type { FormComplexValues } from "@/types/form-complex.types";
import { useFormComplexOptions } from "@/hooks/api/form-complex";

import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import { BaseTextArea } from "@/components/shared/atoms/BaseTextarea";
import { BaseSelectInput } from "@/components/shared/atoms/BaseSelectInput";
import UIFormField from "@/components/shared/molecules/UIFormField";

export default function AddressTab() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<FormComplexValues>();

  const { data: options, isPending, isError } = useFormComplexOptions();

  const provinces = options?.provinces ?? [];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 pt-4">
      {(isPending || isError) && (
        <div className="md:col-span-2 mb-4 flex items-center gap-2">
          {isPending ? (
            <>
              <Spinner size="sm" />
              <Text fontSize="sm">Memuat opsi provinsi...</Text>
            </>
          ) : (
            <Text fontSize="sm" color="fg.error">
              Gagal memuat opsi provinsi
            </Text>
          )}
        </div>
      )}

      <div className="md:col-span-2">
        <UIFormField label="Alamat" error={errors.address?.address?.message}>
          <BaseTextArea
            name="address.address"
            placeholder="Jalan, nomor, RT/RW"
            registration={register("address.address")}
          />
        </UIFormField>
      </div>

      <UIFormField label="Provinsi" error={errors.address?.province?.message}>
        <BaseSelectInput
          label="Provinsi"
          name="address.province"
          control={control}
          options={provinces}
          placeholder="Pilih provinsi"
          error={errors.address?.province?.message}
        />
      </UIFormField>

      <UIFormField label="Kota" error={errors.address?.city?.message}>
        <BaseTextInput
          name="address.city"
          placeholder="Nama kota"
          registration={register("address.city")}
        />
      </UIFormField>

      <UIFormField label="Kode Pos" error={errors.address?.postalCode?.message}>
        <BaseTextInput
          name="address.postalCode"
          placeholder="12345"
          registration={register("address.postalCode")}
        />
      </UIFormField>
    </div>
  );
}
