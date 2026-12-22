import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, it, expect, vi } from "vitest"
import AppOrgChart, { getDepartmentPalette, type OrgNode } from "."
import { renderWithProviders } from "@/test/test-utils"

const data: OrgNode[] = [
  {
    id: "ceo",
    name: "Sari Wijaya",
    position: "CEO",
    department: "Direksi",
    children: [
      {
        id: "cto",
        name: "Rudi Hartono",
        position: "CTO",
        department: "Engineering",
        children: [{ id: "dev", name: "Nina Putri", position: "Senior Developer", department: "Engineering" }],
      },
      { id: "cfo", name: "Lia Marlina", position: "CFO", department: "Finance" },
    ],
  },
]

describe("AppOrgChart", () => {
  it("renders name, position, and department of every node", () => {
    renderWithProviders(<AppOrgChart data={data} />)

    expect(screen.getByText("Sari Wijaya")).toBeInTheDocument()
    expect(screen.getByText("CTO")).toBeInTheDocument()
    expect(screen.getByText("Nina Putri")).toBeInTheDocument()
    expect(screen.getAllByText("Engineering")).toHaveLength(2)
  })

  it("exposes aria-expanded on toggles of nodes that have children", () => {
    renderWithProviders(<AppOrgChart data={data} />)

    // CEO dan CTO punya anak; CFO tidak punya tombol.
    const toggles = screen.getAllByRole("button", { name: /Sembunyikan/ })
    expect(toggles).toHaveLength(2)
    toggles.forEach((toggle) => expect(toggle).toHaveAttribute("aria-expanded", "true"))
  })

  it("hides a branch when its toggle is clicked and shows it again", async () => {
    const user = userEvent.setup()
    renderWithProviders(<AppOrgChart data={data} />)

    const toggles = screen.getAllByRole("button", { name: /Sembunyikan/ })
    await user.click(toggles[1] as HTMLElement)

    expect(screen.queryByText("Nina Putri")).not.toBeInTheDocument()
    expect(screen.getByText("Rudi Hartono")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /bawahan/ }))

    expect(screen.getByText("Nina Putri")).toBeInTheDocument()
  })

  it("starts collapsed when defaultExpanded is false", () => {
    renderWithProviders(<AppOrgChart data={data} defaultExpanded={false} />)

    expect(screen.queryByText("Rudi Hartono")).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: /3 bawahan/ })).toBeInTheDocument()
  })

  it("collapses and expands all branches with the toolbar buttons", async () => {
    const user = userEvent.setup()
    renderWithProviders(<AppOrgChart data={data} />)

    await user.click(screen.getByRole("button", { name: "Tutup semua" }))
    expect(screen.queryByText("Rudi Hartono")).not.toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Buka semua" }))
    expect(screen.getByText("Nina Putri")).toBeInTheDocument()
  })

  it("calls onNodeClick with the clicked node", async () => {
    const user = userEvent.setup()
    const onNodeClick = vi.fn()
    renderWithProviders(<AppOrgChart data={data} onNodeClick={onNodeClick} />)

    await user.click(screen.getByText("Lia Marlina"))

    expect(onNodeClick).toHaveBeenCalledWith(expect.objectContaining({ id: "cfo" }))
  })

  it("opens a node with the keyboard, but not from the toggle inside it", async () => {
    const user = userEvent.setup()
    const onNodeClick = vi.fn()
    renderWithProviders(<AppOrgChart data={data} onNodeClick={onNodeClick} />)

    screen.getByRole("button", { name: "Lia Marlina" }).focus()
    await user.keyboard("{Enter}")
    expect(onNodeClick).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ id: "cfo" }))

    screen.getAllByRole("button", { name: "Sembunyikan" })[0]!.focus()
    await user.keyboard("{Enter}")
    expect(onNodeClick).toHaveBeenCalledTimes(1)
  })

  it("renders deeply nested nodes without a depth limit", () => {
    let node: OrgNode = { id: "leaf", name: "Staf Level 40", position: "Staf" }
    for (let level = 39; level >= 1; level--) {
      node = { id: `lvl-${level}`, name: `Level ${level}`, position: "Posisi", children: [node] }
    }

    renderWithProviders(<AppOrgChart data={[node]} />)

    expect(screen.getByText("Staf Level 40")).toBeInTheDocument()
  })

  it("shows an empty message when there is no data", () => {
    renderWithProviders(<AppOrgChart data={[]} />)

    expect(screen.getByText("Belum ada data struktur organisasi")).toBeInTheDocument()
  })

  it("gives the same department the same badge palette", () => {
    expect(getDepartmentPalette("Engineering")).toBe(getDepartmentPalette("Engineering"))
  })
})
