import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createRef } from "react"
import { describe, it, expect, vi } from "vitest"
import BaseIconButton from "."
import { renderWithProviders } from "@/test/test-utils"

const Icon = () => <svg data-testid="icon" />

describe("BaseIconButton", () => {
  it("renders the icon with the given aria-label", () => {
    renderWithProviders(<BaseIconButton ariaLabel="Hapus" icon={<Icon />} />)

    expect(screen.getByRole("button", { name: "Hapus" })).toBeInTheDocument()
    expect(screen.getByTestId("icon")).toBeInTheDocument()
  })

  it("calls onClick when clicked", async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    renderWithProviders(<BaseIconButton ariaLabel="Hapus" icon={<Icon />} onClick={onClick} />)

    await user.click(screen.getByRole("button", { name: "Hapus" }))

    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it("supports isDisabled (legacy prop)", () => {
    renderWithProviders(<BaseIconButton ariaLabel="Hapus" icon={<Icon />} isDisabled />)

    expect(screen.getByRole("button", { name: "Hapus" })).toBeDisabled()
  })

  it("supports disabled (Chakra prop)", () => {
    renderWithProviders(<BaseIconButton ariaLabel="Hapus" icon={<Icon />} disabled />)

    expect(screen.getByRole("button", { name: "Hapus" })).toBeDisabled()
  })

  it("forwards ref to the underlying button element", () => {
    const ref = createRef<HTMLButtonElement>()
    renderWithProviders(<BaseIconButton ref={ref} ariaLabel="Hapus" icon={<Icon />} />)

    expect(ref.current).toBeInstanceOf(HTMLButtonElement)
  })

  it("passes through Chakra props such as variant", () => {
    renderWithProviders(
      <>
        <BaseIconButton ariaLabel="Default" icon={<Icon />} />
        <BaseIconButton ariaLabel="Ghost" icon={<Icon />} variant="ghost" />
      </>
    )

    const defaultClass = screen.getByRole("button", { name: "Default" }).className
    const ghostClass = screen.getByRole("button", { name: "Ghost" }).className
    expect(ghostClass).not.toBe(defaultClass)
  })
})
