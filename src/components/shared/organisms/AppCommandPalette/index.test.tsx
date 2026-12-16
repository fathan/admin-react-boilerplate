import { fireEvent, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, it, expect, vi } from "vitest"
import AppCommandPalette, { type AppCommand } from "."
import { renderWithProviders } from "@/test/test-utils"

const makeCommands = (overrides: { dash?: () => void; users?: () => void } = {}): AppCommand[] => [
  { id: "dash", label: "Buka Dashboard", group: "Navigasi", shortcut: "Ctrl+D", onSelect: overrides.dash ?? vi.fn() },
  { id: "users", label: "Kelola Pengguna", group: "Navigasi", keywords: ["user"], onSelect: overrides.users ?? vi.fn() },
  { id: "save", label: "Simpan Perubahan", group: "Aksi", disabled: true, onSelect: vi.fn() },
]

describe("AppCommandPalette", () => {
  it("lists commands grouped by their group name when open", () => {
    renderWithProviders(
      <AppCommandPalette open onOpenChange={vi.fn()} commands={makeCommands()} />
    )

    expect(screen.getByText("Buka Dashboard")).toBeInTheDocument()
    expect(screen.getByText("Kelola Pengguna")).toBeInTheDocument()
    expect(screen.getByText("Navigasi")).toBeInTheDocument()
  })

  it("filters commands by label and keywords", async () => {
    const user = userEvent.setup()
    renderWithProviders(
      <AppCommandPalette open onOpenChange={vi.fn()} commands={makeCommands()} />
    )

    await user.type(screen.getByRole("combobox"), "user")

    expect(screen.getByText("Kelola Pengguna")).toBeInTheDocument()
    expect(screen.queryByText("Buka Dashboard")).not.toBeInTheDocument()
  })

  it("runs the active command with Enter and closes the palette", async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    const dash = vi.fn()
    renderWithProviders(
      <AppCommandPalette open onOpenChange={onOpenChange} commands={makeCommands({ dash })} />
    )

    await user.click(screen.getByRole("combobox"))
    await user.keyboard("{Enter}")

    expect(dash).toHaveBeenCalledTimes(1)
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it("toggles with Ctrl+K", () => {
    const onOpenChange = vi.fn()
    renderWithProviders(
      <AppCommandPalette open={false} onOpenChange={onOpenChange} commands={makeCommands()} />
    )

    fireEvent.keyDown(window, { key: "k", ctrlKey: true })

    expect(onOpenChange).toHaveBeenCalledWith(true)
  })

  it("keeps the active command in view when moving with the arrow keys", async () => {
    const user = userEvent.setup()
    const scrollIntoView = vi.spyOn(Element.prototype, "scrollIntoView")
    renderWithProviders(
      <AppCommandPalette open onOpenChange={vi.fn()} commands={makeCommands()} />
    )

    await user.click(screen.getByRole("combobox"))
    await user.keyboard("{ArrowDown}")

    expect(scrollIntoView.mock.contexts).toContain(screen.getByRole("option", { name: "Kelola Pengguna" }))
    scrollIntoView.mockRestore()
  })

  it("does not run disabled commands", async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    renderWithProviders(
      <AppCommandPalette open onOpenChange={onOpenChange} commands={makeCommands()} />
    )

    await user.click(screen.getByText("Simpan Perubahan"))

    expect(onOpenChange).not.toHaveBeenCalled()
  })
})
