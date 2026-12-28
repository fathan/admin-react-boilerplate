import { useEffect, useRef, useState, type ReactNode } from "react";
import { Switch } from "@chakra-ui/react";
import { ArrowLeft, Ban, Bell, Copy, LogOut, Pin, Trash2, X, type LucideIcon } from "lucide-react";

import BaseAvatar, { type BaseAvatarProps } from "@/components/shared/atoms/BaseAvatar";
import BaseIconButton from "@/components/shared/atoms/BaseIconButton";
import type { ChatLabel } from "@/components/shared/organisms/AppChatList";
import type { ChatMessage, ChatUser } from "@/components/shared/organisms/AppChatRoom";
import AppDialog from "@/components/shared/organisms/AppDialog";
import { toaster } from "@/components/ui/toaster";

import { SharedMedia } from "./SharedMedia";

export interface ChatProfileField {
  label: string;
  value: string;
  icon?: LucideIcon;
  /** Mis. `"tel:..."` atau `"mailto:..."`. */
  href?: string;
}

export interface ChatProfileAction {
  label: string;
  icon: LucideIcon;
  href?: string;
  onSelect?: () => void;
}

export interface ChatProfileMember extends ChatUser {
  presence?: BaseAvatarProps["status"];
}

export interface AppChatProfileProps {
  name: string;
  avatar?: string;
  presence?: BaseAvatarProps["status"];
  /** Keterangan di bawah nama, mis. `"Online"` atau `"5 anggota"`. */
  subtitle?: ReactNode;
  isGroup?: boolean;
  /** Bio kontak atau deskripsi grup. */
  about?: string;
  labels?: ChatLabel[];
  /** Tombol bulat di bawah nama, mis. telepon dan email. */
  actions?: ChatProfileAction[];
  /** Data kontak, masing-masing dengan tombol salin. */
  fields?: ChatProfileField[];
  /** Pesan di percakapan ini. Foto, file, dan tautannya dikumpulkan sendiri. */
  messages?: ChatMessage[];
  /** Anggota grup, termasuk pengguna yang login. */
  members?: ChatProfileMember[];
  currentUserId?: string;
  /** Jika diisi, anggota selain diri sendiri bisa diklik. */
  onSelectMember?: (id: string) => void;
  /** Aksi di bawah tidak tampil jika tidak diisi. */
  isMuted?: boolean;
  onMute?: (isMuted: boolean) => void;
  isPinned?: boolean;
  onPin?: (isPinned: boolean) => void;
  isBlocked?: boolean;
  /** Dipanggil setelah pengguna mengonfirmasi. Membuka blokir tidak perlu konfirmasi. */
  onBlock?: (isBlocked: boolean) => void;
  /** Hapus chat, atau keluar jika `isGroup`. Dipanggil setelah pengguna mengonfirmasi. */
  onDelete?: () => void;
  /** Tombol kembali, mis. dari profil anggota ke info grup. */
  onBack?: () => void;
  onClose: () => void;
  /** Default: `"h-full"`. */
  className?: string;
}

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-digital-blue-500";
const ROW = `flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm ${FOCUS}`;
const HOVER = "cursor-pointer transition-colors duration-200 hover:bg-gray-50 dark:hover:bg-white/5";
const DANGER = `${ROW} ${HOVER} text-red-600 dark:text-red-400`;

const copy = async (label: string, value: string) => {
  try {
    await navigator.clipboard.writeText(value);
    toaster.create({ title: `${label} disalin`, type: "success" });
  } catch {
    toaster.create({ title: `${label} tidak bisa disalin`, type: "error" });
  }
};

const Section = ({ title, children }: { title?: string; children: ReactNode }) => (
  <section aria-label={title} className="border-t border-gray-200 px-3 py-4 dark:border-white/10">
    {title && <h4 className="mb-2 px-2 text-xs font-semibold text-gray-600 dark:text-gray-400">{title}</h4>}
    {children}
  </section>
);

const Action = ({ label, icon: Icon, href, onSelect }: ChatProfileAction) => {
  const className = `flex w-20 flex-col items-center gap-1.5 rounded-lg py-2 text-xs ${HOVER} ${FOCUS}`;
  const content = (
    <>
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-digital-blue-50 text-digital-blue-600 dark:bg-digital-blue-500/20 dark:text-digital-blue-300">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      {label}
    </>
  );
  return href ? (
    <a href={href} className={className}>
      {content}
    </a>
  ) : (
    <button type="button" onClick={onSelect} className={className}>
      {content}
    </button>
  );
};

