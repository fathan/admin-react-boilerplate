import { screen } from "@testing-library/react"
import { describe, it, expect } from "vitest"
import BaseKbd from "."
import { renderWithProviders } from "@/test/test-utils"

describe("BaseKbd", () => {
  it("renders each key of a combination separately", () => {
    renderWithProviders(<BaseKbd keys="Ctrl+B" />)

    expect(screen.getByText("Ctrl")).toBeInTheDocument()
    expect(screen.getByText("B")).toBeInTheDocument()
    expect(screen.getByText("+")).toBeInTheDocument()
  })

  it("renders a single key without separator", () => {
    renderWithProviders(<BaseKbd keys="Esc" />)

    expect(screen.getByText("Esc")).toBeInTheDocument()
    expect(screen.queryByText("+")).not.toBeInTheDocument()
  })

  it("renders the literal plus key when given 'Plus'", () => {
    renderWithProviders(<BaseKbd keys="Ctrl+Plus" />)

    expect(screen.getByText("Ctrl")).toBeInTheDocument()
    expect(screen.getAllByText("+")).toHaveLength(2)
  })
})
