import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import AppCommentThread, { type CommentData } from ".";

const rani = { id: "rani", name: "Rani" };
const dimas = { id: "dimas", name: "Dimas" };

const comments: CommentData[] = [
  {
    id: "1",
    author: dimas,
    content: "Komentar Dimas",
    createdAt: "2026-01-01T00:00:00Z",
    replies: [{ id: "2", author: rani, content: "Balasan Rani", createdAt: "2026-01-02T00:00:00Z" }],
  },
];

const setup = () => {
  const handlers = { onAdd: vi.fn(), onEdit: vi.fn(), onDelete: vi.fn() };
  renderWithProviders(<AppCommentThread comments={comments} currentUser={rani} {...handlers} />);
  return handlers;
};

describe("AppCommentThread", () => {
  it("counts replies and only lets authors change their own comments", () => {
    setup();
    expect(screen.getByRole("heading", { name: "Komentar (2)" })).toBeInTheDocument();

    const other = screen.getByRole("article", { name: "Komentar Dimas" });
    const own = screen.getByRole("article", { name: "Komentar Rani" });
    expect(within(other).queryByRole("button", { name: "Edit" })).not.toBeInTheDocument();
    expect(within(own).getByRole("button", { name: "Edit" })).toBeInTheDocument();
    expect(within(own).queryByRole("button", { name: "Balas" })).not.toBeInTheDocument();
  });

  it("replies to the parent comment", async () => {
    const { onAdd } = setup();
    await userEvent.click(screen.getByRole("button", { name: "Balas" }));
    await userEvent.type(screen.getByLabelText("Balas Dimas"), "Siap{Control>}{Enter}{/Control}");

    expect(onAdd).toHaveBeenCalledWith("Siap", "1");
    await waitFor(() => expect(screen.queryByLabelText("Balas Dimas")).not.toBeInTheDocument());
  });

  it("edits a comment", async () => {
    const { onEdit } = setup();
    await userEvent.click(screen.getByRole("button", { name: "Edit" }));
    await userEvent.type(screen.getByLabelText("Edit komentar"), " baru");
    await userEvent.click(screen.getByRole("button", { name: "Simpan" }));
    expect(onEdit).toHaveBeenCalledWith("2", "Balasan Rani baru");
  });

  it("deletes only after confirmation", async () => {
    const { onDelete } = setup();
    await userEvent.click(screen.getByRole("button", { name: "Hapus" }));
    expect(onDelete).not.toHaveBeenCalled();

    const dialog = await screen.findByRole("dialog");
    await userEvent.click(within(dialog).getByRole("button", { name: "Hapus" }));
    expect(onDelete).toHaveBeenCalledWith("2");
  });

  it("is read-only without callbacks", () => {
    renderWithProviders(<AppCommentThread comments={comments} currentUser={rani} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });
});
