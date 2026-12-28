import type { ReactNode } from "react";

type FormSectionProps = {
  title: string;
  description: string;
  children: ReactNode;
};

/** Kelompok field dengan judul. `fieldset` membuat judulnya ikut dibacakan screen reader. */
export const FormSection = ({ title, description, children }: FormSectionProps) => (
  <fieldset className="m-0 min-w-0 border-0 p-0">
    <legend className="p-0 font-semibold">{title}</legend>
    <p className="mb-4 mt-1 text-sm text-gray-500 dark:text-gray-400">{description}</p>
    {children}
  </fieldset>
);
