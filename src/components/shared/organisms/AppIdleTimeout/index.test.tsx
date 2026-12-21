import { act, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { authService } from "@/services/auth.service"
import { useAuthStore } from "@/stores/authStore"
import { renderWithProviders } from "@/test/test-utils"
import AppIdleTimeout from "."

vi.mock("@/services/auth.service", () => ({ authService: { logout: vi.fn() } }))

const SECOND = 1000

const advance = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms)
  })

describe("AppIdleTimeout", () => {
  beforeEach(() => {
    localStorage.clear()
    vi.mocked(authService.logout).mockReset().mockResolvedValue({ success: true, message: "", data: null })
    useAuthStore.getState().setAuth("token-a", { id: 1, name: "User", email: "user@example.com", role: "viewer" })
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"], shouldAdvanceTime: true })
    vi.setSystemTime(new Date(2026, 11, 21, 10, 0, 0))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("shows a warning with a countdown before the timeout", async () => {
    renderWithProviders(<AppIdleTimeout timeout={60} promptBefore={30} />)
    expect(screen.queryByText("Sesi akan berakhir")).not.toBeInTheDocument()

    advance(30 * SECOND)

    expect(await screen.findByText("Sesi akan berakhir")).toBeInTheDocument()
    expect(screen.getByRole("timer")).toHaveTextContent("00:30")
  })

  it("keeps the session when the user stays", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    const onIdle = vi.fn()
    renderWithProviders(<AppIdleTimeout timeout={60} promptBefore={30} onIdle={onIdle} />)
    advance(30 * SECOND)

    await user.click(await screen.findByRole("button", { name: "Tetap masuk" }))
    advance(45 * SECOND)

    expect(onIdle).not.toHaveBeenCalled()
  })

  it("logs out at once when asked", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    const onIdle = vi.fn()
    renderWithProviders(<AppIdleTimeout timeout={60} promptBefore={30} onIdle={onIdle} />)
    advance(30 * SECOND)

    await user.click(await screen.findByRole("button", { name: "Keluar sekarang" }))

    expect(onIdle).toHaveBeenCalledTimes(1)
  })

  it("ends the session when time runs out", () => {
    renderWithProviders(<AppIdleTimeout timeout={60} promptBefore={30} />)

    advance(60 * SECOND)

    expect(authService.logout).toHaveBeenCalledWith("token-a")
    expect(useAuthStore.getState().token).toBeNull()
  })

  it("uses custom texts and extra content", async () => {
    renderWithProviders(
      <AppIdleTimeout timeout={60} promptBefore={30} title="Masih di sana?" stayText="Lanjutkan" logoutText="Keluar">
        {() => <p>Draf Anda sudah tersimpan.</p>}
      </AppIdleTimeout>
    )
    advance(30 * SECOND)

    expect(await screen.findByText("Masih di sana?")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Lanjutkan" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Keluar" })).toBeInTheDocument()
    expect(screen.getByText("Draf Anda sudah tersimpan.")).toBeInTheDocument()
  })
})
