import type { ReactNode } from "react";

/** Penjelasan di bawah contoh. */
export const DocNote = ({ children }: { children: ReactNode }) => (
  <p className="text-sm text-gray-700 dark:text-gray-300">{children}</p>
);

/** Beberapa penjelasan atau aturan singkat. */
export const DocList = ({ items }: { items: ReactNode[] }) => (
  <ul className="list-disc space-y-1.5 pl-5 text-sm text-gray-700 dark:text-gray-300">
    {items.map((item, index) => (
      <li key={index}>{item}</li>
    ))}
  </ul>
);
