import { useEffect } from "react";
import { Badge, Box, Tabs, Text } from "@chakra-ui/react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckIcon } from "lucide-react";

import type { FormComplexValues, TabKey } from "@/types/form-complex.types";
import { useSubmitFormComplex } from "@/hooks/api/form-complex";
import { formComplexSchema } from "./schema";
import { TAB_ITEMS } from "./constants";
import { initialFormComplexValues, useFormComplexStore } from "@/stores/formComplexStore";

import PersonalTab from "./tabs/PersonalTab";
import AddressTab from "./tabs/AddressTab";
import PreferencesTab from "./tabs/PreferencesTab";
import AttachmentsTab from "./tabs/AttachmentsTab";

import { AppFormWrapper } from "@/components/shared/organisms/AppFormWrapper";
import UIFormActions from "@/components/shared/molecules/UIFormActions";
import UIDebugErrorRHF from "@/components/shared/molecules/UIDebugErrorRHF";

const TAB_CONTENT: Record<TabKey, React.ReactNode> = {
  personal: <PersonalTab />,
  address: <AddressTab />,
  preferences: <PreferencesTab />,
  attachments: <AttachmentsTab />,
};

export default function DocFormComplex() {
  // Tab aktif & nilai form disimpan terpusat di zustand
  const activeTab = useFormComplexStore((s) => s.activeTab);
  const setActiveTab = useFormComplexStore((s) => s.setActiveTab);
  const setTabValues = useFormComplexStore((s) => s.setTabValues);
  const resetStore = useFormComplexStore((s) => s.reset);

  const submit = useSubmitFormComplex();

  const methods = useForm<FormComplexValues>({
    resolver: zodResolver(formComplexSchema),
    defaultValues: useFormComplexStore.getState().values,
    mode: "onTouched",
  });

  const {
    handleSubmit,
    reset,
    formState: { errors },
  } = methods;

  // Sinkronkan perubahan form ke zustand, per tab
  useEffect(() => {
    const subscription = methods.watch((value, { name }) => {
      if (!name) return;
      const tab = name.split(".")[0] as TabKey;
      setTabValues(tab, value[tab] as FormComplexValues[TabKey]);
    });
    return () => subscription.unsubscribe();
  }, [methods, setTabValues]);

  const onSubmit = (values: FormComplexValues) => {
    submit.mutate(values, {
      onSuccess: () => {
        resetStore();
        reset(initialFormComplexValues);
      },
    });
  };

  // Jika validasi gagal, pindah ke tab pertama yang punya error
  const onInvalid = (invalid: typeof errors) => {
    const firstErrorTab = TAB_ITEMS.find((tab) => invalid[tab.value]);
    if (firstErrorTab) setActiveTab(firstErrorTab.value);
  };

  const handleReset = () => {
    resetStore();
    reset(initialFormComplexValues);
  };

  return (
    <Box maxW="full" mx="auto" mt={10}>
      <FormProvider {...methods}>
        <AppFormWrapper onSubmit={handleSubmit(onSubmit, onInvalid)}>
          <Tabs.Root
            value={activeTab}
            onValueChange={(details) => setActiveTab(details.value as TabKey)}
            variant="line"
          >
            <Tabs.List>
              {TAB_ITEMS.map((tab) => (
                <Tabs.Trigger key={tab.value} value={tab.value}>
                  {tab.label}
                  {errors[tab.value] && (
                    <Badge colorPalette="red" size="sm" ml={2}>
                      !
                    </Badge>
                  )}
                </Tabs.Trigger>
              ))}
              <Tabs.Indicator />
            </Tabs.List>

            {TAB_ITEMS.map((tab) => (
              <Tabs.Content key={tab.value} value={tab.value}>
                {TAB_CONTENT[tab.value]}
              </Tabs.Content>
            ))}
          </Tabs.Root>

          {submit.isError && (
            <Text color="fg.error" fontSize="sm" mt={4}>
              {(submit.error as any)?.message ?? "Terjadi kesalahan saat mengirim data"}
            </Text>
          )}

          <UIFormActions
            align="right"
            actions={[
              {
                label: "Reset",
                variant: "ghost",
                colorScheme: "gray",
                onClick: handleReset,
              },
              {
                label: "Submit",
                type: "submit",
                colorScheme: "primary",
                isLoading: submit.isPending,
                loadingText: "Mengirim...",
                leftIcon: <CheckIcon />,
              },
            ]}
          />
        </AppFormWrapper>
      </FormProvider>

      <UIDebugErrorRHF errors={errors} />
    </Box>
  );
}
