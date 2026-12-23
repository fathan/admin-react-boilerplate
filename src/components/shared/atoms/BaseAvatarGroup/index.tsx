import BaseAvatar from "@/components/shared/atoms/BaseAvatar";

export interface BaseAvatarGroupUser {
  name: string;
  src?: string;
}

export interface BaseAvatarGroupProps {
  users: BaseAvatarGroupUser[];
  /** Jumlah avatar yang ditampilkan sebelum disingkat menjadi "+N". Default: `3`. */
  max?: number;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const overflowSizeClass: Record<NonNullable<BaseAvatarGroupProps["size"]>, string> = {
  sm: "w-8 h-8 text-xs",
  md: "w-10 h-10 text-sm",
  lg: "w-14 h-14 text-base",
  xl: "w-20 h-20 text-lg",
};

/**
 * Atom kumpulan avatar yang saling menumpuk. Sisa user di luar `max`
 * ditampilkan sebagai lingkaran "+N".
 */
const BaseAvatarGroup = ({ users, max = 3, size = "md", className = "" }: BaseAvatarGroupProps) => {
  const visible = users.slice(0, max);
  const overflow = users.length - visible.length;

  return (
    <div
      role="group"
      aria-label={users.map((user) => user.name).join(", ")}
      className={`flex items-center ${className}`}
    >
      {visible.map((user, index) => (
        <div
          key={`${user.name}-${index}`}
          className={`rounded-full ring-2 ring-white dark:ring-dark-surface ${index > 0 ? "-ml-2" : ""}`}
        >
          <BaseAvatar name={user.name} src={user.src} size={size} />
        </div>
      ))}
      {overflow > 0 && (
        <div
          aria-label={`${overflow} lainnya`}
          className={`-ml-2 rounded-full ring-2 ring-white dark:ring-dark-surface bg-gray-200 dark:bg-white/10 text-gray-700 dark:text-gray-300 font-medium inline-flex items-center justify-center ${overflowSizeClass[size]}`}
        >
          +{overflow}
        </div>
      )}
    </div>
  );
};

export default BaseAvatarGroup;
