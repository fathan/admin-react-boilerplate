import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, it, expect, vi } from "vitest"
import AppCalendar from "."
import { renderWithProviders } from "@/test/test-utils"

describe("AppCalendar", () => {
  it("shows the month of the selected date", () => {
    renderWithProviders(<AppCalendar defaultValue={new Date(2026, 0, 15)} />)

    expect(screen.getByRole("heading", { name: "January 2026" })).toBeInTheDocument()
  })

  it("moves to the next month", async () => {
    const user = userEvent.setup()
    renderWithProviders(<AppCalendar defaultValue={new Date(2026, 0, 15)} />)

    await user.click(screen.getByRole("button", { name: "Bulan berikutnya" }))

    expect(screen.getByRole("heading", { name: "February 2026" })).toBeInTheDocument()
  })

  it("calls onChange with the clicked day", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderWithProviders(<AppCalendar defaultValue={new Date(2026, 0, 15)} onChange={onChange} />)

    await user.click(screen.getByRole("button", { name: "January 20th, 2026" }))

    expect(onChange).toHaveBeenCalledTimes(1)
    const picked = onChange.mock.calls[0]?.[0] as Date
    expect(picked.getFullYear()).toBe(2026)
    expect(picked.getMonth()).toBe(0)
    expect(picked.getDate()).toBe(20)
  })

  it("shows event titles on their day and collapses extras", () => {
    renderWithProviders(
      <AppCalendar
        defaultValue={new Date(2026, 0, 15)}
        maxEventsPerDay={1}
        events={[
          { id: "1", date: new Date(2026, 0, 15), title: "Rapat" },
          { id: "2", date: new Date(2026, 0, 15), title: "Deadline" },
        ]}
      />
    )

    expect(screen.getByText("Rapat")).toBeInTheDocument()
    expect(screen.queryByText("Deadline")).not.toBeInTheDocument()
    expect(screen.getByText("+1 lainnya")).toBeInTheDocument()
  })
})
