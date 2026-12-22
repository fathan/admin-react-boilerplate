import { useEffect, useRef, useState } from "react";

import type { ChatAttachment } from "@/components/shared/molecules/UIChatAttachment";
import AppChatRoom, { type ChatDraft, type ChatMessage, type ChatUser } from "@/components/shared/organisms/AppChatRoom";

import { createOlderMessages, createRoomMessages, DIMAS, RANI, TIKA } from "./demoData";

const REPLIES = ["Siap, aku cek dulu.", "Oke, makasih infonya!", "Bisa. Besok pagi aku kabari lagi."];

const toAttachment = (file: File, url: string): ChatAttachment =>
  file.type.startsWith("image/")
    ? { type: "image", src: url, alt: file.name }
    : { type: "file", name: file.name, size: file.size, url };

const toggleReaction = (message: ChatMessage, emoji: string): ChatMessage => {
  const reactions = message.reactions ?? [];
  const current = reactions.find((reaction) => reaction.emoji === emoji);
  if (!current) return { ...message, reactions: [...reactions, { emoji, count: 1, isMine: true }] };

  const count = current.count + (current.isMine ? -1 : 1);
  return {
    ...message,
    reactions: reactions
      .map((reaction) => (reaction === current ? { ...reaction, count, isMine: !current.isMine } : reaction))
      .filter((reaction) => reaction.count > 0),
  };
};

/** Server disimulasikan: pesan terkirim, dibaca, lalu Tika membalas. */
export const ChatRoomDemo = () => {
  const [messages, setMessages] = useState(createRoomMessages);
  const [typingUsers, setTypingUsers] = useState<ChatUser[]>([]);
  const [olderState, setOlderState] = useState<"available" | "loading" | "done">("available");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const urls = useRef<string[]>([]);

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      urls.current.forEach((url) => URL.revokeObjectURL(url));
    },
    []
  );

  const later = (callback: () => void, delay: number) => timers.current.push(setTimeout(callback, delay));
  const update = (id: string, change: (message: ChatMessage) => ChatMessage) =>
    setMessages((current) => current.map((message) => (message.id === id ? change(message) : message)));

  const deliver = (id: string) => {
    update(id, (message) => ({ ...message, status: "sending" }));
    later(() => update(id, (message) => ({ ...message, status: "sent" })), 500);
    later(() => {
      update(id, (message) => ({ ...message, status: "read", readBy: [TIKA] }));
      setTypingUsers([TIKA]);
    }, 1200);
    later(() => {
      setTypingUsers([]);
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          author: TIKA,
          text: REPLIES[current.length % REPLIES.length] ?? "Oke.",
          sentAt: new Date(),
        },
      ]);
    }, 2800);
  };

  const handleSend = ({ text, files, replyToId }: ChatDraft) => {
    const id = crypto.randomUUID();
    const attachments = files.map((file) => {
      const url = URL.createObjectURL(file);
      urls.current.push(url);
      return toAttachment(file, url);
    });
    setMessages((current) => [...current, { id, author: RANI, text, attachments, replyToId, sentAt: new Date() }]);

    if (text.toLowerCase() === "gagal") update(id, (message) => ({ ...message, status: "failed" }));
    else deliver(id);
  };

  const loadOlder = () => {
    setOlderState("loading");
    later(() => {
      setMessages((current) => [...createOlderMessages(), ...current]);
      setOlderState("done");
    }, 800);
  };

  return (
    <AppChatRoom
      className="h-[38rem] max-w-3xl"
      title="Panitia Acara"
      subtitle={typingUsers.length ? "Tika sedang mengetik" : "Tika, Dimas, dan kamu"}
      messages={messages}
      currentUser={RANI}
      members={[RANI, TIKA, DIMAS]}
      typingUsers={typingUsers}
      firstUnreadId="m9"
      maxLines={4}
      onLoadOlder={olderState === "done" ? undefined : loadOlder}
      isLoadingOlder={olderState === "loading"}
      inputProps={{ hasAttachments: true, accept: "image/*,.pdf,.docx,.xlsx" }}
      onSend={handleSend}
      onRetry={deliver}
      onEdit={(id, text) => update(id, (message) => ({ ...message, text, isEdited: true }))}
      onDelete={(id) => update(id, (message) => ({ ...message, isDeleted: true }))}
      onReact={(id, emoji) => update(id, (message) => toggleReaction(message, emoji))}
      onPin={(id, isPinned) => update(id, (message) => ({ ...message, isPinned }))}
      onStar={(id, isStarred) => update(id, (message) => ({ ...message, isStarred }))}
    />
  );
};