interface SettingProps {
  label: string;
  icon: LucideIcon;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

const Setting = ({ label, icon: Icon, checked, onChange }: SettingProps) => (
  <Switch.Root
    checked={checked}
    onCheckedChange={(details) => onChange(details.checked)}
    colorPalette="primary"
    size="sm"
    className="flex w-full gap-3 px-2 py-2"
  >
    <Icon className="h-4 w-4 shrink-0 text-gray-500 dark:text-gray-400" aria-hidden="true" />
    <Switch.Label className="flex-1 font-normal">{label}</Switch.Label>
    <Switch.HiddenInput />
    <Switch.Control />
  </Switch.Root>
);

/**
 * Organism: profil kontak atau info grup di samping `AppChatRoom`. Taruh di `detail` milik `UIChatLayout`.
 * Fokus pindah ke panel saat dibuka dan kembali saat ditutup. Escape menutupnya.
 */
const AppChatProfile = ({
  name,
  avatar,
  presence,
  subtitle,
  isGroup = false,
  about,
  labels = [],
  actions = [],
  fields = [],
  messages,
  members = [],
  currentUserId,
  onSelectMember,
  isMuted = false,
  onMute,
  isPinned = false,
  onPin,
  isBlocked = false,
  onBlock,
  onDelete,
  onBack,
  onClose,
  className = "h-full",
}: AppChatProfileProps) => {
  const [confirming, setConfirming] = useState<"block" | "delete" | null>(null);
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    closeRef.current?.focus({ preventScroll: true });

    // Listener langsung di elemennya: Escape dari dialog dan penampil gambar, yang ada di portal, tidak ikut
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) onCloseRef.current();
    };
    panel?.addEventListener("keydown", handleKeyDown);

    return () => {
      panel?.removeEventListener("keydown", handleKeyDown);
      // Hanya jika fokus ikut hilang bersama panel, bukan saat pengguna sudah pindah ke tempat lain
      if (document.activeElement === document.body && opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  // Profil lain dimulai dari atas
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [name]);

  const title = isGroup ? "Info grup" : "Info kontak";
  const deleteText = isGroup ? "Keluar dari grup" : "Hapus chat";
  const DeleteIcon = isGroup ? LogOut : Trash2;

  return (
    <aside
      ref={panelRef}
      aria-label={`${title} ${name}`}
      className={`flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/10 dark:bg-dark-surface ${className}`}
    >
      <header className="flex min-h-[4.1rem] shrink-0 items-center gap-2 border-b border-gray-200 px-4 py-3 dark:border-white/10">
        {onBack && (
          <span className="-ml-2">
            <BaseIconButton ariaLabel="Kembali" size="sm" variant="ghost" icon={<ArrowLeft />} onClick={onBack} />
          </span>
        )}
        <h3 className="min-w-0 flex-1 truncate text-sm font-semibold">{title}</h3>
        <BaseIconButton
          ref={closeRef}
          ariaLabel="Tutup profil"
          size="sm"
          variant="ghost"
          icon={<X />}
          onClick={onClose}
        />
      </header>

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex flex-col items-center px-4 py-6 text-center">
          <BaseAvatar key={avatar ?? name} name={name} src={avatar} size="xl" status={presence} />
          <p className="mt-3 max-w-full break-words text-lg font-semibold">{name}</p>
          {subtitle && <div className="text-sm text-gray-600 dark:text-gray-400">{subtitle}</div>}
          {labels.length > 0 && (
            <ul aria-label="Label" className="m-0 mt-3 flex list-none flex-wrap justify-center gap-1.5 p-0">
              {labels.map((label) => (
                <li
                  key={label.name}
                  className="flex items-center gap-1.5 rounded-full border border-gray-200 px-2.5 py-0.5 text-xs dark:border-white/15"
                >
                  <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ backgroundColor: label.color }} />
                  {label.name}
                </li>
              ))}
            </ul>
          )}
          {actions.length > 0 && (
            <div className="mt-4 flex flex-wrap justify-center gap-1">
              {actions.map((action) => (
                <Action key={action.label} {...action} />
              ))}
            </div>
          )}
        </div>

        {(about || fields.length > 0) && (
          <Section title={isGroup ? "Deskripsi" : "Tentang"}>
            {about && <p className="whitespace-pre-line break-words px-2 pb-2 text-sm">{about}</p>}
            {fields.map(({ label, value, icon: Icon, href }) => (
              <div key={label} className="flex items-center gap-3 px-2 py-1.5 text-sm">
                {Icon && <Icon className="h-4 w-4 shrink-0 text-gray-500 dark:text-gray-400" aria-hidden="true" />}
                <div className="min-w-0 flex-1">
                  <span className="block text-xs text-gray-600 dark:text-gray-400">{label}</span>
                  {href ? (
                    <a href={href} className="block truncate hover:underline">
                      {value}
                    </a>
                  ) : (
                    <span className="block break-words">{value}</span>
                  )}
                </div>
                <BaseIconButton
                  ariaLabel={`Salin ${label}`}
                  size="xs"
                  variant="ghost"
                  icon={<Copy />}
                  onClick={() => void copy(label, value)}
                />
              </div>
            ))}
          </Section>
        )}

        {messages && (
          <Section title="Media, file, dan tautan">
            {/* key mengembalikan tab dan daftar ke awal saat profilnya berganti */}
            <SharedMedia key={name} messages={messages} />
          </Section>
        )}

        {isGroup && members.length > 0 && (
          <Section title={`${members.length} anggota`}>
            <ul className="m-0 list-none p-0">
              {members.map(({ id, name: memberName, avatar: memberAvatar, badge, presence: memberPresence }) => {
                const isMe = id === currentUserId;
                const content = (
                  <>
                    <BaseAvatar name={memberName} src={memberAvatar} size="sm" status={memberPresence} />
                    <span className="min-w-0 flex-1 truncate">{isMe ? "Anda" : memberName}</span>
                    {badge && <span className="shrink-0 text-xs text-gray-600 dark:text-gray-400">{badge}</span>}
                  </>
                );
                return (
                  <li key={id}>
                    {onSelectMember && !isMe ? (
                      <button type="button" onClick={() => onSelectMember(id)} className={`${ROW} ${HOVER}`}>
                        {content}
                      </button>
                    ) : (
                      <div className={ROW}>{content}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </Section>
        )}

        {(onMute || onPin) && (
          <Section title="Pengaturan">
            {onMute && <Setting label="Bisukan notifikasi" icon={Bell} checked={isMuted} onChange={onMute} />}
            {onPin && <Setting label="Sematkan di atas" icon={Pin} checked={isPinned} onChange={onPin} />}
          </Section>
        )}

        {(onBlock || onDelete) && (
          <Section>
            {onBlock && (
              <button
                type="button"
                onClick={() => (isBlocked ? onBlock(false) : setConfirming("block"))}
                className={isBlocked ? `${ROW} ${HOVER}` : DANGER}
              >
                <Ban className="h-4 w-4 shrink-0" aria-hidden="true" />
                {isBlocked ? "Buka blokir" : "Blokir"}
              </button>
            )}
            {onDelete && (
              <button type="button" onClick={() => setConfirming("delete")} className={DANGER}>
                <DeleteIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {deleteText}
              </button>
            )}
          </Section>
        )}
      </div>

      <AppDialog
        open={confirming === "block"}
        onOpenChange={(open) => {
          if (!open) setConfirming(null);
        }}
        variant="danger"
        title={`Blokir ${name}?`}
        description="Kontak ini tidak bisa lagi mengirim pesan kepada Anda. Blokir bisa dibuka kapan saja."
        confirmText="Blokir"
        cancelText="Batal"
        onConfirm={() => {
          setConfirming(null);
          onBlock?.(true);
        }}
      />
      <AppDialog
        open={confirming === "delete"}
        onOpenChange={(open) => {
          if (!open) setConfirming(null);
        }}
        variant="danger"
        title={isGroup ? `Keluar dari ${name}?` : `Hapus chat dengan ${name}?`}
        description={
          isGroup
            ? "Anda tidak akan menerima pesan dari grup ini lagi."
            : "Semua pesan di percakapan ini akan hilang dan tidak bisa dikembalikan."
        }
        confirmText={isGroup ? "Keluar" : "Hapus"}
        cancelText="Batal"
        onConfirm={() => {
          setConfirming(null);
          onDelete?.();
        }}
      />
    </aside>
  );
};

export default AppChatProfile;
