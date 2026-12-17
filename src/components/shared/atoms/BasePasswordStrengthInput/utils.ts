export type PasswordRule = {
  /** Harus unik di dalam satu daftar aturan. */
  id: string;
  /** Teks yang tampil di daftar syarat. */
  label: string;
  test: (value: string) => boolean;
  /** Selama aturan ini belum terpenuhi, kekuatan tertahan di level 1. */
  isRequired?: boolean;
};

export type PasswordRuleOptions = {
  /** Jumlah karakter minimal. `0` menghapus aturan ini. Default: `8`. */
  minLength?: number;
  /** Wajib ada huruf besar. Default: `true`. */
  uppercase?: boolean;
  /** Wajib ada huruf kecil. Default: `true`. */
  lowercase?: boolean;
  /** Wajib ada angka. Default: `true`. */
  number?: boolean;
  /** Wajib ada simbol; spasi tidak dihitung. Default: `true`. */
  symbol?: boolean;
};

export type PasswordRuleResult = Pick<PasswordRule, "id" | "label"> & { isPassed: boolean };

export type PasswordStrength = {
  /** `0` jika kosong, lalu `1` (terlemah) sampai `maxLevel` (semua aturan terpenuhi). */
  level: number;
  /** `true` jika semua aturan terpenuhi. */
  isValid: boolean;
  rules: PasswordRuleResult[];
};

/** Aturan bawaan. Matikan atau ubah lewat `options`; gabungkan dengan aturan sendiri lewat spread. */
export const createPasswordRules = ({
  minLength = 8,
  uppercase = true,
  lowercase = true,
  number = true,
  symbol = true,
}: PasswordRuleOptions = {}): PasswordRule[] => {
  const rules: PasswordRule[] = [];

  if (minLength > 0) {
    rules.push({
      id: "minLength",
      label: `Minimal ${minLength} karakter`,
      test: (value) => value.length >= minLength,
      isRequired: true,
    });
  }
  if (uppercase) rules.push({ id: "uppercase", label: "Mengandung huruf besar", test: (value) => /\p{Lu}/u.test(value) });
  if (lowercase) rules.push({ id: "lowercase", label: "Mengandung huruf kecil", test: (value) => /\p{Ll}/u.test(value) });
  if (number) rules.push({ id: "number", label: "Mengandung angka", test: (value) => /\p{Nd}/u.test(value) });
  if (symbol) {
    rules.push({ id: "symbol", label: "Mengandung simbol", test: (value) => /[^\p{L}\p{N}\s]/u.test(value) });
  }

  return rules;
};

export const DEFAULT_PASSWORD_RULES = createPasswordRules();

/** Menilai password. Dipakai komponen, dan bisa dipakai di skema zod supaya aturannya sama. */
export const getPasswordStrength = (
  value: string,
  { rules = DEFAULT_PASSWORD_RULES, maxLevel = 4 }: { rules?: PasswordRule[]; maxLevel?: number } = {}
): PasswordStrength => {
  const results = rules.map((rule) => ({ ...rule, isPassed: rule.test(value) }));
  const passedCount = results.filter((rule) => rule.isPassed).length;
  const isBlocked = results.some((rule) => rule.isRequired && !rule.isPassed);

  let level = 0;
  if (value && rules.length > 0) {
    level = isBlocked ? 1 : Math.max(1, Math.floor((passedCount / rules.length) * maxLevel));
  }

  return {
    level,
    isValid: passedCount === rules.length,
    rules: results.map(({ id, label, isPassed }) => ({ id, label, isPassed })),
  };
};
