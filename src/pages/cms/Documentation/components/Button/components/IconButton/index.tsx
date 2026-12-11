import { LayoutDashboard, User, Users } from "lucide-react";

import BaseIcon from "@/components/shared/atoms/BaseIcon";
import BaseIconButton from "@/components/shared/atoms/BaseIconButton";

const DocButtonIconButton = () => {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-row gap-4">
        <BaseIconButton ariaLabel="User Icon Button" icon={<BaseIcon icon={Users} />} />
        <BaseIconButton ariaLabel="User Icon Button" icon={<BaseIcon icon={User} />} isDisabled />
        <BaseIconButton ariaLabel="User Icon Button" icon={<BaseIcon icon={LayoutDashboard} />} />
        <BaseIconButton ariaLabel="User Icon Button" icon={<BaseIcon icon={LayoutDashboard} />} />
      </div>
      <div className="flex flex-row gap-4">
        <BaseIconButton ariaLabel="Ghost" variant="ghost" icon={<BaseIcon icon={User} />} />
        <BaseIconButton ariaLabel="Outline" variant="outline" size="lg" icon={<BaseIcon icon={Users} />} />
      </div>
      <p className="text-sm text-gray-500">
        Menggunakan forwardRef, sehingga bisa dipakai sebagai trigger BaseTooltip.
        Prop Chakra IconButton (variant, size, colorPalette) juga diteruskan.
      </p>
    </div>
  )
}

export default DocButtonIconButton;
