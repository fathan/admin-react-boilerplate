import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ModalProvider } from "@/providers/modal.providers";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/authStore";
import { renderWithProviders } from "@/test/test-utils";
import { useConfirmLogout } from "./useConfirmLogout";

vi.mock("@/services/auth.service", () => ({ authService: { logout: vi.fn() } }));

const LogoutButton = () => {
  const confirmLogout = useConfirmLogout();
  return <button onClick={confirmLogout}>Keluar</button>;
};

const openDialog = async () => {
  renderWithProviders(
    <ModalProvider>
      <LogoutButton />
    </ModalProvider>
  );
  await userEvent.click(screen.getByText("Keluar"));
};

describe("useConfirmLogout", () => {
  beforeEach(() => {
    vi.mocked(authService.logout).mockReset().mockResolvedValue({ success: true, message: "", data: null });
    useAuthStore
      .getState()
      .setAuth("token-a", { id: 1, name: "User", email: "user@example.com", role: "viewer" });
  });

  it("revokes the token on the server and ends the local session", async () => {
    await openDialog();
    await userEvent.click(await screen.findByRole("button", { name: "Yes" }));

    expect(authService.logout).toHaveBeenCalledWith("token-a");
    expect(useAuthStore.getState().token).toBeNull();
  });

  it("still ends the local session when the server cannot be reached", async () => {
    vi.mocked(authService.logout).mockRejectedValue({ message: "Network error" });

    await openDialog();
    await userEvent.click(await screen.findByRole("button", { name: "Yes" }));

    expect(useAuthStore.getState().token).toBeNull();
  });

  it("keeps the session when the user cancels", async () => {
    await openDialog();
    await userEvent.click(await screen.findByRole("button", { name: "No" }));

    expect(authService.logout).not.toHaveBeenCalled();
    expect(useAuthStore.getState().token).toBe("token-a");
  });
});
