import { http } from "msw";

import type { AuthUser, ChangePasswordPayload, UpdateProfilePayload } from "@/types/auth.types";
import { MOCK_ACCOUNTS, MOCK_PASSWORD } from "./accounts";
import { getMockPermissions } from "./roleStore";
import { API_URL, failure, success, TOKEN_PREFIX, withSession } from "./helpers";

/** Perubahan profil dan password. Hanya bertahan sampai halaman di-refresh. */
let changes: Record<number, Partial<AuthUser>> = {};
let passwords: Record<number, string> = {};

export const resetMockProfiles = () => {
  changes = {};
  passwords = {};
};

export const getAccount = (id: number): AuthUser => {
  const account = MOCK_ACCOUNTS.find((user) => user.id === id)!;
  return { ...account, ...changes[id], permissions: getMockPermissions(account.role) };
};
export const getPassword = (id: number) => passwords[id] ?? MOCK_PASSWORD;

/** `withSession` sudah memastikan token-nya milik salah satu akun. */
const getSignedInId = (request: Request) =>
  MOCK_ACCOUNTS.find(({ role }) => request.headers.get("Authorization") === `Bearer ${TOKEN_PREFIX}${role}`)!.id;

const save = (id: number, change: Partial<AuthUser>, message: string) => {
  changes[id] = { ...changes[id], ...change };
  return success(getAccount(id), message);
};

const toDataUrl = async (file: File) => {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return `data:${file.type};base64,${btoa(binary)}`;
};

const URL = `${API_URL}/cms/profile`;

export const profileHandlers = [
  http.get(URL, withSession(({ request }) => success(getAccount(getSignedInId(request))))),

  http.put(
    URL,
    withSession(async ({ request }) => {
      const id = getSignedInId(request);
      const { name, email } = (await request.json()) as UpdateProfilePayload;
      const isTaken = MOCK_ACCOUNTS.some((user) => user.id !== id && getAccount(user.id).email === email);
      if (isTaken) {
        const message = "The email has already been taken.";
        return failure(422, message, { email: [message] });
      }
      return save(id, { name, email }, "Profile updated");
    })
  ),

  http.post(
    `${URL}/avatar`,
    withSession(async ({ request }) => {
      const avatar = (await request.formData()).get("avatar");
      if (!(avatar instanceof Blob)) {
        const message = "The avatar field is required.";
        return failure(422, message, { avatar: [message] });
      }
      return save(getSignedInId(request), { avatar_url: await toDataUrl(avatar as File) }, "Photo updated");
    })
  ),

  http.delete(
    `${URL}/avatar`,
    withSession(({ request }) => save(getSignedInId(request), { avatar_url: null }, "Photo removed"))
  ),

  http.put(
    `${URL}/password`,
    withSession(async ({ request }) => {
      const id = getSignedInId(request);
      const payload = (await request.json()) as ChangePasswordPayload;
      if (payload.current_password !== getPassword(id)) {
        const message = "The current password is incorrect.";
        return failure(422, message, { current_password: [message] });
      }
      passwords[id] = payload.password;
      return success(null, "Password changed");
    })
  ),
];
