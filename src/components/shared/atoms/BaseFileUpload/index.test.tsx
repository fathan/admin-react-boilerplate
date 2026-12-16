import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useForm } from "react-hook-form";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import { BaseFileUpload, type BaseFileUploadProps } from ".";

const png = new File(["a"], "foto.png", { type: "image/png" });
const pdf = new File(["bb"], "kontrak.pdf", { type: "application/pdf" });
const txt = new File(["c"], "catatan.txt", { type: "text/plain" });

let currentValue: unknown;

const Harness = (props: Partial<BaseFileUploadProps>) => {
  const { control, reset, watch } = useForm<any>({ defaultValues: { files: undefined } });
  currentValue = watch("files");

  return (
    <>
      <BaseFileUpload name="files" control={control} {...props} />
      <button type="button" onClick={() => reset()}>
        Reset
      </button>
    </>
  );
};

const getInput = () => document.querySelector<HTMLInputElement>('input[type="file"]')!;
const getZone = () => screen.getByRole("button", { name: /seret/i });

const drop = (files: File[]) =>
  fireEvent.drop(getZone(), {
    dataTransfer: {
      files,
      items: files.map((file) => ({ kind: "file", type: file.type, getAsFile: () => file })),
      types: ["Files"],
    },
  });

describe("BaseFileUpload", () => {
  beforeEach(() => {
    currentValue = undefined;
    URL.createObjectURL = vi.fn(() => "blob:preview");
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("stores a File[] and lists the files when multiple", async () => {
    renderWithProviders(<Harness multiple />);

    await userEvent.upload(getInput(), [png, pdf]);

    expect(await screen.findByText("foto.png")).toBeInTheDocument();
    expect(screen.getByText("kontrak.pdf")).toBeInTheDocument();
    expect(currentValue).toEqual([png, pdf]);
  });

  it("stores a single File and replaces it on the next pick", async () => {
    renderWithProviders(<Harness />);

    await userEvent.upload(getInput(), png);
    await screen.findByText("foto.png");
    expect(currentValue).toBe(png);

    await userEvent.upload(getInput(), pdf);
    await screen.findByText("kontrak.pdf");
    expect(screen.queryByText("foto.png")).not.toBeInTheDocument();
    expect(currentValue).toBe(pdf);
  });

  it("adds dropped files to the existing ones without duplicates", async () => {
    renderWithProviders(<Harness multiple />);

    drop([png]);
    await screen.findByText("foto.png");
    drop([png, pdf]);
    await screen.findByText("kontrak.pdf");

    expect(currentValue).toEqual([png, pdf]);
  });

  it("rejects files outside `accept`, including extension-only tokens", async () => {
    renderWithProviders(<Harness multiple accept="image/*,.pdf" />);

    drop([txt, pdf]);

    expect(await screen.findByRole("alert")).toHaveTextContent("catatan.txt");
    expect(currentValue).toEqual([pdf]);
  });

  it("returns to the normal prompt after a rejected drop", async () => {
    renderWithProviders(<Harness multiple accept="image/*" />);

    drop([txt]);

    await screen.findByRole("alert");
    expect(screen.getByText("Pilih file")).toBeInTheDocument();
  });

  it("removes a file from the form value", async () => {
    renderWithProviders(<Harness multiple />);

    await userEvent.upload(getInput(), [png, pdf]);
    await userEvent.click(await screen.findByRole("button", { name: "Hapus foto.png" }));

    expect(screen.queryByText("foto.png")).not.toBeInTheDocument();
    expect(currentValue).toEqual([pdf]);
  });

  it("clears the value when the only single file is removed", async () => {
    renderWithProviders(<Harness />);

    await userEvent.upload(getInput(), png);
    await userEvent.click(await screen.findByRole("button", { name: "Hapus foto.png" }));

    expect(currentValue).toBeUndefined();
  });

  it("empties the list when the form is reset", async () => {
    renderWithProviders(<Harness multiple />);

    await userEvent.upload(getInput(), png);
    await screen.findByText("foto.png");
    await userEvent.click(screen.getByRole("button", { name: "Reset" }));

    await waitFor(() => expect(screen.queryByText("foto.png")).not.toBeInTheDocument());
  });

  it("shows image thumbnails only with showPreview and releases them", async () => {
    const { unmount } = renderWithProviders(<Harness multiple showPreview />);

    await userEvent.upload(getInput(), [png, pdf]);
    await screen.findByText("kontrak.pdf");

    await waitFor(() => expect(document.querySelectorAll("li img")).toHaveLength(1));
    unmount();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:preview");
  });
});
