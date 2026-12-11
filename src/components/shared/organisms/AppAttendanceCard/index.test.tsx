import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, it, expect, vi } from "vitest"
import AppAttendanceCard, { formatDuration, toMinutes } from "."
import { renderWithProviders } from "@/test/test-utils"

describe("attendance helpers", () => {
  it("converts HH:mm to minutes", () => {
    expect(toMinutes("09:30")).toBe(570)
  })

  it("formats durations in Indonesian", () => {
    expect(formatDuration(45)).toBe("45 menit")
    expect(formatDuration(120)).toBe("2 jam")
    expect(formatDuration(510)).toBe("8 jam 30 menit")
  })
})

describe("AppAttendanceCard", () => {
  it("offers check-in when nobody has checked in yet", async () => {
    const user = userEvent.setup()
    const onCheckIn = vi.fn()
    renderWithProviders(<AppAttendanceCard onCheckIn={onCheckIn} />)

    expect(screen.getByText("Belum absen")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: /Check In/ }))

    expect(onCheckIn).toHaveBeenCalledTimes(1)
  })

  it("shows check-out and the late duration after a late check-in", () => {
    renderWithProviders(<AppAttendanceCard checkInTime="09:45" workStart="09:00" />)

    expect(screen.getByText("Sedang bekerja")).toBeInTheDocument()
    expect(screen.getByText("Terlambat 45 menit")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /Check Out/ })).toBeInTheDocument()
    expect(screen.getByText("Sedang berjalan")).toBeInTheDocument()
  })

  it("calculates worked hours after check-out and hides the actions", () => {
    renderWithProviders(<AppAttendanceCard checkInTime="08:30" checkOutTime="17:00" />)

    expect(screen.getByText("Selesai")).toBeInTheDocument()
    expect(screen.getByText("8 jam 30 menit")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /Check/ })).not.toBeInTheDocument()
  })

  it("disables check-in while on leave", () => {
    renderWithProviders(<AppAttendanceCard onLeave />)

    expect(screen.getByText("Cuti")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /Check In/ })).not.toBeInTheDocument()
    expect(screen.getByText("Anda sedang cuti, tidak perlu absen.")).toBeInTheDocument()
  })

  it("shows the location when provided", () => {
    renderWithProviders(<AppAttendanceCard location="Kantor Pusat" />)

    expect(screen.getByText("Kantor Pusat")).toBeInTheDocument()
  })
})
