import { fireEvent, screen } from "@testing-library/react"
import { describe, it, expect, vi } from "vitest"
import BaseTimePicker from "."
import { renderWithProviders } from "@/test/test-utils"

describe("BaseTimePicker", () => {
  it("renders a time input with the given value", () => {
    renderWithProviders(<BaseTimePicker value="09:30" name="start" />)

    const input = document.querySelector('input[name="start"]') as HTMLInputElement
    expect(input).toHaveAttribute("type", "time")
    expect(input.value).toBe("09:30")
  })

  it("calls onChange with HH:mm when the time changes", () => {
    const onChange = vi.fn()
    renderWithProviders(<BaseTimePicker value="09:30" onChange={onChange} name="start" />)

    const input = document.querySelector('input[name="start"]') as HTMLInputElement
    fireEvent.change(input, { target: { value: "10:45" } })

    expect(onChange).toHaveBeenCalledWith("10:45")
  })

  it("is disabled when disabled is set", () => {
    renderWithProviders(<BaseTimePicker disabled name="start" />)

    const input = document.querySelector('input[name="start"]') as HTMLInputElement
    expect(input).toBeDisabled()
    expect(screen.queryAllByRole("textbox")).toHaveLength(0)
  })
})
