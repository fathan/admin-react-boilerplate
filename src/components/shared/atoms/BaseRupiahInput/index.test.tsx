import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, it, expect, vi } from "vitest"
import BaseRupiahInput, { formatRupiah, parseRupiah } from "."
import UIFormField from "@/components/shared/molecules/UIFormField"
import { renderWithProviders } from "@/test/test-utils"

describe("formatRupiah / parseRupiah", () => {
  it("formats with Indonesian thousand separators", () => {
    expect(formatRupiah(1500000)).toBe("Rp 1.500.000")
    expect(formatRupiah(0)).toBe("Rp 0")
    expect(formatRupiah(null)).toBe("")
  })

  it("parses digits and treats empty text as null", () => {
    expect(parseRupiah("Rp 1.500.000")).toBe(1500000)
    expect(parseRupiah("")).toBeNull()
    expect(parseRupiah("Rp")).toBeNull()
  })
})

describe("BaseRupiahInput", () => {
  it("formats the typed amount and reports the integer value", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderWithProviders(<BaseRupiahInput label="Gaji" onChange={onChange} />)

    await user.type(screen.getByLabelText("Gaji"), "1500000")

    expect(onChange).toHaveBeenLastCalledWith(1500000)
    expect(screen.getByLabelText("Gaji")).toHaveValue("Rp 1.500.000")
  })

  it("reports null when the input is cleared", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderWithProviders(<BaseRupiahInput label="Gaji" defaultValue={5000} onChange={onChange} />)

    await user.clear(screen.getByLabelText("Gaji"))

    expect(onChange).toHaveBeenLastCalledWith(null)
  })

  it("shows a minimum error after blur", async () => {
    const user = userEvent.setup()
    renderWithProviders(<BaseRupiahInput label="Gaji" defaultValue={500} min={1000} />)

    await user.click(screen.getByLabelText("Gaji"))
    await user.tab()

    expect(screen.getByText("Minimal Rp 1.000")).toBeInTheDocument()
  })

  it("shows a maximum error after blur", async () => {
    const user = userEvent.setup()
    renderWithProviders(<BaseRupiahInput label="Gaji" defaultValue={2000000} max={1000000} />)

    await user.click(screen.getByLabelText("Gaji"))
    await user.tab()

    expect(screen.getByText("Maksimal Rp 1.000.000")).toBeInTheDocument()
  })
})

describe("BaseRupiahInput inside UIFormField", () => {
  it("takes its label and error from the field", () => {
    renderWithProviders(
      <UIFormField label="Kontak" error="Tidak valid">
        <BaseRupiahInput />
      </UIFormField>
    )

    expect(screen.getByLabelText("Kontak")).toHaveAttribute("aria-invalid", "true")
    expect(screen.queryByText("Nominal")).not.toBeInTheDocument()
  })
})
