import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, it, expect, vi } from "vitest"
import UISearchField from "."
import { renderWithProviders } from "@/test/test-utils"

describe("UISearchField", () => {
  it("calls onSearch after the debounce delay with the final value", async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()
    renderWithProviders(<UISearchField onSearch={onSearch} debounceMs={50} placeholder="Cari user" />)

    await user.type(screen.getByLabelText("Cari user"), "budi")

    await waitFor(() => {
      expect(onSearch).toHaveBeenLastCalledWith("budi")
    })
  })

  it("shows a clear button and clears the value", async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()
    const onClear = vi.fn()
    renderWithProviders(
      <UISearchField defaultValue="budi" onSearch={onSearch} onClear={onClear} placeholder="Cari user" />
    )

    await user.click(screen.getByRole("button", { name: "Hapus pencarian" }))

    expect(screen.getByLabelText("Cari user")).toHaveValue("")
    expect(onSearch).toHaveBeenLastCalledWith("")
    expect(onClear).toHaveBeenCalledTimes(1)
  })

  it("clears on Escape", async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()
    renderWithProviders(<UISearchField defaultValue="x" onSearch={onSearch} placeholder="Cari" />)

    await user.type(screen.getByLabelText("Cari"), "{Escape}")

    expect(screen.getByLabelText("Cari")).toHaveValue("")
    expect(onSearch).toHaveBeenLastCalledWith("")
  })
})
