import AppSelect2 from "@/components/shared/organisms/AppSelect2";

interface CrudTagsInputProps {
  name: string;
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  error?: string;
  isRequired?: boolean;
}

const toOption = (text: string) => ({ label: text, value: text });

/** Isian berupa beberapa kata bebas. Tekan Enter untuk menambahkan. */
const CrudTagsInput = ({ name, label, value, onChange, error, isRequired }: CrudTagsInputProps) => (
  <AppSelect2
    name={name}
    label={label}
    error={error}
    isRequired={isRequired}
    placeholder="Type, then press Enter"
    formatCreateLabel={(input) => `Add "${input}"`}
    multiple
    creatable
    value={value.map(toOption)}
    onChange={(options) => onChange(Array.isArray(options) ? options.map((option) => String(option.value).trim()) : [])}
  />
);

export default CrudTagsInput;
