import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, it, expect, vi } from "vitest"
import BasePhoneInput, { isValidIdPhone, toE164, toNationalPhone } from "."
import UIFormField from "@/components/shared/molecules/UIFormField"
import { renderWithProviders } from "@/test/test-utils"

describe("phone helpers", () => {
  it("strips 0 and +62 prefixes to the national number", () => {
    expect(toNationalPhone("0812-3456-7890")).toBe("81234567890")
    expect(toNationalPhone("+62 812 3456 7890")).toBe("81234567890")
    expect(toNationalPhone("812")).toBe("812")
  })

  it("validates Indonesian mobile numbers", () => {
    expect(isValidIdPhone("81234567890")).toBe(true)
    expect(isValidIdPhone("71234567890")).toBe(false)
    expect(isValidIdPhone("8123")).toBe(false)
  })

  it("builds E.164 values", () => {
    expect(toE164("81234567890")).toBe("+6281234567890")
    expect(toE164("")).toBe("")
  })
})

describe("BasePhoneInput", () => {
  it("emits E.164 when the user types a number with a leading 0", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderWithProviders(<BasePhoneInput label="Telepon" onChange={onChange} />)

    await user.type(screen.getByLabelText("Telepon"), "081234567890")

    expect(onChange).toHaveBeenLastCalledWith("+6281234567890")
  })

  it("shows the national part of a controlled E.164 value", () => {
    renderWithProviders(<BasePhoneInput label="Telepon" value="+6281234567890" />)

    expect(screen.getByLabelText("Telepon")).toHaveValue("81234567890")
  })

  it("shows an error for an invalid number after blur", async () => {
    const user = userEvent.setup()
    renderWithProviders(<BasePhoneInput label="Telepon" defaultValue="+62712345" />)

    await user.click(screen.getByLabelText("Telepon"))
    await user.tab()

    expect(screen.getByText("Nomor harus diawali 8 dan terdiri dari 9–12 digit")).toBeInTheDocument()
  })

  it("shows the +62 prefix", () => {
    renderWithProviders(<BasePhoneInput label="Telepon" />)

    expect(screen.getByText("+62")).toBeInTheDocument()
  })
})

describe("BasePhoneInput inside UIFormField", () => {
  it("takes its label and error from the field", () => {
    renderWithProviders(
      <UIFormField label="Kontak" error="Tidak valid">
        <BasePhoneInput />
      </UIFormField>
    )

    expect(screen.getByLabelText("Kontak")).toHaveAttribute("aria-invalid", "true")
    expect(screen.queryByText("Nomor telepon")).not.toBeInTheDocument()
  })
})
