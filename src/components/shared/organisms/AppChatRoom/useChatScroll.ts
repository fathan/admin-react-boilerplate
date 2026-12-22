import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import type { ChatMessage } from "./types";

const BOTTOM_TOLERANCE = 48;
const HIGHLIGHT_MS = 1800;

/**
 * Posisi gulir percakapan: tetap di bawah saat ada pesan baru, tidak bergeser saat pesan lama
 * dimuat, dan menghitung pesan baru selama pengguna membaca pesan di atas.
 */
export const useChatScroll = (messages: ChatMessage[], currentUserId: string, firstUnreadId?: string) => {
  const listRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const isAtBottomRef = useRef(!firstUnreadId);
  const lastScrollTopRef = useRef(0);
  const previousRef = useRef<{ firstId?: string; lastId?: string; height: number } | null>(null);
  const [isAtBottom, setIsAtBottom] = useState(!firstUnreadId);
  const [newCount, setNewCount] = useState(0);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  const scrollToBottom = useCallback(() => {
    const list = listRef.current;
    if (list) {
      list.scrollTop = list.scrollHeight;
      lastScrollTopRef.current = list.scrollTop;
    }
    isAtBottomRef.current = true;
    setIsAtBottom(true);
    setNewCount(0);
  }, []);

  const handleScroll = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    // Isi yang bertambah tinggi juga menjauhkan dasar. Hanya gulir ke atas yang berarti pengguna pergi.
    const hasMovedUp = list.scrollTop < lastScrollTopRef.current;
    const isNearBottom = list.scrollHeight - list.scrollTop - list.clientHeight < BOTTOM_TOLERANCE;
    const atBottom = isNearBottom || (isAtBottomRef.current && !hasMovedUp);
    lastScrollTopRef.current = list.scrollTop;
    isAtBottomRef.current = atBottom;
    setIsAtBottom(atBottom);
    if (atBottom) setNewCount(0);
  }, []);

  /** Gulir di dalam daftar saja, supaya halamannya tidak ikut bergeser. */
  const scrollToMessage = useCallback((id: string, isHighlighted = true) => {
    const list = listRef.current;
    const target = list?.querySelector<HTMLElement>(`[data-message-id="${CSS.escape(id)}"]`);
    if (!list || !target) return;
    const offset = target.getBoundingClientRect().top - list.getBoundingClientRect().top;
    list.scrollTop += offset - Math.max((list.clientHeight - target.clientHeight) / 2, 0);
    handleScroll();
    if (isHighlighted) setHighlightedId(id);
  }, [handleScroll]);

  useEffect(() => {
    if (!highlightedId) return;
    const timer = setTimeout(() => setHighlightedId(null), HIGHLIGHT_MS);
    return () => clearTimeout(timer);
  }, [highlightedId]);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const previous = previousRef.current;
    const last = messages[messages.length - 1];
    previousRef.current = { firstId: messages[0]?.id, lastId: last?.id, height: list.scrollHeight };

    // Pertama kali ada pesan
    if (!previous?.lastId) {
      if (firstUnreadId) scrollToMessage(firstUnreadId, false);
      else scrollToBottom();
      return;
    }

    if (last && last.id !== previous.lastId) {
      const previousIndex = messages.findIndex((message) => message.id === previous.lastId);
      const added = messages.slice(previousIndex + 1);
      if (isAtBottomRef.current || last.author?.id === currentUserId) scrollToBottom();
      else setNewCount((count) => count + added.filter((message) => message.author).length);
    } else if (messages[0]?.id !== previous.firstId) {
      list.scrollTop += list.scrollHeight - previous.height;
    }
  }, [messages, currentUserId, firstUnreadId, scrollToBottom, scrollToMessage]);

  // Tetap di bawah setelah setiap render, mis. saat tanda mengetik atau reaksi muncul
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || !isAtBottomRef.current) return;
    list.scrollTop = list.scrollHeight;
    lastScrollTopRef.current = list.scrollTop;
  });

  // Tinggi berubah tanpa render, mis. gambar selesai dimuat
  useEffect(() => {
    const content = contentRef.current;
    const container = listRef.current;
    if (!content || !container || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      const list = listRef.current;
      if (!list) return;
      if (isAtBottomRef.current) list.scrollTop = list.scrollHeight;
      if (previousRef.current) previousRef.current.height = list.scrollHeight;
    });
    observer.observe(content);
    // Daftarnya menyusut saat kolom tulis bertambah tinggi
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  return { listRef, contentRef, handleScroll, isAtBottom, newCount, highlightedId, scrollToBottom, scrollToMessage };
};
