import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, it, expect } from "vitest"
import BaseTooltip from "."
import { renderWithProviders } from "@/test/test-utils"

describe("BaseTooltip", () => {
  it("renders the trigger and hides content until hovered", () => {
    renderWithProviders(
      <BaseTooltip content="Simpan">
        <button>Save</button>
      </BaseTooltip>
    )

    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument()
    expect(screen.queryByText("Simpan")).not.toBeInTheDocument()
  })

  it("shows content when the trigger is hovered", async () => {
    const user = userEvent.setup()
    renderWithProviders(
      <BaseTooltip content="Simpan" openDelay={0}>
        <button>Save</button>
      </BaseTooltip>
    )

    await user.hover(screen.getByRole("button", { name: "Save" }))

    await waitFor(() => {
      expect(screen.getByText("Simpan")).toBeInTheDocument()
    })
  })

  it("renders children only when disabled", () => {
    renderWithProviders(
      <BaseTooltip content="Tidak tampil" disabled>
        <button>Plain</button>
      </BaseTooltip>
    )

    expect(screen.getByRole("button", { name: "Plain" })).toBeInTheDocument()
    expect(screen.queryByText("Tidak tampil")).not.toBeInTheDocument()
  })
})
