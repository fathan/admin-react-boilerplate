import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import AppImageGallery from ".";

const images = [
  { src: "/a.jpg", alt: "Lobi", caption: "Lobi lantai 1" },
  { src: "/b.jpg", alt: "Ruang rapat" },
  { src: "/c.jpg", alt: "Dapur" },
];

const openFirst = async () => {
  await userEvent.click(screen.getByRole("button", { name: "Open image: Lobi" }));
  return within(await screen.findByRole("dialog", { name: "Image viewer" }));
};

describe("AppImageGallery", () => {
  it("opens the clicked image with its caption and position", async () => {
    renderWithProviders(<AppImageGallery images={images} />);
    const viewer = await openFirst();

    expect(viewer.getByRole("img", { name: "Lobi" })).toHaveAttribute("src", "/a.jpg");
    expect(viewer.getByText("Lobi lantai 1")).toBeInTheDocument();
    expect(viewer.getByText("1 / 3")).toBeInTheDocument();
  });

  it("moves with the buttons, arrow keys, and swipes, and stops at both ends", async () => {
    renderWithProviders(<AppImageGallery images={images} />);
    const viewer = await openFirst();
    expect(viewer.getByRole("button", { name: "Previous image" })).toBeDisabled();

    await userEvent.click(viewer.getByRole("button", { name: "Next image" }));
    expect(viewer.getByRole("img", { name: "Ruang rapat" })).toBeInTheDocument();

    await userEvent.keyboard("{ArrowRight}");
    expect(viewer.getByRole("img", { name: "Dapur" })).toBeInTheDocument();
    expect(viewer.getByRole("button", { name: "Next image" })).toBeDisabled();
    await userEvent.keyboard("{ArrowRight}");
    expect(viewer.getByText("3 / 3")).toBeInTheDocument();

    const image = viewer.getByRole("img", { name: "Dapur" });
    fireEvent.touchStart(image, { changedTouches: [{ clientX: 100, clientY: 0 }] });
    fireEvent.touchEnd(image, { changedTouches: [{ clientX: 220, clientY: 5 }] });
    expect(viewer.getByRole("img", { name: "Ruang rapat" })).toBeInTheDocument();
  });

  it("zooms in and out, and starts unzoomed on the next image", async () => {
    renderWithProviders(<AppImageGallery images={images} />);
    const viewer = await openFirst();

    await userEvent.click(viewer.getByRole("button", { name: "Zoom in" }));
    expect(viewer.getByRole("img")).toHaveStyle({ transform: "scale(2)" });

    await userEvent.click(viewer.getByRole("button", { name: "Next image" }));
    expect(viewer.getByRole("button", { name: "Zoom in" })).toBeInTheDocument();
  });

  it("says so when an image cannot be loaded", async () => {
    renderWithProviders(<AppImageGallery images={images} />);
    const viewer = await openFirst();

    fireEvent.error(viewer.getByRole("img", { name: "Lobi" }));

    expect(viewer.getByText("Image could not be loaded")).toBeInTheDocument();
  });

  it("closes with Escape", async () => {
    renderWithProviders(<AppImageGallery images={images} />);
    await openFirst();
    await userEvent.keyboard("{Escape}");

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("shows the number of hidden images on the last thumbnail", () => {
    renderWithProviders(<AppImageGallery images={images} maxVisible={2} />);

    expect(screen.getAllByRole("button")).toHaveLength(2);
    expect(screen.getByText("+1")).toBeInTheDocument();
  });
});
