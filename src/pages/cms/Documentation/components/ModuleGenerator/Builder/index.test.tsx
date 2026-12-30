import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, expect, it } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import CommandBuilder from ".";
import { readModules } from "./command";

const getCommand = () => within(screen.getByRole("region", { name: "Perintah" }));

const MODULES = readModules({
  a: '{ "command": "npm run make:module products name:text price:rupiah -- --id=number" }',
  b: '{ "command": "npm run make:module members name:text section=contact email:email -- --id=number" }',
});

beforeEach(() => {
  renderWithProviders(
    <MemoryRouter>
      <CommandBuilder modules={MODULES} />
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

it("adds a field to an existing module, without losing the other form", async () => {
  await userEvent.type(screen.getByLabelText("Nama modul*"), "orders");
  await userEvent.click(screen.getByRole("radio", { name: "Tambah field ke modul" }));
  expect(getCommand().getByRole("status")).toHaveTextContent("Pilih modulnya dulu");

  await userEvent.selectOptions(screen.getByLabelText("Modul yang ditambah*"), "products");
  expect(getCommand().getByRole("status")).toHaveTextContent("Tambahkan field");
  await userEvent.click(screen.getByRole("button", { name: "Tambah field" }));
  const field = within(screen.getByRole("group", { name: "Field 1" }));
  await userEvent.type(field.getByLabelText("Nama field*"), "price");
  expect(screen.getByRole("alert")).toHaveTextContent("kembar");
  await userEvent.clear(field.getByLabelText("Nama field*"));
  await userEvent.type(field.getByLabelText("Nama field*"), "weight");
  await userEvent.selectOptions(field.getByLabelText("Tipe"), "number");
  await userEvent.selectOptions(screen.getByLabelText("Letak"), "name");

  expect(screen.getByRole("region", { name: "Perintah" })).toHaveTextContent(
    "npm run add:field products weight:number -- --after=name"
  );
  const order = within(screen.getByRole("figure")).getAllByRole("listitem").map((item) => item.textContent);
  expect(order).toEqual(["name", "weight (baru)", "price"]);

  await userEvent.click(screen.getByRole("radio", { name: "Modul baru" }));
  expect(screen.getByLabelText("Nama modul*")).toHaveValue("orders");
});

it("inserts a field between two others, ready to be named", async () => {
  await userEvent.click(screen.getByRole("button", { name: "Karyawan" }));
  await userEvent.click(screen.getByRole("button", { name: "Sisipkan field setelah Field 1" }));
  await userEvent.keyboard("nickname");

  expect(within(screen.getByRole("group", { name: "Field 2" })).getByLabelText("Nama field*")).toHaveValue("nickname");
  expect(document.body).toHaveTextContent("name:text nickname:text employee_number:text:unique");

  // Setelah field terakhir cukup tombol yang selalu terlihat
  const count = screen.getAllByRole("group", { name: /^Field \d+$/ }).length;
  expect(screen.queryByRole("button", { name: `Sisipkan field setelah Field ${count}` })).not.toBeInTheDocument();
});

it("offers detail tabs once there is a section, without needing a new field", async () => {
  await userEvent.click(screen.getByRole("radio", { name: "Tambah field ke modul" }));
  await userEvent.selectOptions(screen.getByLabelText("Modul yang ditambah*"), "products");
  expect(screen.queryByRole("radio", { name: "Tab yang bisa diklik" })).not.toBeInTheDocument();

  await userEvent.selectOptions(screen.getByLabelText("Modul yang ditambah*"), "members");
  await userEvent.click(screen.getByRole("radio", { name: "Tab yang bisa diklik" }));
  expect(screen.getByRole("region", { name: "Perintah" })).toHaveTextContent("npm run add:field members -- --detail=tabs");
});
