import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, it, expect, vi } from "vitest"
import AppNavbar from "."
import { renderWithProviders } from "@/test/test-utils"

describe("AppNavbar", () => {
  it("renders the title and the search slot", () => {
    renderWithProviders(<AppNavbar title="Dashboard" search={<input aria-label="Cari" />} />)

    expect(screen.getByText("Dashboard")).toBeInTheDocument()
    expect(screen.getByLabelText("Cari")).toBeInTheDocument()
  })

  it("calls onMenuClick from the hamburger button", async () => {
    const user = userEvent.setup()
    const onMenuClick = vi.fn()
    renderWithProviders(<AppNavbar onMenuClick={onMenuClick} />)

    await user.click(screen.getByRole("button", { name: "Buka menu" }))

    expect(onMenuClick).toHaveBeenCalledTimes(1)
  })

  it("opens the user menu and reports the selected item", async () => {
    const user = userEvent.setup()
    const onUserMenuSelect = vi.fn()
    renderWithProviders(
      <AppNavbar
        user={{ name: "Budi Santoso", email: "budi@example.com" }}
        userMenuItems={[{ value: "logout", label: "Keluar" }]}
        onUserMenuSelect={onUserMenuSelect}
      />
    )

    await user.click(screen.getByRole("button", { name: "Menu akun Budi Santoso" }))
    await user.click(await screen.findByRole("menuitem", { name: "Keluar" }))

    expect(onUserMenuSelect).toHaveBeenCalledWith("logout")
  })
})
