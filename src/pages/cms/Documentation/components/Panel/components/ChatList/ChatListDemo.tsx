import { useEffect, useMemo, useRef, useState } from "react";
import { Briefcase, Mail, MapPin, MessageCircle, Phone } from "lucide-react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseEmptyData from "@/components/shared/atoms/BaseEmptyData";
import UIChatLayout from "@/components/shared/molecules/UIChatLayout";
import AppChatList, { type ChatConversation, type ChatMessageResult } from "@/components/shared/organisms/AppChatList";
import { toChatPreview } from "@/components/shared/organisms/AppChatList/utils";
import AppChatProfile, { type ChatProfileAction, type ChatProfileField } from "@/components/shared/organisms/AppChatProfile";
import AppChatRoom, { type ChatDraft } from "@/components/shared/organisms/AppChatRoom";

import { RANI } from "../ChatBubble/demoData";
import { CONTACTS, createChats, createMoreChats, type DemoChat } from "./demoData";

const PRESENCE = { online: "Online", away: "Tidak di tempat", offline: "Offline" };

const getFields = (id: string): ChatProfileField[] => {
  const { role, phone, email, location } = CONTACTS[id] ?? {};
  return [
    ...(role ? [{ label: "Pekerjaan", value: role, icon: Briefcase }] : []),
    ...(phone ? [{ label: "Telepon", value: phone, icon: Phone, href: `tel:${phone.replace(/[^+\d]/g, "")}` }] : []),
    ...(email ? [{ label: "Email", value: email, icon: Mail, href: `mailto:${email}` }] : []),
    ...(location ? [{ label: "Lokasi", value: location, icon: MapPin }] : []),
  ];
};

/** Telepon dan email juga tampil sebagai tombol di bawah nama. */
const getContactActions = (fields: ChatProfileField[]): ChatProfileAction[] =>
  fields.flatMap(({ label, icon, href }) => (icon && href ? [{ label, icon, href }] : []));

const toConversation = ({ info, messages }: DemoChat, typingId: string | null): ChatConversation => {
  const last = messages[messages.length - 1];
  return {
    ...info,
    lastMessage: last && toChatPreview(last, RANI.id),
    typingNames: typingId === info.id ? [last?.author?.name.split(" ")[0] ?? "Seseorang"] : undefined,
  };
};

/** Pengganti endpoint pencarian pesan. */
const searchMessages = (chats: DemoChat[], query: string): ChatMessageResult[] =>
  chats.flatMap(({ info, messages }) =>
    messages
      .filter(({ text, isDeleted }) => !isDeleted && text?.toLowerCase().includes(query.toLowerCase()))
      .map((message) => ({
        id: message.id,
        conversationId: info.id,
        conversationName: info.name,
        authorName: message.author?.name.split(" ")[0],
        text: message.text ?? "",
        sentAt: message.sentAt,
      }))
  );

