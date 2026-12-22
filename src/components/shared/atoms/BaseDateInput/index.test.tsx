import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import UIFormField from "@/components/shared/molecules/UIFormField";
import { renderWithProviders } from "@/test/test-utils";
import { BaseDateInput } from ".";
import { parseDateInputValue, toDateInputValue, type DateInputType } from "./utils";

describe("date input values", () => {
  it.each<[DateInputType, string, Date]>([
    ["date", "2026-01-17", new Date(2026, 0, 17)],
    ["datetime-local", "2026-01-17T09:30", new Date(2026, 0, 17, 9, 30)],
    ["month", "2026-01", new Date(2026, 0, 1)],
    ["week", "2026-W03", new Date(2026, 0, 12)],
    ["week", "2026-W53", new Date(2026, 11, 28)],
  ])("converts %s %s both ways", (type, value, date) => {
    expect(parseDateInputValue(value, type)).toEqual(date);
    expect(toDateInputValue(date, type)).toBe(value);
  });

  it("handles seconds, empty, and invalid values", () => {
    expect(parseDateInputValue("2026-01-17T09:30:15", "datetime-local")).toEqual(new Date(2026, 0, 17, 9, 30));
    expect(parseDateInputValue("")).toBeNull();
    expect(parseDateInputValue("2026-02-31")).toBeNull();
    expect(toDateInputValue(null)).toBe("");
    expect(toDateInputValue(new Date("x"))).toBe("");
  });
});

describe("BaseDateInput", () => {
  it("is labelled by its field and accepts Date limits", () => {
    renderWithProviders(
      <UIFormField label="Mulai">
        <BaseDateInput name="start" min={new Date(2026, 0, 5)} max="2026-02-01" />
      </UIFormField>
    );
    const input = screen.getByLabelText("Mulai");
    expect(input).toHaveAttribute("type", "date");
    expect(input).toHaveAttribute("min", "2026-01-05");
    expect(input).toHaveAttribute("max", "2026-02-01");
  });

  it("explains the format where the browser shows a text box", () => {
    renderWithProviders(<BaseDateInput name="period" type="month" />);
    expect(screen.getByPlaceholderText("YYYY-MM")).toHaveAttribute("pattern");
  });

  it("works with a form registration", () => {
    const registration = { name: "start", onChange: vi.fn(), onBlur: vi.fn(), ref: vi.fn() };
    renderWithProviders(<BaseDateInput name="start" aria-label="Mulai" registration={registration} />);
    fireEvent.change(screen.getByLabelText("Mulai"), { target: { value: "2026-01-17" } });
    expect(registration.onChange).toHaveBeenCalled();
  });
});
