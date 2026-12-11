import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, it, expect } from "vitest"
import UIHoverCard from "."
import { renderWithProviders } from "@/test/test-utils"

describe("UIHoverCard", () => {
  it("shows the card content when the trigger is hovered", async () => {
    const user = userEvent.setup()
    renderWithProviders(
      <UIHoverCard trigger={<button>Budi</button>} openDelay={0}>
        <p>Admin, Jakarta</p>
      </UIHoverCard>
    )

    expect(screen.queryByText("Admin, Jakarta")).not.toBeInTheDocument()

    await user.hover(screen.getByRole("button", { name: "Budi" }))

    await waitFor(() => {
      expect(screen.getByText("Admin, Jakarta")).toBeInTheDocument()
    })
  })
})
