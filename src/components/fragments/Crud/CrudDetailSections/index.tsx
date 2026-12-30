import type { ReactNode } from "react";
import { Tabs } from "@chakra-ui/react";
import { useSearchParams } from "react-router-dom";

interface CrudDetailSectionsProps {
  tabs: { label: string; content: ReactNode }[];
}

const toSlug = (label: string) => label.toLowerCase().replace(/\s+/g, "-");

/**
 * Isi halaman detail di dalam tab. Tab yang terbuka ditulis di alamatnya (`?tab=contact`), jadi tetap sama setelah halaman
 * dimuat ulang atau tautannya dibagikan. Untuk tab yang berisi modul lain, pakai `CrudDetailTabs`.
 */
const CrudDetailSections = ({ tabs }: CrudDetailSectionsProps) => {
  const [params, setParams] = useSearchParams();
  const asked = params.get("tab");
  const values = tabs.map(({ label }) => toSlug(label));
  const active = asked && values.includes(asked) ? asked : values[0];

  const open = (value: string) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.set("tab", value);
        return next;
      },
      { replace: true, preventScrollReset: true }
    );

  return (
    <Tabs.Root className="mt-6" value={active} onValueChange={({ value }) => open(value)}>
      <Tabs.List className="overflow-x-auto overflow-y-hidden">
        {tabs.map(({ label }, index) => (
          <Tabs.Trigger key={label} value={values[index]!} className="shrink-0">
            {label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {tabs.map(({ label, content }, index) => (
        <Tabs.Content key={label} value={values[index]!} className="pt-6">
          {content}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
};

export default CrudDetailSections;
