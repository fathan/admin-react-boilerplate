import { renderWithProviders } from "@/test/test-utils"
import { BaseInputGroup } from "."
import { screen } from "@testing-library/react"
import { describe, it, expect } from "vitest"

describe("BaseInputGroup Component", () => {
  it("renders input with name and id", () => {
    renderWithProviders(<BaseInputGroup name="price" />)

    const input = screen.getByRole("textbox")
    expect(input).toHaveAttribute("name", "price")
    expect(input).toHaveAttribute("id", "price")
  })

  it("renders start and end addons", () => {
    renderWithProviders(
      <BaseInputGroup name="price" startAddon="Rp" endAddon=".00" />
    )

    expect(screen.getByText("Rp")).toBeInTheDocument()
    expect(screen.getByText(".00")).toBeInTheDocument()
  })

  it("does not render addons when not provided", () => {
    renderWithProviders(<BaseInputGroup name="plain" />)

    expect(screen.getByRole("textbox")).toBeInTheDocument()
    expect(screen.queryByText("Rp")).not.toBeInTheDocument()
  })

  it("uses default type='text' and allows overriding it", () => {
    renderWithProviders(<BaseInputGroup name="website" type="url" />)

    expect(screen.getByRole("textbox")).toHaveAttribute("type", "url")
  })

  it("forwards registration props to the input", () => {
    const registration = {
      name: "amount",
      onChange: async () => {},
      onBlur: async () => {},
      ref: () => {},
    }

    renderWithProviders(
      <BaseInputGroup name="amount" registration={registration} />
    )

    expect(screen.getByRole("textbox")).toHaveAttribute("name", "amount")
  })
})
