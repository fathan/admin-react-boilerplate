import { ReactNode } from "react";
import { Box, Field, Text, type FieldRootProps } from "@chakra-ui/react";

type UIFormFieldProps = {
  label?: string;
  error?: string;
  helperText?: ReactNode;
  isRequired?: boolean;
  children: ReactNode;
  className?: string;
  /** `"horizontal"` menaruh label di kiri input mulai layar `md`. Di bawahnya label tetap di atas. Default: `"vertical"`. */
  orientation?: "vertical" | "horizontal";
  /** Lebar kolom label saat horizontal, dalam satuan CSS. Default: `"10rem"`. */
  labelWidth?: string;
};

const getHorizontalProps = (labelWidth: string): FieldRootProps => ({
  display: { base: "flex", md: "grid" },
  gridTemplateColumns: `${labelWidth} minmax(0, 1fr)`,
  columnGap: "6",
  alignItems: "start",
});

const UIFormField = ({
  label,
  error,
  helperText,
  isRequired = false,
  children,
  className,
  orientation = "vertical",
  labelWidth = "10rem",
}: UIFormFieldProps) => {
  const isHorizontal = orientation === "horizontal";

  const control = (
    <>
      {children}

      {error ? (
        <Text color="fg.error" fontSize="sm" mt={1}>
          {error}
        </Text>
      ) : helperText ? (
        <Field.HelperText>{helperText}</Field.HelperText>
      ) : null}
    </>
  );

  return (
    <Field.Root invalid={!!error} mb={4} className={className} {...(isHorizontal && getHorizontalProps(labelWidth))}>
      {label && (
        // Jarak atas membuat label sejajar dengan teks di dalam input setinggi 40px
        <Field.Label {...(isHorizontal && { pt: { md: "2.5" } })}>
          {label}
          {isRequired && (
            <Text as="span" color="fg.error">
              *
            </Text>
          )}
        </Field.Label>
      )}

      {isHorizontal ? (
        // Selalu di kolom kedua, supaya field tanpa label tetap sejajar dengan yang lain
        <Box
          gridColumn={{ md: "2" }}
          display="flex"
          flexDirection="column"
          alignItems="flex-start"
          justifyContent="center"
          gap="1.5"
          width="full"
          minH={{ md: "10" }}
        >
          {control}
        </Box>
      ) : (
        control
      )}
    </Field.Root>
  );
};

export default UIFormField;
