import type { ChatMessage, ChatUser } from "@/components/shared/organisms/AppChatRoom";

export const RANI: ChatUser = { id: "rani", name: "Rani Kusuma" };
export const TIKA: ChatUser = { id: "tika", name: "Tika Ramadhani", badge: "Admin" };
export const DIMAS: ChatUser = { id: "dimas", name: "Dimas Pratama" };

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const ago = (ms: number) => new Date(Date.now() - ms);

const SAMPLE_RATE = 8000;

/** Nada pendek sebagai WAV, supaya contoh pesan suara bisa diputar tanpa file tambahan. */
const createTone = (seconds: number) => {
  const length = SAMPLE_RATE * seconds;
  const view = new DataView(new ArrayBuffer(44 + length));
  const writeText = (offset: number, text: string) =>
    [...text].forEach((char, index) => view.setUint8(offset + index, char.charCodeAt(0)));

  writeText(0, "RIFF");
  view.setUint32(4, 36 + length, true);
  writeText(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  writeText(36, "data");
  view.setUint32(40, length, true);
  for (let index = 0; index < length; index++) {
    const time = index / SAMPLE_RATE;
    const pitch = [330, 392, 440][Math.floor(time * 2) % 3] ?? 330;
    view.setUint8(44 + index, 128 + Math.sin(2 * Math.PI * pitch * time) * 30 * Math.sin(Math.PI * ((time * 2) % 1)));
  }

  let binary = "";
  new Uint8Array(view.buffer).forEach((byte) => (binary += String.fromCharCode(byte)));
  return `data:audio/wav;base64,${btoa(binary)}`;
};

export const VOICE_SECONDS = 4;
export const VOICE_URL = createTone(VOICE_SECONDS);

export const PHOTOS = ["Panggung", "Pintu masuk", "Area makan", "Parkiran", "Ruang tunggu"].map((alt, index) => ({
  type: "image" as const,
  src: `https://picsum.photos/seed/lokasi-${index + 1}/800/600`,
  alt,
}));

export const LONG_TEXT = [
  "Ringkasan rapat hari ini:",
  "1. Acara dimajukan ke hari Sabtu.",
  "2. Vendor katering sudah dipilih.",
  "3. Undangan dikirim paling lambat Rabu.",
  "4. Dimas memeriksa kelistrikan panggung.",
  "5. Rani menyiapkan daftar tamu.",
  "6. Anggaran tambahan menunggu persetujuan.",
].join("\n");

export const createRoomMessages = (): ChatMessage[] => [
  { id: "m1", text: "Tika membuat grup ini", sentAt: ago(DAY + 90 * MINUTE) },
  { id: "m2", author: TIKA, text: "Halo semua! Semua info acara akan aku taruh di sini ya.", sentAt: ago(DAY + 80 * MINUTE), isPinned: true, reactions: [{ emoji: "👍", count: 2, isMine: true }] },
  { id: "m3", author: TIKA, text: LONG_TEXT, sentAt: ago(DAY + 79 * MINUTE) },
  { id: "m4", author: DIMAS, attachments: PHOTOS, text: "Ini lokasinya, aku ambil tadi pagi.", sentAt: ago(DAY + 40 * MINUTE) },
  { id: "m5", author: RANI, text: "Bagus! Panggungnya lebih luas dari yang aku kira.", replyToId: "m4", sentAt: ago(DAY + 35 * MINUTE), status: "read", readBy: [TIKA, DIMAS] },
  { id: "m6", author: DIMAS, text: "Salah kirim", isDeleted: true, sentAt: ago(120 * MINUTE) },
  { id: "m7", author: DIMAS, attachments: [{ type: "file", name: "denah-panggung.pdf", size: 1_240_000 }], sentAt: ago(118 * MINUTE) },
  { id: "m8", author: RANI, text: "Makasih, nanti aku cek.", sentAt: ago(110 * MINUTE), status: "read", isEdited: true },
  { id: "m9", author: TIKA, attachments: [{ type: "audio", src: VOICE_URL, duration: VOICE_SECONDS }], sentAt: ago(12 * MINUTE) },
  { id: "m10", author: TIKA, text: "@Rani Kusuma daftar tamunya taruh di https://example.com/tamu ya", sentAt: ago(11 * MINUTE) },
];

export const createOlderMessages = (): ChatMessage[] =>
  Array.from({ length: 6 }, (_, index) => ({
    id: `lama-${index}`,
    author: index % 2 ? RANI : TIKA,
    text: `Pesan lama nomor ${index + 1}`,
    sentAt: ago(2 * DAY + (60 - index * 8) * MINUTE),
    status: index % 2 ? ("read" as const) : undefined,
  }));
