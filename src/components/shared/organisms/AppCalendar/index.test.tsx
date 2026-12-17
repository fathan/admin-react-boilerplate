import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { id } from "date-fns/locale"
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

  const holidays = [
    { date: new Date(2026, 0, 1), name: "Tahun Baru" },
    { date: new Date(2026, 0, 28), endDate: new Date(2026, 0, 30), name: "Cuti perusahaan" },
    { date: new Date(2026, 1, 17), name: "Imlek" },
  ]

  it("names the holiday on its day", () => {
    renderWithProviders(<AppCalendar defaultValue={new Date(2026, 0, 15)} holidays={holidays} />)

    expect(screen.getByRole("button", { name: "January 1st, 2026, libur: Tahun Baru" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "January 2nd, 2026" })).toBeInTheDocument()
  })

  it("lists the holidays of the visible month only", async () => {
    const user = userEvent.setup()
    renderWithProviders(<AppCalendar defaultValue={new Date(2026, 0, 15)} holidays={holidays} />)

    const list = screen.getByRole("list", { name: "Hari libur" })
    expect(list).toHaveTextContent("1 January")
    expect(list).toHaveTextContent("28–30 January")
    expect(list).not.toHaveTextContent("Imlek")

    await user.click(screen.getByRole("button", { name: "Bulan berikutnya" }))
    expect(screen.getByRole("list", { name: "Hari libur" })).toHaveTextContent("Imlek")
  })

  it("can hide the holiday list", () => {
    renderWithProviders(<AppCalendar defaultValue={new Date(2026, 0, 15)} holidays={holidays} showHolidayList={false} />)

    expect(screen.queryByRole("list")).not.toBeInTheDocument()
  })

  it("blocks holidays and days off when they are disabled", () => {
    renderWithProviders(
      <AppCalendar defaultValue={new Date(2026, 0, 15)} holidays={holidays} weekendDays={[0]} disableHolidays />
    )

    expect(screen.getByRole("button", { name: /January 1st, 2026/ })).toBeDisabled()
    expect(screen.getByRole("button", { name: "January 4th, 2026" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "January 5th, 2026" })).toBeEnabled()
  })

  it("uses the given locale for dates", () => {
    renderWithProviders(<AppCalendar defaultValue={new Date(2026, 7, 15)} locale={id} />)

    expect(screen.getByRole("heading", { name: "Agustus 2026" })).toBeInTheDocument()
  })
})
