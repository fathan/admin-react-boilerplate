import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, it, expect, vi } from "vitest"
import BaseNikInput, { isValidNik } from "."
import UIFormField from "@/components/shared/molecules/UIFormField"
import { renderWithProviders } from "@/test/test-utils"

describe("isValidNik", () => {
  it("accepts exactly 16 digits", () => {
    expect(isValidNik("3201123456780001")).toBe(true)
    expect(isValidNik("320112345678000")).toBe(false)
    expect(isValidNik("32011234567800012")).toBe(false)
    expect(isValidNik("3201-2345-6780-001")).toBe(false)
  })
})

describe("BaseNikInput", () => {
  it("keeps only digits and limits the length to 16", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderWithProviders(<BaseNikInput label="NIK" onChange={onChange} />)

    await user.type(screen.getByLabelText("NIK"), "32a01-1234567890123")

    expect(onChange).toHaveBeenLastCalledWith("3201123456789012")
  })

  it("shows an error when the value is incomplete after blur", async () => {
    const user = userEvent.setup()
    renderWithProviders(<BaseNikInput label="NIK" defaultValue="12345" />)

    await user.click(screen.getByLabelText("NIK"))
    await user.tab()

    expect(screen.getByText("NIK harus 16 digit (saat ini 5 digit)")).toBeInTheDocument()
  })

  it("shows a required error when empty and required", async () => {
    const user = userEvent.setup()
    renderWithProviders(<BaseNikInput label="NIK" required />)

    await user.click(screen.getByLabelText(/NIK/))
    await user.tab()

    expect(screen.getByText("NIK wajib diisi")).toBeInTheDocument()
  })

  it("shows the helper text when there is no error", () => {
    renderWithProviders(<BaseNikInput label="NIK" helperText="Sesuai KTP" />)

    expect(screen.getByText("Sesuai KTP")).toBeInTheDocument()
  })
})

describe("BaseNikInput inside UIFormField", () => {
  it("takes its label and error from the field", () => {
    renderWithProviders(
      <UIFormField label="Nomor" error="Tidak valid">
        <BaseNikInput />
      </UIFormField>
    )

    expect(screen.getByLabelText("Nomor")).toHaveAttribute("aria-invalid", "true")
    expect(screen.queryByText("NIK")).not.toBeInTheDocument()
  })
})
