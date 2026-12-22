import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { UseSignaturePadProps } from "@ark-ui/react/signature-pad";

import { renderWithProviders } from "@/test/test-utils";
import BaseSignaturePad from ".";

// jsdom tidak punya canvas dan pointer capture, jadi goresan dikirim lewat props hook-nya
const pad = vi.hoisted(() => ({ props: {} as { onDraw?: UseSignaturePadProps["onDraw"] } }));

vi.mock("@ark-ui/react/signature-pad", async (importOriginal) => {
  const original = await importOriginal<typeof import("@ark-ui/react/signature-pad")>();
  return {
    ...original,
    useSignaturePad: (props: UseSignaturePadProps) => {
      pad.props = props;
      return {
        ...original.useSignaturePad(props),
        getDataUrl: () => Promise.resolve(`data:${props.paths?.join("+")}`),
      };
    },
  };
});

const draw = (...paths: string[]) => act(() => pad.props.onDraw?.({ paths, currentPath: null }));

describe("BaseSignaturePad", () => {
  const onChange = vi.fn();
  beforeEach(() => onChange.mockClear());

  it("does not report a value before anything is drawn", () => {
    renderWithProviders(<BaseSignaturePad onChange={onChange} />);
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Hapus" })).toBeDisabled();
  });

  it("reports the image after each stroke, undo, and clear", async () => {
    renderWithProviders(<BaseSignaturePad onChange={onChange} />);

    draw("M1");
    await waitFor(() => expect(onChange).toHaveBeenLastCalledWith("data:M1"));
    draw("M1", "M2");
    await waitFor(() => expect(onChange).toHaveBeenLastCalledWith("data:M1+M2"));

    await userEvent.click(screen.getByRole("button", { name: "Urungkan" }));
    await waitFor(() => expect(onChange).toHaveBeenLastCalledWith("data:M1"));
    await userEvent.click(screen.getByRole("button", { name: "Hapus" }));
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it("shows the error", () => {
    renderWithProviders(<BaseSignaturePad error="Wajib diisi" />);
    expect(screen.getByText("Wajib diisi")).toBeInTheDocument();
  });
});
