import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { useForm } from "react-hook-form";
import { describe, it, expect, vi } from "vitest";

import { Provider as ChakraProvider } from "@/components/ui/provider";
import { AppDatePicker } from ".";

const renderPicker = (ui: React.ReactElement) =>
  render(<ChakraProvider>{ui}</ChakraProvider>);

/** Membuka kalender lewat tombol trigger */
const openCalendar = () => {
  fireEvent.click(screen.getByRole("button", { name: "Buka kalender" }));
};

describe("AppDatePicker", () => {
  it("shows label and placeholder", () => {
    renderPicker(<AppDatePicker label="Tanggal lahir" placeholder="Pilih tanggal" />);

    expect(screen.getByText("Tanggal lahir")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Pilih tanggal")).toBeInTheDocument();
  });

  it("shows the given Date in the input", () => {
    renderPicker(<AppDatePicker value={new Date(2026, 0, 10)} locale="en-US" />);

    expect(screen.getByRole("textbox")).toHaveValue("01/10/2026");
  });

  it("single: picking a day calls onChange with a Date", async () => {
    const onChange = vi.fn();
    renderPicker(
      <AppDatePicker value={new Date(2026, 0, 10)} onChange={onChange} locale="en-US" />,
    );

    openCalendar();
    fireEvent.click(await screen.findByText("15"));

    await waitFor(() => expect(onChange).toHaveBeenCalled());
    const picked = onChange.mock.calls[0]![0] as Date;
    expect(picked).toBeInstanceOf(Date);
    expect(picked.getFullYear()).toBe(2026);
    expect(picked.getMonth()).toBe(0);
    expect(picked.getDate()).toBe(15);
  });

  it("calls onBlur when the field is left, not while moving inside it", () => {
    const onBlur = vi.fn();
    renderPicker(<AppDatePicker onBlur={onBlur} />);
    const input = screen.getByRole("textbox");

    fireEvent.blur(input, { relatedTarget: screen.getByRole("button", { name: "Buka kalender" }) });
    expect(onBlur).not.toHaveBeenCalled();

    fireEvent.blur(input, { relatedTarget: document.body });
    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  it("does not call onBlur while browsing dates in the open calendar", async () => {
    const onBlur = vi.fn();
    renderPicker(<AppDatePicker defaultValue={new Date(2026, 0, 10)} onBlur={onBlur} locale="en-US" />);

    openCalendar();
    fireEvent.keyDown(await screen.findByRole("grid"), { key: "ArrowRight" });
    expect(onBlur).not.toHaveBeenCalled();
  });

  it("multiple: picking days calls onChange with an array of Dates", async () => {
    const onChange = vi.fn();
    renderPicker(
      <AppDatePicker selectionMode="multiple" value={[]} onChange={onChange} locale="en-US" />,
    );

    openCalendar();
    fireEvent.click(await screen.findByText("15"));

    await waitFor(() => expect(onChange).toHaveBeenCalled());
    const picked = onChange.mock.calls[0]![0] as Date[];
    expect(Array.isArray(picked)).toBe(true);
    expect(picked).toHaveLength(1);
  });

  it("min/max: days outside the range are disabled", async () => {
    renderPicker(
      <AppDatePicker
        value={new Date(2026, 0, 10)}
        min={new Date(2026, 0, 5)}
        max={new Date(2026, 0, 12)}
        locale="en-US"
      />,
    );

    openCalendar();
    const outside = await screen.findByLabelText(/January 20, 2026/);
    const inside = screen.getByLabelText(/January 7, 2026/);

    expect(outside).toHaveAttribute("data-disabled");
    expect(inside).not.toHaveAttribute("data-disabled");
  });

  it("isDateUnavailable: marks matching days as disabled", async () => {
    renderPicker(
      <AppDatePicker
        value={new Date(2026, 0, 10)}
        isDateUnavailable={(date) => date.getDate() === 15}
        locale="en-US"
      />,
    );

    openCalendar();
    const blocked = await screen.findByLabelText(/January 15, 2026/);

    expect(blocked).toHaveAttribute("data-disabled");
  });

  it("clear: calls onChange with null when controlled", async () => {
    const onChange = vi.fn();
    renderPicker(
      <AppDatePicker value={new Date(2026, 0, 10)} onChange={onChange} locale="en-US" />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Hapus tanggal" }));

    await waitFor(() => expect(onChange).toHaveBeenCalledWith(null));
  });

  it("multiple: shows every selected date, not only the first", () => {
    renderPicker(
      <AppDatePicker
        selectionMode="multiple"
        value={[new Date(2026, 0, 10), new Date(2026, 0, 12), new Date(2026, 0, 20)]}
        locale="en-US"
      />,
    );

    expect(screen.getByText(/01\/10\/2026/)).toHaveTextContent("01/10/2026, 01/12/2026, 01/20/2026");
  });

  it("range: shows start and end in two inputs", () => {
    renderPicker(
      <AppDatePicker
        selectionMode="range"
        value={[new Date(2026, 0, 10), new Date(2026, 0, 20)]}
        locale="en-US"
      />,
    );

    expect(screen.getByRole("textbox", { name: "Tanggal mulai" })).toHaveValue("01/10/2026");
    expect(screen.getByRole("textbox", { name: "Tanggal selesai" })).toHaveValue("01/20/2026");
  });

  it("monthYear: shows the month and year, and the input is read only", () => {
    renderPicker(
      <AppDatePicker pickerType="monthYear" value={new Date(2026, 11, 1)} locale="en-US" />,
    );

    const input = screen.getByRole("textbox");
    expect(input).toHaveValue("December 2026");
    expect(input).toHaveAttribute("readonly");
  });

  it("monthYear: picking a month returns the first day of that month", async () => {
    const onChange = vi.fn();
    renderPicker(
      <AppDatePicker
        pickerType="monthYear"
        value={new Date(2026, 11, 14)}
        onChange={onChange}
        locale="en-US"
      />,
    );

    openCalendar();
    fireEvent.click(await screen.findByText("Mar"));

    await waitFor(() => expect(onChange).toHaveBeenCalled());
    const picked = onChange.mock.calls[0]![0] as Date;
    expect(picked.getFullYear()).toBe(2026);
    expect(picked.getMonth()).toBe(2);
    expect(picked.getDate()).toBe(1);
  });

  it("clear: empties the input when uncontrolled", async () => {
    renderPicker(<AppDatePicker defaultValue={new Date(2026, 0, 10)} locale="en-US" />);

    fireEvent.click(screen.getByRole("button", { name: "Hapus tanggal" }));

    await waitFor(() => expect(screen.getByRole("textbox")).toHaveValue(""));
  });

  it("clear button: hidden when empty, shown when a value exists", () => {
    const { unmount } = renderPicker(<AppDatePicker locale="en-US" />);
    expect(screen.queryByRole("button", { name: "Hapus tanggal" })).not.toBeInTheDocument();
    unmount();

    renderPicker(<AppDatePicker value={new Date(2026, 0, 10)} locale="en-US" />);
    expect(screen.getByRole("button", { name: "Hapus tanggal" })).toBeInTheDocument();
  });

  it("disabled: the input cannot be edited", () => {
    renderPicker(<AppDatePicker isDisabled />);

    expect(screen.getByRole("textbox")).toBeDisabled();
  });

  it("error: marks the input as invalid and shows the message", () => {
    renderPicker(<AppDatePicker label="Tanggal" error="Wajib diisi" />);

    expect(screen.getByText("Wajib diisi")).toBeInTheDocument();
    expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
  });

  it("react-hook-form: uses control and shows the default value", () => {
    const Form = () => {
      const { control } = useForm({
        defaultValues: { tanggal: new Date(2026, 6, 4) },
      });
      return (
        <AppDatePicker name="tanggal" control={control} label="Tanggal" locale="en-US" />
      );
    };

    renderPicker(<Form />);

    expect(screen.getByRole("textbox")).toHaveValue("07/04/2026");
  });
});
