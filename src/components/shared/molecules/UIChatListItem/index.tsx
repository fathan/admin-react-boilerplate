import type { KeyboardEvent } from "react";
import { AtSign, BellOff, Check, MoreHorizontal, Pin, Users } from "lucide-react";

import BaseAvatar from "@/components/shared/atoms/BaseAvatar";
import BaseCountBadge from "@/components/shared/atoms/BaseCountBadge";
import BaseHighlightText from "@/components/shared/atoms/BaseHighlightText";
import BaseTooltip from "@/components/shared/atoms/BaseTooltip";
import UIDropdownMenu, { type UIDropdownMenuItem } from "@/components/shared/molecules/UIDropdownMenu";

import { ChatPreviewText } from "./ChatPreviewText";
import type { ChatConversation } from "./types";
import { formatListTime, getUnreadLabel, isUnread } from "./utils";

export type { ChatConversation, ChatLabel, ChatPreview } from "./types";

export interface UIChatListItemProps {
  conversation: ChatConversation;
  /** Dipanggil saat baris diklik. Dalam mode pilih, artinya centang atau batal. */
  onSelect: () => void;
  /** Percakapan ini sedang terbuka. */
  isActive?: boolean;
  /** Kata yang ditandai di nama dan pesan. */
  highlight?: string;
  /** Isi menu titik tiga. */
  menuItems?: UIDropdownMenuItem[];
  /** Mode pilih: baris menjadi kotak centang dan menunya disembunyikan. */
  isSelecting?: boolean;
  isSelected?: boolean;
  /** Hanya avatar. Namanya tampil di tooltip. */
  isCompact?: boolean;
  onKeyDown?: (event: KeyboardEvent<HTMLButtonElement>) => void;
}

const PRESENCE_LABEL = { online: "Online", away: "Tidak di tempat", offline: "Offline" };
const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-digital-blue-500";
const SURFACE = {
  active: "bg-digital-blue-50 dark:bg-digital-blue-500/20",
  idle: "hover:bg-gray-50 dark:hover:bg-white/5",
};
// Beri tempat untuk tombol menu hanya saat tombolnya terlihat
const MENU_SPACE =
  "group-focus-within/item:pr-8 group-hover/item:pr-8 group-has-[[data-state=open]]/item:pr-8 [@media(hover:none)]:pr-8";

/** Molecule: satu percakapan di daftar chat. Letakkan di dalam `<li>`. */
const UIChatListItem = ({
  conversation,
  onSelect,
  isActive = false,
  highlight,
  menuItems = [],
  isSelecting = false,
  isSelected = false,
  isCompact = false,
  onKeyDown,
}: UIChatListItemProps) => {
  const { name, avatar, presence, isGroup, lastMessage, unreadCount = 0, hasMention, isPinned, isMuted, labels = [] } =
    conversation;
  const unread = isUnread(conversation);
  const surface = isActive || isSelected ? SURFACE.active : SURFACE.idle;
  const badge = unread && (
    <BaseCountBadge count={unreadCount} label={getUnreadLabel(conversation)} tone={isMuted ? "muted" : "primary"} />
  );
  const avatarNode = (
    <span aria-hidden="true" className="flex shrink-0">
      <BaseAvatar name={name} src={avatar} status={presence} />
    </span>
  );

  if (isCompact) {
    return (
      <BaseTooltip content={name} placement="right">
        <button
          type="button"
          data-chat-row
          aria-current={isActive || undefined}
          onClick={onSelect}
          onKeyDown={onKeyDown}
          className={`relative flex w-full cursor-pointer justify-center rounded-lg py-2.5 ${surface} ${FOCUS}`}
        >
          {avatarNode}
          <span className="sr-only">{name}</span>
          {badge && <span className="absolute right-1.5 top-1.5 flex">{badge}</span>}
        </button>
      </BaseTooltip>
    );
  }

  const hasMenu = !isSelecting && menuItems.some((item) => !item.hidden);
  const time = lastMessage && formatListTime(lastMessage.sentAt);

  return (
    <div className="group/item relative">
      <button
        type="button"
        data-chat-row
        onClick={onSelect}
        onKeyDown={onKeyDown}
        {...(isSelecting
          ? { role: "checkbox", "aria-checked": isSelected }
          : { "aria-current": isActive || undefined })}
        className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${surface} ${FOCUS}`}
      >
        {isSelecting && (
          <span
            aria-hidden="true"
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
              isSelected ? "border-digital-blue-600 bg-digital-blue-600 text-white" : "border-gray-400 dark:border-white/40"
            }`}
          >
            {isSelected && <Check className="h-3.5 w-3.5" />}
          </span>
        )}
        {avatarNode}

        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-center gap-1.5">
            {isGroup && (
              <>
                <Users className="h-3.5 w-3.5 shrink-0 text-gray-500 dark:text-gray-400" aria-hidden="true" />
                <span className="sr-only">Grup</span>
              </>
            )}
            <span className={`truncate text-sm ${unread ? "font-semibold" : "font-medium"}`}>
              <BaseHighlightText text={name} highlight={highlight} />
            </span>
            {presence && <span className="sr-only">{PRESENCE_LABEL[presence]}</span>}
            {isMuted && (
              <>
                <BellOff className="h-3.5 w-3.5 shrink-0 text-gray-500 dark:text-gray-400" aria-hidden="true" />
                <span className="sr-only">Dibisukan</span>
              </>
            )}
            {time && (
              <time
                dateTime={new Date(lastMessage.sentAt).toISOString()}
                className={`ml-auto shrink-0 pl-1 text-xs tabular-nums ${
                  unread && !isMuted
                    ? "font-medium text-digital-blue-600 dark:text-digital-blue-300"
                    : "text-gray-600 dark:text-gray-400"
                }`}
              >
                {time}
              </time>
            )}
          </span>

          <span className={`flex min-h-5 items-center gap-1.5 text-xs ${hasMenu ? MENU_SPACE : ""}`}>
            <span
              className={`min-w-0 flex-1 ${
                unread ? "font-medium text-gray-800 dark:text-gray-200" : "text-gray-600 dark:text-gray-400"
              }`}
            >
              <ChatPreviewText conversation={conversation} isActive={isActive} highlight={highlight} />
            </span>
            {hasMention && unread && (
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-digital-blue-600 text-white">
                <AtSign className="h-3 w-3" aria-hidden="true" />
                <span className="sr-only">Kamu disebut</span>
              </span>
            )}
            {badge}
            {isPinned && (
              <>
                <Pin className="h-3.5 w-3.5 shrink-0 text-gray-500 dark:text-gray-400" aria-hidden="true" />
                <span className="sr-only">Disematkan</span>
              </>
            )}
          </span>

          {labels.length > 0 && (
            <span className="flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-gray-600 dark:text-gray-400">
              {labels.map((label) => (
                <span key={label.name} className="inline-flex items-center gap-1">
                  <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ backgroundColor: label.color }} />
                  {label.name}
                </span>
              ))}
            </span>
          )}
        </span>
      </button>

      {hasMenu && (
        <div className="absolute right-2 top-8 opacity-0 transition-opacity focus-within:opacity-100 group-hover/item:opacity-100 [&:has([data-state=open])]:opacity-100 [@media(hover:none)]:opacity-100">
          <UIDropdownMenu
            width="56"
            items={menuItems}
            trigger={
              <button
                type="button"
                aria-label={`Aksi untuk ${name}`}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-gray-600 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-white/10"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
            }
          />
        </div>
      )}
    </div>
  );
};

export default UIChatListItem;
