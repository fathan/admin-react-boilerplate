import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, it, expect, vi } from "vitest"
import AppNotificationCenter from "."
import { renderWithProviders } from "@/test/test-utils"

const items = [
  { id: "1", title: "Pesanan baru", time: "5 menit lalu", read: false },
  { id: "2", title: "Stok menipis", read: true },
  { id: "3", title: "Pengguna mendaftar", read: false },
]

describe("AppNotificationCenter", () => {
  it("shows the number of unread notifications on the badge", () => {
    renderWithProviders(<AppNotificationCenter items={items} />)

    expect(screen.getByText("2")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Notifikasi (2 belum dibaca)" })).toBeInTheDocument()
  })

  it("hides the badge when everything is read", () => {
    renderWithProviders(<AppNotificationCenter items={[{ id: "1", title: "Selesai", read: true }]} />)

    expect(screen.queryByText("1")).not.toBeInTheDocument()
  })

  it("opens the list and reports the clicked item", async () => {
    const user = userEvent.setup()
    const onItemClick = vi.fn()
    renderWithProviders(<AppNotificationCenter items={items} onItemClick={onItemClick} />)

    await user.click(screen.getByRole("button", { name: "Notifikasi (2 belum dibaca)" }))
    await user.click(await screen.findByRole("button", { name: /Pesanan baru/ }))

    expect(onItemClick).toHaveBeenCalledWith("1")
  })

  it("shows the empty text when there are no notifications", async () => {
    const user = userEvent.setup()
    renderWithProviders(<AppNotificationCenter items={[]} />)

    await user.click(screen.getByRole("button", { name: "Notifikasi" }))

    expect(await screen.findByText("Tidak ada notifikasi")).toBeInTheDocument()
  })
})
