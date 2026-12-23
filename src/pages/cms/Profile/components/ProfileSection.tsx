import type { ReactNode } from "react";

import UIContentCard from "@/components/shared/molecules/UIContentCard";

interface ProfileSectionProps {
  title: string;
  description: string;
  children: ReactNode;
}

/** Satu bagian halaman profil: penjelasan di kiri, isinya di kanan. */
const ProfileSection = ({ title, description, children }: ProfileSectionProps) => (
  <UIContentCard>
    <section aria-label={title} className="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-10">
      <div>
        <h2 className="font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{description}</p>
      </div>
      <div className="max-w-xl">{children}</div>
    </section>
  </UIContentCard>
);

export default ProfileSection;
