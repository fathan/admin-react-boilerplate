import { fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import UIChatAttachment, { type ChatAttachment } from ".";

const images: ChatAttachment[] = Array.from({ length: 6 }, (_, index) => ({
  type: "image",
  src: `/${index}.jpg`,
  alt: `Foto ${index + 1}`,
}));

describe("UIChatAttachment", () => {
  afterEach(() => vi.restoreAllMocks());

  it("shows four images at most and opens the clicked one", async () => {
    const onOpenImage = vi.fn();
    renderWithProviders(<UIChatAttachment attachments={images} onOpenImage={onOpenImage} />);

    expect(screen.getAllByRole("button")).toHaveLength(4);
    expect(screen.getByText("+2")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Buka gambar: Foto 3" }));
    expect(onOpenImage).toHaveBeenCalledWith(2);
  });

  it("offers a download only when the file has a url", () => {
    renderWithProviders(
      <UIChatAttachment
        attachments={[
          { type: "file", name: "a.pdf", url: "/a.pdf" },
          { type: "file", name: "b.pdf" },
        ]}
      />
    );

    expect(screen.getByRole("link", { name: "Unduh a.pdf" })).toHaveAttribute("download", "a.pdf");
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });

  it("plays and pauses a voice message, and explains a failure", async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => undefined);
    renderWithProviders(<UIChatAttachment attachments={[{ type: "audio", src: "/a.wav", duration: 65 }]} />);
    const audio = document.querySelector("audio")!;
    expect(screen.getByText("1:05")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Putar pesan suara" }));
    fireEvent.play(audio);
    await userEvent.click(screen.getByRole("button", { name: "Jeda pesan suara" }));
    expect(pause).toHaveBeenCalledTimes(1);

    fireEvent.pause(audio);
    play.mockRejectedValue(new Error("rusak"));
    await userEvent.click(screen.getByRole("button", { name: "Putar pesan suara" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("tidak bisa diputar");
  });
});
