import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import UIImageCropper from ".";

// jsdom tidak punya canvas, jadi hasil potongnya ditiru
const getCroppedImage = vi.hoisted(() => vi.fn());

vi.mock("@ark-ui/react/image-cropper", async (importOriginal) => {
  const original = await importOriginal<typeof import("@ark-ui/react/image-cropper")>();
  return {
    ...original,
    useImageCropper: (props: object) => ({ ...original.useImageCropper(props), getCroppedImage }),
  };
});

const getImage = () => document.querySelector("img") as HTMLImageElement;

describe("UIImageCropper", () => {
  beforeEach(() => getCroppedImage.mockReset());

  it("returns the cropped image once the source is loaded", async () => {
    const result = new Blob(["x"], { type: "image/webp" });
    getCroppedImage.mockResolvedValue(result);
    const onCrop = vi.fn();
    renderWithProviders(<UIImageCropper src="/foto.jpg" outputType="image/webp" onCrop={onCrop} />);

    const button = screen.getByRole("button", { name: "Potong gambar" });
    expect(button).toBeDisabled();
    fireEvent.load(getImage());
    await userEvent.click(button);

    await waitFor(() => expect(onCrop).toHaveBeenCalledWith(result));
    expect(getCroppedImage).toHaveBeenCalledWith(expect.objectContaining({ type: "image/webp", quality: 0.9 }));
  });

  it("explains when cropping fails", async () => {
    getCroppedImage.mockResolvedValue(null);
    const onCrop = vi.fn();
    renderWithProviders(<UIImageCropper src="/foto.jpg" onCrop={onCrop} />);
    fireEvent.load(getImage());
    await userEvent.click(screen.getByRole("button", { name: "Potong gambar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("gagal diproses");
    expect(onCrop).not.toHaveBeenCalled();
  });

  it("explains when the image cannot be opened", () => {
    renderWithProviders(<UIImageCropper src="/rusak.jpg" onCrop={vi.fn()} />);
    fireEvent.error(getImage());
    expect(screen.getByRole("alert")).toHaveTextContent("tidak bisa dibuka");
  });
});
