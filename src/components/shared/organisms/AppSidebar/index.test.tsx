import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router-dom"
import { describe, it, expect, vi } from "vitest"
import AppSidebar from "."
import { renderWithProviders } from "@/test/test-utils"

const sections = [
  {
    title: "Menu",
    items: [
      { label: "Dashboard", to: "/cms/dashboard" },
      { label: "Pengguna", to: "/cms/users", badge: "3" },
    ],
  },
]

const renderSidebar = (props: Partial<Parameters<typeof AppSidebar>[0]> = {}, path = "/cms/dashboard") =>
  renderWithProviders(
    <MemoryRouter initialEntries={[path]}>
      <AppSidebar sections={sections} {...props} />
    </MemoryRouter>
  )

describe("AppSidebar", () => {
  it("renders section title and links with their labels", () => {
    renderSidebar()

    expect(screen.getByText("Menu")).toBeInTheDocument()
    expect(screen.getByRole("link", { name: /Dashboard/ })).toHaveAttribute("href", "/cms/dashboard")
    expect(screen.getByText("3")).toBeInTheDocument()
  })

  it("marks the current route as active", () => {
    renderSidebar({}, "/cms/users")

    expect(screen.getByRole("link", { name: /Pengguna/ })).toHaveClass("font-medium")
    expect(screen.getByRole("link", { name: /Dashboard/ })).not.toHaveClass("font-medium")
  })

  it("hides labels when collapsed and exposes them as aria-label", () => {
    renderSidebar({ collapsed: true })

    expect(screen.queryByText("Dashboard")).not.toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Dashboard" })).toBeInTheDocument()
  })

  it("calls onCollapsedChange from the toggle button", async () => {
    const user = userEvent.setup()
    const onCollapsedChange = vi.fn()
    renderSidebar({ onCollapsedChange })

    await user.click(screen.getByRole("button", { name: "Tutup sidebar" }))

    expect(onCollapsedChange).toHaveBeenCalledWith(true)
  })
})
