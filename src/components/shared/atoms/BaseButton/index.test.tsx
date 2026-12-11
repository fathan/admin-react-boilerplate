import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createRef } from "react"
import { describe, it, expect, vi } from "vitest"
import BaseButton from "."
import { renderWithProviders } from "@/test/test-utils"

describe("BaseButton", () => {
  it("renders children", () => {
    renderWithProviders(<BaseButton>Simpan</BaseButton>)

    expect(screen.getByRole("button", { name: "Simpan" })).toBeInTheDocument()
  })

  it("calls onClick when clicked", async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    renderWithProviders(<BaseButton onClick={onClick}>Klik</BaseButton>)

    await user.click(screen.getByRole("button", { name: "Klik" }))

    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it("does not call onClick when disabled", async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    renderWithProviders(
      <BaseButton disabled onClick={onClick}>
        Klik
      </BaseButton>
    )

    await user.click(screen.getByRole("button", { name: "Klik" }))

    expect(onClick).not.toHaveBeenCalled()
  })

  it("renders leftIcon and rightIcon around the label", () => {
    renderWithProviders(
      <BaseButton leftIcon={<span data-testid="left">L</span>} rightIcon={<span data-testid="right">R</span>}>
        Label
      </BaseButton>
    )

    expect(screen.getByTestId("left")).toBeInTheDocument()
    expect(screen.getByTestId("right")).toBeInTheDocument()
    expect(screen.getByText("Label")).toBeInTheDocument()
  })

  it("shows loadingText and disables the button while isLoading", () => {
    renderWithProviders(
      <BaseButton isLoading loadingText="Menyimpan...">
        Simpan
      </BaseButton>
    )

    const button = screen.getByRole("button", { name: /Menyimpan/ })
    expect(button).toBeDisabled()
  })

  it("forwards ref to the underlying button element", () => {
    const ref = createRef<HTMLButtonElement>()
    renderWithProviders(<BaseButton ref={ref}>Ref</BaseButton>)

    expect(ref.current).toBeInstanceOf(HTMLButtonElement)
    expect(ref.current?.textContent).toContain("Ref")
  })
})
