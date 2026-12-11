import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, it, expect, vi } from "vitest"
import BaseSlider from "."
import { renderWithProviders } from "@/test/test-utils"

// Chakra menyembunyikan thumb (visibility: hidden) sampai ukurannya terbaca;
// di jsdom pengukuran itu tidak pernah terjadi, jadi query memakai { hidden: true }.
describe("BaseSlider", () => {
  it("renders a single thumb with the default value", () => {
    renderWithProviders(<BaseSlider defaultValue={30} label="Volume" showValue />)

    expect(screen.getByText("Volume")).toBeInTheDocument()
    expect(screen.getByRole("slider", { hidden: true })).toHaveAttribute("aria-valuenow", "30")
  })

  it("renders two thumbs when value is a range", () => {
    renderWithProviders(<BaseSlider defaultValue={[10, 80]} />)

    const thumbs = screen.getAllByRole("slider", { hidden: true })
    expect(thumbs).toHaveLength(2)
    expect(thumbs[0]).toHaveAttribute("aria-valuenow", "10")
    expect(thumbs[1]).toHaveAttribute("aria-valuenow", "80")
  })

  it("calls onChange when the keyboard moves the thumb", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderWithProviders(<BaseSlider defaultValue={30} onChange={onChange} />)

    screen.getByRole("slider", { hidden: true }).focus()
    await user.keyboard("{ArrowRight}")

    expect(onChange).toHaveBeenLastCalledWith(31)
  })
})
