import BaseAvatar from "@/components/shared/atoms/BaseAvatar";
import BaseBadge from "@/components/shared/atoms/BaseBadge";
import BaseButton from "@/components/shared/atoms/BaseButton";

import type { DemoMember } from "./demoData";

/** Komponen biasa, tanpa kode khusus untuk skeleton. */
export const MemberCard = ({ member }: { member: DemoMember }) => (
  <article className="flex flex-col gap-4 rounded-xl border border-gray-200 p-5 dark:border-white/10">
    <div className="flex items-center gap-3">
      <BaseAvatar name={member.name} />
      <div className="min-w-0">
        <h3 className="font-semibold">{member.name}</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">{member.role}</p>
      </div>
    </div>
    <p className="flex-1 text-sm text-gray-700 dark:text-gray-300">{member.bio}</p>
    <div className="flex items-center justify-between">
      <BaseBadge colorPalette="blue">{member.projects} proyek</BaseBadge>
      <BaseButton size="xs" variant="outline">
        Lihat profil
      </BaseButton>
    </div>
  </article>
);
