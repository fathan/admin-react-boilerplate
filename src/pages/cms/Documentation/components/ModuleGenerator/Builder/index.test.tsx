import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, expect, it } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import CommandBuilder from ".";

const getCommand = () => within(screen.getByRole("region", { name: "Perintah" }));

beforeEach(() => {
  renderWithProviders(
    <MemoryRouter>
      <CommandBuilder />
    </MemoryRouter>
  );
});

it("builds the command step by step, and hides it while something is wrong", async () => {
  expect(getCommand().getByRole("status")).toHaveTextContent("Isi nama modulnya dulu");
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();

  await userEvent.type(screen.getByLabelText("Nama modul*"), "Blog Posts");
  expect(screen.getByRole("region", { name: "Perintah" })).toHaveTextContent("npm run make:module blog-posts");

  await userEvent.click(screen.getByRole("button", { name: "Tambah field" }));
  expect(getCommand().getByRole("status")).toHaveTextContent("setelah isian yang ditandai diperbaiki");
  const [first] = screen.getAllByLabelText("Nama field*");
  await userEvent.type(first!, "title");
  await userEvent.click(screen.getByRole("button", { name: "Tambah field" }));

  const second = within(screen.getByRole("group", { name: "Field 2" }));
  await userEvent.type(second.getByLabelText("Nama field*"), "status");
  await userEvent.selectOptions(second.getByLabelText("Tipe"), "select");
  expect(second.getByRole("alert")).toHaveTextContent("Isi pilihannya");
  await userEvent.type(second.getByLabelText("Pilihan*"), "draft, done");
  await userEvent.click(second.getByLabelText("Boleh kosong"));
  await userEvent.type(screen.getByLabelText("Jadikan tab di modul"), "projects");

  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  expect(document.body).toHaveTextContent(
    "npm run make:module blog-posts title:text status:select:draft/done:optional -- --parent=projects"
  );
  expect(screen.getByLabelText("Folder grup")).toBeDisabled();
});

it("starts from an example, moves and removes fields, and can be emptied", async () => {
  await userEvent.click(screen.getByRole("button", { name: "Karyawan" }));
  expect(document.body).toHaveTextContent("name:text employee_number:text:unique department:select:finance/marketing/it");

  await userEvent.click(screen.getByRole("button", { name: "Turunkan Field 2" }));
  expect(document.body).toHaveTextContent("name:text department:select:finance/marketing/it employee_number:text:unique");
  await userEvent.click(screen.getByRole("button", { name: "Hapus Field 2" }));
  expect(document.body).toHaveTextContent("name:text employee_number:text:unique joined_at:date");
  expect(screen.getByRole("button", { name: "Hapus Field 1" })).toBeDisabled();

  await userEvent.click(screen.getByRole("button", { name: "Kosongkan" }));
  expect(screen.queryByRole("group", { name: /^Field/ })).not.toBeInTheDocument();
});
