import type { ReactNode } from "react";

import UIContentCard from "@/components/shared/molecules/UIContentCard";

/** Perintah hasilnya. Selalu terlihat: di samping form pada layar lebar, di tepi bawah pada layar lain. */
export const CommandPanel = ({ children }: { children: ReactNode }) => (
  <section
    aria-label="Perintah"
    className="sticky bottom-4 z-10 min-w-0 rounded-2xl shadow-lg xl:bottom-auto xl:top-20 xl:shadow-none"
  >
    <UIContentCard>
      <h2 className="mb-2 text-lg font-semibold xl:mb-4">Perintah</h2>
      {children}
    </UIContentCard>
  </section>
);
