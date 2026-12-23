import { z } from "zod";

import {
  createPasswordRules,
  getPasswordStrength,
  type PasswordRule,
} from "@/components/shared/atoms/BasePasswordStrengthInput/utils";

export const profileFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(255, "Name is too long"),
  email: z.string().trim().min(1, "Email is required").email("Email format is not valid"),
});

export type ProfileFormValues = z.infer<typeof profileFormSchema>;

const RULE_LABELS: Record<string, string> = {
  minLength: "At least 8 characters",
  uppercase: "An uppercase letter",
  lowercase: "A lowercase letter",
  number: "A number",
  symbol: "A symbol",
};

/** Samakan dengan aturan di backend. */
export const PASSWORD_RULES: PasswordRule[] = createPasswordRules({ minLength: 8 }).map((rule) => ({
  ...rule,
  label: RULE_LABELS[rule.id] ?? rule.label,
}));

export const passwordFormSchema = z
  .object({
    current_password: z.string().min(1, "Current password is required"),
    password: z
      .string()
      .min(1, "New password is required")
      .refine(
        (value) => value === "" || getPasswordStrength(value, { rules: PASSWORD_RULES }).isValid,
        "Meet all the requirements below"
      ),
    password_confirmation: z.string().min(1, "Repeat the new password"),
  })
  .refine((values) => values.password === values.password_confirmation, {
    path: ["password_confirmation"],
    message: "The passwords do not match",
  })
  .refine((values) => !values.password || values.password !== values.current_password, {
    path: ["password"],
    message: "Choose a password different from the current one",
  });

export type PasswordFormValues = z.infer<typeof passwordFormSchema>;
