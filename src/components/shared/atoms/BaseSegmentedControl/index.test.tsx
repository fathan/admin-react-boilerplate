import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, it, expect, vi } from "vitest"
import BaseSegmentedControl from "."
import { renderWithProviders } from "@/test/test-utils"

const options = [
  { label: "Harian", value: "day" },
  { label: "Mingguan", value: "week" },
  { label: "Bulanan", value: "month" },
]

describe("BaseSegmentedControl", () => {
  it("renders all options and marks the default one as checked", () => {
    renderWithProviders(<BaseSegmentedControl options={options} defaultValue="week" />)

    expect(screen.getByLabelText("Harian")).toBeInTheDocument()
    expect(screen.getByLabelText("Mingguan")).toBeChecked()
    expect(screen.getByLabelText("Bulanan")).not.toBeChecked()
  })

  it("calls onChange with the selected value", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderWithProviders(
      <BaseSegmentedControl options={options} defaultValue="day" onChange={onChange} />
    )

    await user.click(screen.getByLabelText("Bulanan"))

    expect(onChange).toHaveBeenCalledWith("month")
  })
})
