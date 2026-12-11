import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, it, expect, vi } from "vitest"
import BaseColorPicker from "."
import { renderWithProviders } from "@/test/test-utils"

describe("BaseColorPicker", () => {
  it("shows the current hex value", () => {
    renderWithProviders(<BaseColorPicker value="#ef4444" presets={[]} />)

    expect(screen.getByLabelText("Kode hex warna")).toHaveValue("#ef4444")
  })

  it("calls onChange when a preset swatch is clicked", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderWithProviders(
      <BaseColorPicker value="#000000" presets={["#10b981", "#3b82f6"]} onChange={onChange} />
    )

    await user.click(screen.getByRole("button", { name: "Warna #3b82f6" }))

    expect(onChange).toHaveBeenCalledWith("#3b82f6")
  })

  it("only calls onChange for a valid hex code", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderWithProviders(<BaseColorPicker value="#000000" presets={[]} onChange={onChange} />)

    const input = screen.getByLabelText("Kode hex warna")
    await user.clear(input)
    await user.type(input, "#ff")

    expect(onChange).not.toHaveBeenCalled()

    await user.type(input, "0000")

    expect(onChange).toHaveBeenLastCalledWith("#ff0000")
  })
})