/** Server disimulasikan: lawan bicara membalas, dan daftar ikut berubah. */
export const ChatListDemo = () => {
  const [chats, setChats] = useState(createChats);
  const [activeId, setActiveId] = useState<string | null>("sari");
  // Di tempat sempit, mulai dari daftarnya
  const [isRoomOpen, setIsRoomOpen] = useState(false);
  const [typingId, setTypingId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [focusMessageId, setFocusMessageId] = useState<string>();
  const [isCompact, setIsCompact] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  // Anggota grup yang profilnya sedang dilihat
  const [memberId, setMemberId] = useState<string | null>(null);
  const [blockedIds, setBlockedIds] = useState<string[]>([]);
  const [moreState, setMoreState] = useState<"available" | "loading" | "done">("available");
  const activeIdRef = useRef(activeId);
  activeIdRef.current = activeId;
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (callback: () => void, delay: number) => timers.current.push(setTimeout(callback, delay));

  const conversations = useMemo(() => chats.map((chat) => toConversation(chat, typingId)), [chats, typingId]);
  const messageResults = useMemo(() => (query ? searchMessages(chats, query) : []), [chats, query]);
  const active = chats.find(({ info }) => info.id === activeId);

  const updateInfo = (ids: string[], change: Partial<DemoChat["info"]>) =>
    setChats((current) =>
      current.map((chat) => (ids.includes(chat.info.id) ? { ...chat, info: { ...chat.info, ...change } } : chat))
    );
  const updateMessages = (id: string, change: (messages: DemoChat["messages"]) => DemoChat["messages"]) =>
    setChats((current) => current.map((chat) => (chat.info.id === id ? { ...chat, messages: change(chat.messages) } : chat)));

  const receive = (id: string, text: string) => {
    setTypingId(id);
    later(() => {
      setTypingId(null);
      setChats((current) =>
        current.map((chat) => {
          if (chat.info.id !== id) return chat;
          const isOpen = activeIdRef.current === id;
          return {
            ...chat,
            info: { ...chat.info, unreadCount: isOpen ? 0 : (chat.info.unreadCount ?? 0) + 1 },
            messages: [...chat.messages, { id: crypto.randomUUID(), author: chat.members[0], text, sentAt: new Date() }],
          };
        })
      );
    }, 1600);
  };

  const handleSelect = (id: string, messageId?: string) => {
    setFocusMessageId(messageId);
    setActiveId(id);
    setMemberId(null);
    setIsRoomOpen(true);
    updateInfo([id], { unreadCount: 0, isMarkedUnread: false, hasMention: false, draft: undefined });
  };

  const handleSend = (id: string, { text, replyToId }: ChatDraft) => {
    const messageId = crypto.randomUUID();
    const setStatus = (status: "sent" | "read") =>
      updateMessages(id, (messages) => messages.map((item) => (item.id === messageId ? { ...item, status } : item)));
    updateMessages(id, (messages) => [
      ...messages,
      { id: messageId, author: RANI, text, replyToId, sentAt: new Date(), status: "sending" },
    ]);
    later(() => setStatus("sent"), 500);
    later(() => {
      setStatus("read");
      receive(id, "Oke, aku cek dulu ya.");
    }, 1200);
  };

  const removeChats = (ids: string[]) => {
    setChats((current) => current.filter(({ info }) => !ids.includes(info.id)));
    if (activeId && ids.includes(activeId)) {
      setActiveId(null);
      setIsProfileOpen(false);
      setIsRoomOpen(false);
    }
  };

  const getPresence = (id: string) => chats.find(({ info }) => info.id === id)?.info.presence;

  const renderProfile = ({ info, members, messages }: DemoChat) => {
    const close = () => setIsProfileOpen(false);
    const member = members.find(({ id }) => id === memberId);

    if (member) {
      const fields = getFields(member.id);
      const hasChat = chats.some((chat) => chat.info.id === member.id);
      return (
        <AppChatProfile
          name={member.name}
          avatar={member.avatar}
          presence={getPresence(member.id)}
          subtitle={member.badge}
          about={CONTACTS[member.id]?.about}
          fields={fields}
          actions={[
            ...(hasChat ? [{ label: "Pesan", icon: MessageCircle, onSelect: () => handleSelect(member.id) }] : []),
            ...getContactActions(fields),
          ]}
          onBack={() => setMemberId(null)}
          onClose={close}
        />
      );
    }

    const fields = getFields(info.id);
    return (
      <AppChatProfile
        name={info.name}
        avatar={info.avatar}
        presence={info.presence}
        subtitle={info.isGroup ? `${members.length + 1} anggota` : PRESENCE[info.presence ?? "offline"]}
        isGroup={info.isGroup}
        about={CONTACTS[info.id]?.about}
        labels={info.labels}
        fields={fields}
        actions={getContactActions(fields)}
        messages={messages}
        members={[RANI, ...members].map((user) => ({ ...user, presence: getPresence(user.id) }))}
        currentUserId={RANI.id}
        onSelectMember={setMemberId}
        isMuted={info.isMuted}
        onMute={(isMuted) => updateInfo([info.id], { isMuted })}
        isPinned={info.isPinned}
        onPin={(isPinned) => updateInfo([info.id], { isPinned })}
        isBlocked={blockedIds.includes(info.id)}
        onBlock={
          info.isGroup
            ? undefined
            : (isBlocked) =>
                setBlockedIds((ids) => (isBlocked ? [...ids, info.id] : ids.filter((id) => id !== info.id)))
        }
        onDelete={() => removeChats([info.id])}
        onClose={close}
      />
    );
  };

  const loadMore = () => {
    setMoreState("loading");
    later(() => {
      setChats((current) => [...current, ...createMoreChats()]);
      setMoreState("done");
    }, 900);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <BaseButton size="sm" variant="outline" onClick={() => receive("agus", "Kuncinya sudah ketemu, makasih!")}>
          Simulasikan pesan masuk
        </BaseButton>
        <BaseButton size="sm" variant="outline" aria-pressed={isCompact} onClick={() => setIsCompact(!isCompact)}>
          {isCompact ? "Lebarkan daftar" : "Ringkaskan daftar"}
        </BaseButton>
      </div>

      <UIChatLayout
        className="h-[42rem]"
        isRoomOpen={isRoomOpen && !!active}
        isListCompact={isCompact}
        detail={isProfileOpen && active ? renderProfile(active) : undefined}
        list={
          <AppChatList
            conversations={conversations}
            activeId={activeId ?? undefined}
            isCompact={isCompact}
            onSelect={handleSelect}
            onSearch={setQuery}
            messageResults={messageResults}
            onLoadMore={moreState === "done" ? undefined : loadMore}
            isLoadingMore={moreState === "loading"}
            onMarkRead={(ids, isRead) =>
              updateInfo(ids, isRead ? { unreadCount: 0, isMarkedUnread: false, hasMention: false } : { isMarkedUnread: true })
            }
            onPin={(ids, isPinned) => updateInfo(ids, { isPinned })}
            onMute={(ids, isMuted) => updateInfo(ids, { isMuted })}
            onArchive={(ids, isArchived) => updateInfo(ids, { isArchived, ...(isArchived ? { isPinned: false } : {}) })}
            onDelete={removeChats}
          />
        }
      >
        {active ? (
          <AppChatRoom
            key={active.info.id}
            className="h-full"
            title={active.info.name}
            subtitle={
              blockedIds.includes(active.info.id)
                ? "Diblokir"
                : active.info.isGroup
                  ? `${active.members.length + 1} anggota`
                  : PRESENCE[active.info.presence ?? "offline"]
            }
            messages={active.messages}
            currentUser={RANI}
            members={[RANI, ...active.members]}
            typingUsers={typingId === active.info.id ? active.members.slice(0, 1) : []}
            focusMessageId={focusMessageId}
            onBack={() => {
              setIsRoomOpen(false);
              setIsProfileOpen(false);
            }}
            isProfileOpen={isProfileOpen}
            onProfileClick={() => {
              setMemberId(null);
              setIsProfileOpen(!isProfileOpen);
            }}
            onSend={blockedIds.includes(active.info.id) ? undefined : (draft) => handleSend(active.info.id, draft)}
          />
        ) : (
          <div className="flex h-full items-center justify-center rounded-xl border border-gray-200 dark:border-white/10">
            <BaseEmptyData icon={MessageCircle} title="Pilih percakapan" description="Pesannya akan tampil di sini." />
          </div>
        )}
      </UIChatLayout>
    </div>
  );
};
