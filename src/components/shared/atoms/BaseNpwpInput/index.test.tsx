import { useState } from "react"
import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import UIFormField from "@/components/shared/molecules/UIFormField"
import { renderWithProviders } from "@/test/test-utils"
import BaseNpwpInput from "."

const NPWP15 = "012345674901000"
const NPWP16_NIK = "3201123456780001"

const Controlled = (props: Partial<Parameters<typeof BaseNpwpInput>[0]>) => {
  const [value, setValue] = useState("")
  return <BaseNpwpInput {...props} value={value} onChange={setValue} />
}

describe("BaseNpwpInput", () => {
  it("keeps only digits, formats them, and limits the length", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderWithProviders(<BaseNpwpInput onChange={onChange} />)
    const input = screen.getByLabelText("NPWP")

    await user.type(input, "32a01-1234567800019")

    expect(input).toHaveValue("3201 1234 5678 0001")
    expect(onChange).toHaveBeenLastCalledWith(NPWP16_NIK, {
      formatted: "3201 1234 5678 0001",
      kind: "npwp16-nik",
      isValid: true,
    })
  })

  it("uses the legacy pattern for 15 digits", async () => {
    const user = userEvent.setup()
    renderWithProviders(<BaseNpwpInput format="npwp15" />)
    const input = screen.getByLabelText("NPWP")

    await user.type(input, NPWP15)

    expect(input).toHaveValue("01.234.567.4-901.000")
  })

  it("accepts a pasted, already formatted number", async () => {
    const user = userEvent.setup()
    renderWithProviders(<BaseNpwpInput format="npwp15" />)
    const input = screen.getByLabelText("NPWP")

    await user.click(input)
    await user.paste("01.234.567.4-901.000")

    expect(input).toHaveValue("01.234.567.4-901.000")
  })

  it("can show plain digits", async () => {
    const user = userEvent.setup()
    renderWithProviders(<BaseNpwpInput mask={false} />)
    const input = screen.getByLabelText("NPWP")

    await user.type(input, NPWP16_NIK)

    expect(input).toHaveValue(NPWP16_NIK)
  })

  it("keeps the caret in place when editing in the middle", async () => {
    const user = userEvent.setup()
    renderWithProviders(<Controlled />)
    const input = screen.getByLabelText<HTMLInputElement>("NPWP")
    await user.type(input, "320112345678000")
    expect(input).toHaveValue("3201 1234 5678 000")

    // Sisipkan "9" setelah "3201" (posisi 4, sebelum spasi).
    input.setSelectionRange(4, 4)
    await user.keyboard("9")

    expect(input).toHaveValue("3201 9123 4567 8000")
    expect(input.selectionStart).toBe(6)
  })

  it("deletes the digit before a separator on backspace", async () => {
    const user = userEvent.setup()
    renderWithProviders(<Controlled format="npwp15" />)
    const input = screen.getByLabelText<HTMLInputElement>("NPWP")
    await user.type(input, NPWP15)

    // Kursor tepat setelah titik pertama: "01.|234..."
    input.setSelectionRange(3, 3)
    await user.keyboard("{Backspace}")

    expect(input).toHaveValue("02.345.674.9-010.00")
    expect(input.selectionStart).toBe(1)
  })

  it("shows the length error after blur", async () => {
    const user = userEvent.setup()
    renderWithProviders(<BaseNpwpInput defaultValue="12345" />)

    await user.click(screen.getByLabelText("NPWP"))
    await user.tab()

    expect(screen.getByText("NPWP harus 16 digit (saat ini 5 digit)")).toBeInTheDocument()
  })

  it("shows a required error when empty", async () => {
    const user = userEvent.setup()
    renderWithProviders(<BaseNpwpInput required />)

    await user.click(screen.getByRole("textbox"))
    await user.tab()

    expect(screen.getByText("NPWP wajib diisi")).toBeInTheDocument()
  })

  it("offers to add a leading zero to a 15-digit NPWP", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderWithProviders(<BaseNpwpInput defaultValue={NPWP15} onChange={onChange} />)

    await user.click(screen.getByLabelText("NPWP"))
    await user.tab()
    expect(screen.getByText(/NPWP 15 digit sudah tidak berlaku/)).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Tambahkan 0 di depan" }))

    expect(screen.getByLabelText("NPWP")).toHaveValue("0012 3456 7490 1000")
    expect(onChange).toHaveBeenLastCalledWith(`0${NPWP15}`, expect.objectContaining({ kind: "npwp16-legacy" }))
    expect(screen.queryByText(/sudah tidak berlaku/)).not.toBeInTheDocument()
  })

  it("accepts 15 or 16 digits in auto format", async () => {
    const user = userEvent.setup()
    renderWithProviders(<BaseNpwpInput format="auto" defaultValue={NPWP15} />)

    await user.click(screen.getByLabelText("NPWP"))
    await user.tab()

    expect(screen.getByLabelText("NPWP")).toHaveValue("01.234.567.4-901.000")
    expect(screen.queryByText(/digit/)).not.toBeInTheDocument()
  })

  it("supports NITKU", async () => {
    const user = userEvent.setup()
    renderWithProviders(<BaseNpwpInput format="nitku" />)
    const input = screen.getByLabelText("NITKU")

    await user.type(input, `0${NPWP15}000001`)

    expect(input).toHaveValue("0012 3456 7490 1000 000001")
  })

  it("checks the check digit when asked", async () => {
    const user = userEvent.setup()
    renderWithProviders(<BaseNpwpInput format="npwp15" validateChecksum defaultValue="012345678901000" />)

    await user.click(screen.getByLabelText("NPWP"))
    await user.tab()

    expect(screen.getByText("NPWP tidak valid, digit pemeriksa tidak cocok")).toBeInTheDocument()
  })

  it("names the kind of a valid number", () => {
    renderWithProviders(<BaseNpwpInput defaultValue={NPWP16_NIK} showKind />)

    expect(screen.getByText("NPWP 16 digit dari NIK (orang pribadi)")).toBeInTheDocument()
  })

  it("shows an error from outside right away", () => {
    renderWithProviders(<BaseNpwpInput errorText="NPWP sudah terdaftar" helperText="Tidak tampil" />)

    expect(screen.getByText("NPWP sudah terdaftar")).toBeInTheDocument()
    expect(screen.queryByText("Tidak tampil")).not.toBeInTheDocument()
  })

  it("forwards the ref and the blur event", async () => {
    const user = userEvent.setup()
    const ref = { current: null as HTMLInputElement | null }
    const onBlur = vi.fn()
    renderWithProviders(<BaseNpwpInput ref={ref} onBlur={onBlur} />)

    ref.current?.focus()
    expect(screen.getByLabelText("NPWP")).toHaveFocus()

    await user.tab()
    expect(onBlur).toHaveBeenCalledTimes(1)
  })
})

describe("BaseNpwpInput inside UIFormField", () => {
  it("takes its label and error from the field", () => {
    renderWithProviders(
      <UIFormField label="Nomor" error="Tidak valid">
        <BaseNpwpInput />
      </UIFormField>
    )

    expect(screen.getByLabelText("Nomor")).toHaveAttribute("aria-invalid", "true")
    expect(screen.queryByText("NPWP")).not.toBeInTheDocument()
  })
})
