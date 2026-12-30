import BaseSegmentedControl from "@/components/shared/atoms/BaseSegmentedControl";

interface DetailControlProps {
  isTabbed: boolean;
  onChange: (isTabbed: boolean) => void;
}

/** Pilihan tampilan halaman detail, untuk modul yang punya tab, bagian, atau daftar. */
export const DetailControl = ({ isTabbed, onChange }: DetailControlProps) => (
  <div className="mt-6">
    <h3 className="mb-2 text-sm font-medium">Halaman detail</h3>
    <BaseSegmentedControl
      ariaLabel="Halaman detail"
      options={[
        { label: "Berurutan ke bawah", value: "stacked" },
        { label: "Tab yang bisa diklik", value: "tabs" },
      ]}
      value={isTabbed ? "tabs" : "stacked"}
      onChange={(value) => onChange(value === "tabs")}
    />
  </div>
);
