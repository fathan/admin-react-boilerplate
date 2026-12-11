import { fireEvent, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, it, expect, vi } from "vitest"
import UIMenu, { UIContextMenu } from "."
import { renderWithProviders } from "@/test/test-utils"

const items = [
  { value: "edit", label: "Ubah" },
  { type: "separator" as const },
  { value: "delete", label: "Hapus", danger: true },
]

describe("UIMenu", () => {
  it("opens from the trigger and calls onSelect with the item value", async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    renderWithProviders(
      <UIMenu trigger={<button>Aksi</button>} items={items} onSelect={onSelect} />
    )

    await user.click(screen.getByRole("button", { name: "Aksi" }))
    await user.click(await screen.findByRole("menuitem", { name: "Hapus" }))

    expect(onSelect).toHaveBeenCalledWith("delete")
  })

  it("renders a separator between items", async () => {
    const user = userEvent.setup()
    renderWithProviders(<UIMenu trigger={<button>Aksi</button>} items={items} />)

    await user.click(screen.getByRole("button", { name: "Aksi" }))

    expect(await screen.findAllByRole("menuitem")).toHaveLength(2)
    expect(document.querySelector('[role="separator"]')).toBeInTheDocument()
  })
})

describe("UIContextMenu", () => {
  it("opens on right click and calls onSelect", async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    renderWithProviders(
      <UIContextMenu items={items} onSelect={onSelect}>
        <div>Baris data</div>
      </UIContextMenu>
    )

    fireEvent.contextMenu(screen.getByText("Baris data"))
    await user.click(await screen.findByRole("menuitem", { name: "Ubah" }))

    expect(onSelect).toHaveBeenCalledWith("edit")
  })
})
