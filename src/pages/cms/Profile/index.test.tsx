import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { Toaster, toaster } from "@/components/ui/toaster";
import { queryClient } from "@/lib/queryClient";
import { startMockApi } from "@/mocks";
import { MOCK_ACCOUNTS, MOCK_PASSWORD } from "@/mocks/accounts";
import { resetMockProfiles } from "@/mocks/profile";
import { profileRoutes } from "@/routes/private/profile.routes";
import { authService } from "@/services/auth.service";
import { profileService } from "@/services/profile.service";
import { useAuthStore } from "@/stores/authStore";
import { renderWithProviders, waitForRouter } from "@/test/test-utils";

import "@/pages/cms/Profile";

// Memotong gambar butuh canvas, yang tidak ada di jsdom
vi.mock("@/components/shared/molecules/UIImageCropper", () => ({
  default: ({ onCrop }: { onCrop: (image: Blob) => void }) => (
    <button type="button" onClick={() => onCrop(new Blob(["foto"], { type: "image/jpeg" }))}>
      Save photo
    </button>
  ),
}));

const NEW_PASSWORD = "Rahasia#2027";
const admin = MOCK_ACCOUNTS[1]!;
const user = () => useAuthStore.getState().user!;

const open = async () => {
  const router = createMemoryRouter([{ path: "/", children: [profileRoutes] }], { initialEntries: ["/profile"] });
  await waitForRouter(router);
  renderWithProviders(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster />
    </QueryClientProvider>
  );
};

const fillPassword = async (current: string, next: string, repeat = next) => {
  await userEvent.type(screen.getByLabelText("Current password*"), current);
  await userEvent.type(screen.getByLabelText("New password*"), next);
  await userEvent.type(screen.getByLabelText("Repeat new password*"), repeat);
  await userEvent.click(screen.getByRole("button", { name: "Change password" }));
};

beforeAll(() => {
  vi.spyOn(console, "info").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  startMockApi();
});

beforeEach(() => {
  resetMockProfiles();
  toaster.remove();
  useAuthStore.getState().setAuth("mock-token-admin", admin);
});

describe("personal information", () => {
  it("saves the name for the signed-in user", async () => {
    await open();
    const save = screen.getByRole("button", { name: "Save profile" });
    expect(save).toBeDisabled();

    await userEvent.clear(screen.getByLabelText("Name*"));
    await userEvent.type(screen.getByLabelText("Name*"), "Rina Admin");
    await userEvent.click(save);

    expect(await screen.findByText("Profile updated")).toBeInTheDocument();
    expect(user()).toMatchObject({ name: "Rina Admin", email: admin.email, role: "admin" });
    expect(save).toBeDisabled();
  });

  it("shows on the field that an email is already used", async () => {
    await open();
    const email = screen.getByLabelText("Email*");
    await userEvent.clear(email);
    await userEvent.type(email, MOCK_ACCOUNTS[0]!.email);
    await userEvent.click(screen.getByRole("button", { name: "Save profile" }));

    await waitFor(() => expect(email).toHaveAttribute("aria-invalid", "true"));
    expect(user().email).toBe(admin.email);
  });
});

describe("photo", () => {
  const choose = (file: File) => fireEvent.change(screen.getByLabelText("Profile photo"), { target: { files: [file] } });

  it("uploads the cropped photo, and can remove it again", async () => {
    // Request di Node tidak bisa membaca File milik jsdom, jadi pengirimannya diganti
    const upload = vi.spyOn(profileService, "updateAvatar").mockResolvedValue({
      success: true,
      message: "OK",
      data: { ...admin, avatar_url: "https://contoh.test/foto.jpg" },
    });
    await open();
    choose(new File(["asli"], "saya.png", { type: "image/png" }));
    await userEvent.click(await screen.findByRole("button", { name: "Save photo" }));

    expect(await screen.findByText("Photo updated")).toBeInTheDocument();
    expect(user().avatar_url).toBe("https://contoh.test/foto.jpg");
    expect(upload.mock.calls[0]![0]).toMatchObject({ name: "avatar.jpg", type: "image/jpeg" });
    expect(screen.queryByRole("dialog", { name: "Crop photo" })).not.toBeInTheDocument();
    upload.mockRestore();

    await userEvent.click(await screen.findByRole("button", { name: "Remove" }));
    await waitFor(() => expect(user().avatar_url).toBeNull());
  });

  it("refuses files that are not a photo or are too large", async () => {
    await open();
    choose(new File(["x"], "cv.pdf", { type: "application/pdf" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Choose a JPG, PNG, or WebP image.");

    const large = new File(["x"], "besar.png", { type: "image/png" });
    Object.defineProperty(large, "size", { value: 6 * 1024 * 1024 });
    choose(large);
    expect(screen.getByRole("alert")).toHaveTextContent("smaller than 5 MB");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("change password", () => {
  it("changes the password used to sign in, and empties the form", async () => {
    await open();
    await fillPassword(MOCK_PASSWORD, NEW_PASSWORD);

    expect(await screen.findByText("Password changed")).toBeInTheDocument();
    expect(screen.getByLabelText("Current password*")).toHaveValue("");
    expect(screen.getByLabelText("New password*")).toHaveValue("");
    await expect(authService.login({ email: admin.email, password: MOCK_PASSWORD })).rejects.toMatchObject({ status: 401 });
    await expect(authService.login({ email: admin.email, password: NEW_PASSWORD })).resolves.toMatchObject({ success: true });
  });

  it("keeps the session and explains it when the current password is wrong", async () => {
    await open();
    await fillPassword("salah", NEW_PASSWORD);

    await waitFor(() => expect(screen.getByLabelText("Current password*")).toHaveAttribute("aria-invalid", "true"));
    expect(screen.getByLabelText("New password*")).toHaveValue(NEW_PASSWORD);
    expect(useAuthStore.getState().token).not.toBeNull();
  });

  it("checks the new password before sending it", async () => {
    const change = vi.spyOn(profileService, "changePassword");
    await open();
    await fillPassword("lama", "pendek", "beda");
    expect(await screen.findByText("Meet all the requirements below")).toBeInTheDocument();
    expect(screen.getByText("The passwords do not match")).toBeInTheDocument();
    expect(change).not.toHaveBeenCalled();
    change.mockRestore();
  });

  it("refuses to reuse the current password", async () => {
    await open();
    await fillPassword(NEW_PASSWORD, NEW_PASSWORD);
    expect(await screen.findByText("Choose a password different from the current one")).toBeInTheDocument();
  });
});
