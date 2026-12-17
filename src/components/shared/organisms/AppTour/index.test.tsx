import { useState } from "react";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import AppTour, { type AppTourProps, type AppTourStep } from ".";

const STEPS: AppTourStep[] = [
  { id: "welcome", title: "Selamat datang", description: "Kenali halaman ini" },
  { id: "save", target: "#save", title: "Simpan", description: "Klik untuk menyimpan" },
];

const Demo = ({ onClose, ...props }: Partial<AppTourProps>) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)}>
        Mulai tour
      </button>
      <button type="button" id="save">
        Tombol simpan
      </button>
      <AppTour
        steps={STEPS}
        {...props}
        isOpen={isOpen}
        onClose={(reason) => {
          setIsOpen(false);
          onClose?.(reason);
        }}
      />
    </>
  );
};

const start = async (props: Partial<AppTourProps> = {}) => {
  const user = userEvent.setup();
  renderWithProviders(<Demo {...props} />);
  await user.click(screen.getByRole("button", { name: "Mulai tour" }));
  await screen.findByText("Selamat datang");
  return user;
};

describe("AppTour", () => {
  it("shows nothing until it is opened", () => {
    renderWithProviders(<Demo />);

    expect(screen.queryByText("Selamat datang")).not.toBeInTheDocument();
  });

  it("moves forward and back through the steps", async () => {
    const user = await start();
    expect(screen.getByText("1 dari 2")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Kembali" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Lanjut" }));
    expect(await screen.findByText("Klik untuk menyimpan")).toBeInTheDocument();
    expect(screen.getByText("2 dari 2")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Kembali" }));
    expect(await screen.findByText("Kenali halaman ini")).toBeInTheDocument();
  });

  it("reports that it was completed after the last step, and can start again", async () => {
    const onClose = vi.fn();
    const user = await start({ onClose });

    await user.click(screen.getByRole("button", { name: "Lanjut" }));
    await user.click(await screen.findByRole("button", { name: "Selesai" }));

    await waitFor(() => expect(screen.queryByText("Klik untuk menyimpan")).not.toBeInTheDocument());
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledWith("completed");

    await user.click(screen.getByRole("button", { name: "Mulai tour" }));
    expect(await screen.findByText("Selamat datang")).toBeInTheDocument();
  });

  it("reports that it was dismissed when closed early", async () => {
    const onClose = vi.fn();
    const user = await start({ onClose });

    await user.click(screen.getByRole("button", { name: "Tutup tour" }));

    await waitFor(() => expect(onClose).toHaveBeenCalledWith("dismissed"));
  });

  it("reports step changes", async () => {
    const onStepChange = vi.fn();
    const user = await start({ onStepChange });

    await user.click(screen.getByRole("button", { name: "Lanjut" }));

    await waitFor(() => expect(onStepChange).toHaveBeenLastCalledWith("save", 1));
  });

  it("uses custom button labels", async () => {
    await start({ labels: { next: "Next", progress: (current, total) => `${current}/${total}` } });

    expect(screen.getByRole("button", { name: "Next" })).toBeInTheDocument();
    expect(screen.getByText("1/2")).toBeInTheDocument();
  });
});
