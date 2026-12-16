import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { renderWithProviders } from "@/test/test-utils";
import AppImportDialog, { type AppImportDialogProps } from ".";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Email is not valid"),
});
type Props = AppImportDialogProps<z.infer<typeof schema>>;

const open = (props: Partial<Props> = {}) => {
  const onImport = vi.fn<Props["onImport"]>().mockResolvedValue([]);

  renderWithProviders(
    <AppImportDialog
      open
      onOpenChange={vi.fn()}
      title="Import people"
      columns={[
        { key: "name", header: "Name", example: "Andi" },
        { key: "email", header: "Email", example: "andi@example.com" },
      ]}
      schema={schema}
      uniqueKey="email"
      onImport={onImport}
      {...props}
    />
  );
  return onImport;
};

const choose = (csv: string) =>
  userEvent.upload(
    document.querySelector<HTMLInputElement>('input[type="file"]')!,
    new File([csv], "data.csv", { type: "text/csv" })
  );

describe("AppImportDialog", () => {
  it("previews the rows and imports only the valid ones", async () => {
    const onImport = open();
    await choose("email,NAME\nandi@example.com,Andi\nsalah,Budi\n\nciti@example.com,\ndewi@example.com,Dewi\n");

    expect(await screen.findByText("2 ready to import")).toBeInTheDocument();
    expect(screen.getByText("2 with errors")).toBeInTheDocument();
    const broken = screen.getByRole("row", { name: /Budi/ });
    expect(within(broken).getByText("Email is not valid")).toBeInTheDocument();
    // Nomor baris sama dengan di Excel, termasuk judul kolom dan baris kosong
    expect(screen.getByRole("row", { name: /^5 / })).toHaveTextContent("citi@example.com");

    await userEvent.click(screen.getByRole("button", { name: "Import 2 rows" }));

    expect(onImport.mock.calls[0]![0]).toEqual([
      { rowNumber: 2, data: { name: "Andi", email: "andi@example.com" } },
      { rowNumber: 6, data: { name: "Dewi", email: "dewi@example.com" } },
    ]);
    expect(await screen.findByText("2 rows imported")).toBeInTheDocument();
  });

  it("flags rows that repeat a unique value", async () => {
    open();
    await choose("Name,Email\nAndi,andi@example.com\nAndi Dua,ANDI@example.com\n");

    expect(await screen.findByText("Same as row 2")).toBeInTheDocument();
    expect(screen.getByText("1 ready to import")).toBeInTheDocument();
  });

  it("explains which columns are missing", async () => {
    open();
    await choose("Nama,Email\nAndi,andi@example.com\n");

    expect(await screen.findByRole("alert")).toHaveTextContent("Missing columns: Name");
  });

  it("refuses files with too many rows or no rows", async () => {
    open({ maxRows: 1 });
    await choose("Name,Email\nA,a@example.com\nB,b@example.com\n");
    expect(await screen.findByRole("alert")).toHaveTextContent("2 rows");

    await choose("Name,Email\n");
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("no data"));
  });

  it("hides secret columns in the preview", async () => {
    open({
      columns: [
        { key: "name", header: "Name", isSecret: true },
        { key: "email", header: "Email" },
      ],
    });
    await choose("Name,Email\nrahasia,a@example.com\n");

    await screen.findByText("1 ready to import");
    expect(screen.queryByText("rahasia")).not.toBeInTheDocument();
  });

  it("lists the rows refused by the server", async () => {
    open({ onImport: async () => [{ rowNumber: 2, message: "Email already used" }] });
    await choose("Name,Email\nAndi,andi@example.com\nBudi,budi@example.com\n");
    await userEvent.click(await screen.findByRole("button", { name: "Import 2 rows" }));

    expect(await screen.findByText("1 row imported")).toBeInTheDocument();
    expect(screen.getByText("Row 2: Email already used")).toBeInTheDocument();
  });

  it("keeps the preview when the import itself fails, so it can be tried again", async () => {
    open({ onImport: () => Promise.reject({ message: "Server sedang bermasalah", status: 500 }) });
    await choose("Name,Email\nAndi,andi@example.com\n");
    await userEvent.click(await screen.findByRole("button", { name: "Import 1 row" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Server sedang bermasalah");
    expect(screen.getByRole("button", { name: "Import 1 row" })).toBeEnabled();
  });
});
