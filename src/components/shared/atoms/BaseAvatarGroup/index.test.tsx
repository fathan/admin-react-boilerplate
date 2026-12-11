import { screen } from "@testing-library/react"
import { describe, it, expect } from "vitest"
import BaseAvatarGroup from "."
import { renderWithProviders } from "@/test/test-utils"

const users = [
  { name: "Andi Pratama" },
  { name: "Budi Santoso" },
  { name: "Citra Dewi" },
  { name: "Dimas Saputra" },
  { name: "Eka Putri" },
]

describe("BaseAvatarGroup", () => {
  it("shows up to max avatars and an overflow badge with the rest", () => {
    renderWithProviders(<BaseAvatarGroup users={users} max={3} />)

    expect(screen.getByText("+2")).toBeInTheDocument()
    expect(screen.getByRole("group")).toHaveAttribute(
      "aria-label",
      "Andi Pratama, Budi Santoso, Citra Dewi, Dimas Saputra, Eka Putri"
    )
  })

  it("shows no overflow badge when all users fit", () => {
    renderWithProviders(<BaseAvatarGroup users={users.slice(0, 2)} max={3} />)

    expect(screen.queryByText(/^\+\d+$/)).not.toBeInTheDocument()
  })
})
