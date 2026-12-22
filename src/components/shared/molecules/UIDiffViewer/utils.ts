export type DiffRecord = Record<string, unknown>;

export type FieldChangeType = "added" | "removed" | "changed" | "unchanged";

export interface FieldDiff {
  /** Path bertitik untuk objek bertingkat, mis. `address.city`. */
  key: string;
  type: FieldChangeType;
  before: unknown;
  after: unknown;
}

export interface TextPart {
  text: string;
  type: "same" | "added" | "removed";
}

/** Di atas batas ini (jumlah kata lama x baru), teks ditandai berubah seluruhnya supaya halaman tidak macet. */
const MAX_DIFF_CELLS = 1_000_000;

const isPlainObject = (value: unknown): value is DiffRecord =>
  Object.prototype.toString.call(value) === "[object Object]";

export const isEmptyValue = (value: unknown) =>
  value === null || value === undefined || value === "" || (Array.isArray(value) && value.length === 0);

/** Teks sebuah nilai seperti yang dibaca pengguna. */
export const formatDiffValue = (value: unknown): string => {
  if (isEmptyValue(value)) return "";
  if (typeof value === "boolean") return value ? "Ya" : "Tidak";
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? "" : value.toISOString();
  if (Array.isArray(value)) {
    return value.some((item) => typeof item === "object" && item !== null)
      ? JSON.stringify(value, null, 2)
      : value.map(formatDiffValue).join(", ");
  }
  if (typeof value === "object") return JSON.stringify(value, null, 2);
  return String(value);
};

const flatten = (record: DiffRecord, prefix = "", result = new Map<string, unknown>()) => {
  Object.entries(record).forEach(([key, value]) => {
    const path = prefix + key;
    if (isPlainObject(value) && Object.keys(value).length > 0) {
      flatten(value, `${path}.`, result);
    } else {
      result.set(path, value);
    }
  });
  return result;
};

const getChangeType = (before: unknown, after: unknown): FieldChangeType => {
  const oldText = formatDiffValue(before);
  const newText = formatDiffValue(after);
  if (oldText === newText) return "unchanged";
  if (!oldText) return "added";
  return newText ? "changed" : "removed";
};

/** Bandingkan dua objek per field. `null` berarti data belum ada (dibuat) atau sudah tidak ada (dihapus). */
export const diffRecords = (
  before: DiffRecord | null | undefined,
  after: DiffRecord | null | undefined
): FieldDiff[] => {
  const oldValues = flatten(before ?? {});
  const newValues = flatten(after ?? {});

  return [...new Set([...oldValues.keys(), ...newValues.keys()])].map((key) => {
    const oldValue = oldValues.get(key);
    const newValue = newValues.get(key);
    return { key, type: getChangeType(oldValue, newValue), before: oldValue, after: newValue };
  });
};

/** Koma dipisah dari katanya, supaya menambah item di akhir daftar tidak ikut menandai item sebelumnya. */
const splitWords = (text: string) => text.split(/(\s+|[,;](?=\s))/).filter(Boolean);

/** Bandingkan dua teks per kata dengan longest common subsequence. */
export const diffWords = (before: string, after: string): TextPart[] => {
  const a = splitWords(before);
  const b = splitWords(after);
  const parts: TextPart[] = [];

  const push = (text: string, type: TextPart["type"]) => {
    const last = parts[parts.length - 1];
    if (last?.type === type) last.text += text;
    else if (text) parts.push({ text, type });
  };

  if (a.length * b.length > MAX_DIFF_CELLS) {
    push(before, "removed");
    push(after, "added");
    return parts;
  }

  // lengths[i * width + j] = panjang bagian sama terpanjang dari a[i..] dan b[j..]
  const width = b.length + 1;
  const lengths = new Uint32Array((a.length + 1) * width);
  const at = (i: number, j: number) => lengths[i * width + j] ?? 0;

  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      lengths[i * width + j] = a[i] === b[j] ? at(i + 1, j + 1) + 1 : Math.max(at(i + 1, j), at(i, j + 1));
    }
  }

  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      push(a[i] ?? "", "same");
      i++;
      j++;
    } else if (j >= b.length || (i < a.length && at(i + 1, j) >= at(i, j + 1))) {
      push(a[i] ?? "", "removed");
      i++;
    } else {
      push(b[j] ?? "", "added");
      j++;
    }
  }

  return parts;
};
