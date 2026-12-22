import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import { createColumns } from "@/types/createColumns";
import AppDataTable from ".";

interface Row {
  id: number;
  name: string;
}

const columns = createColumns<Row>({ id: { header: "ID" }, name: { header: "Name" } });
const rows = Array.from({ length: 10 }, (_, index) => ({ id: index + 1, name: `Row ${index + 1}` }));

const { savePdf } = vi.hoisted(() => ({ savePdf: vi.fn() }));
vi.mock("jspdf", () => ({ jsPDF: class { save = savePdf } }));
vi.mock("jspdf-autotable", () => ({ default: vi.fn() }));

describe("AppDataTable export", () => {
  it("saves a PDF with the given file name", async () => {
    renderWithProviders(
      <AppDataTable data={rows} columns={columns} rowKey="id" searchable exportPdf exportFilename="users.pdf" />
    );

    await userEvent.click(screen.getByRole("button", { name: /export/i }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "PDF" }));

    await waitFor(() => expect(savePdf).toHaveBeenCalledWith("users.pdf"));
  });
});

describe("AppDataTable sorting", () => {
  it("sorts from the column header with the keyboard", async () => {
    renderWithProviders(<AppDataTable data={rows} columns={columns} rowKey="id" sortable />);
    const firstRow = () => screen.getAllByRole("row")[1]!;
    expect(within(firstRow()).getByText("Row 1")).toBeInTheDocument();

    screen.getByRole("button", { name: "ID" }).focus();
    await userEvent.keyboard("{Enter}");

    await waitFor(() => expect(firstRow()).toHaveTextContent("Row 10"));
  });
});

describe("AppDataTable (server side)", () => {
  it("goes back to the first page when the search changes", async () => {
    const onParamsChange = vi.fn();
    renderWithProviders(
      <AppDataTable
        data={rows}
        columns={columns}
        rowKey="id"
        serverSide
        totalRows={50}
        pagination
        searchable
        searchPlaceholder="Search"
        onParamsChange={onParamsChange}
      />
    );

    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    await waitFor(() => expect(onParamsChange).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 })));

    await userEvent.type(screen.getByPlaceholderText("Search"), "a");
    await waitFor(() =>
      expect(onParamsChange).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1, search: "a" }))
    );
  });

  it("moves to the last page that still exists after rows are deleted", async () => {
    const onParamsChange = vi.fn();
    const Table = () => {
      const [totalRows, setTotalRows] = useState(11);
      return (
        <>
          <button onClick={() => setTotalRows(10)}>Delete last row</button>
          <AppDataTable
            data={rows}
            columns={columns}
            rowKey="id"
            serverSide
            totalRows={totalRows}
            pagination
            onParamsChange={onParamsChange}
          />
        </>
      );
    };
    renderWithProviders(<Table />);

    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    await waitFor(() => expect(onParamsChange).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 })));

    await userEvent.click(screen.getByText("Delete last row"));
    await waitFor(() => expect(onParamsChange).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1 })));
  });

  it("sends active filters, starting from the first page, and can clear them", async () => {
    const onParamsChange = vi.fn();
    renderWithProviders(
      <AppDataTable
        data={rows}
        columns={columns}
        rowKey="id"
        serverSide
        totalRows={50}
        pagination
        filters={[{ key: "role", label: "Role", type: "select", options: [{ label: "Admin", value: "admin" }] }]}
        onParamsChange={onParamsChange}
      />
    );
    await userEvent.click(screen.getByRole("button", { name: "Next page" }));

    await userEvent.click(screen.getByRole("button", { name: "Filter" }));
    await userEvent.selectOptions(await screen.findByLabelText("Role"), "admin");
    await waitFor(() =>
      expect(onParamsChange).toHaveBeenLastCalledWith(
        expect.objectContaining({ page: 1, filters: { role: "admin" } })
      )
    );

    await userEvent.click(screen.getByRole("button", { name: "Remove filter Role: Admin" }));
    await waitFor(() =>
      expect(onParamsChange).toHaveBeenLastCalledWith(expect.objectContaining({ filters: undefined }))
    );
  });

  it("filters rows in the browser when it is not server side", async () => {
    renderWithProviders(
      <AppDataTable
        data={rows}
        columns={columns}
        rowKey="id"
        pagination
        filters={[{ key: "name", label: "Name", type: "select", options: [{ label: "Row 3", value: "Row 3" }] }]}
      />
    );

    await userEvent.click(screen.getByRole("button", { name: "Filter" }));
    await userEvent.selectOptions(await screen.findByLabelText("Name"), "Row 3");

    expect(screen.getByRole("cell", { name: "Row 3" })).toBeInTheDocument();
    expect(screen.queryByRole("cell", { name: "Row 4" })).not.toBeInTheDocument();
  });

  describe("bulk actions", () => {
    const pages = [rows.slice(0, 5), rows.slice(5, 10)];

    const ServerTable = ({ onClick }: { onClick: (selected: Row[], clear: () => void) => void }) => {
      const [page, setPage] = useState(1);
      return (
        <AppDataTable
          data={pages[page - 1]}
          columns={columns}
          rowKey="id"
          serverSide
          totalRows={10}
          pagination
          defaultPageSize={5}
          searchable
          searchPlaceholder="Search"
          isRowSelectable={(row) => row.id !== 2}
          bulkActions={[{ label: "Delete", onClick }]}
          onParamsChange={(params) => setPage(params.page)}
        />
      );
    };

    const checkboxOf = (name: string) =>
      within(screen.getByRole("cell", { name }).closest("tr")!).getByRole("checkbox");

    it("passes rows selected on every page, then clears the selection", async () => {
      const onClick = vi.fn();
      renderWithProviders(<ServerTable onClick={onClick} />);
      expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();

      await userEvent.click(checkboxOf("Row 1"));
      await userEvent.click(screen.getByRole("button", { name: "Next page" }));
      await screen.findByRole("cell", { name: "Row 7" });
      await userEvent.click(checkboxOf("Row 7"));

      expect(screen.getByText("2 selected")).toBeInTheDocument();
      await userEvent.click(screen.getByRole("button", { name: "Delete" }));

      const [selected, clear] = onClick.mock.calls[0]!;
      expect(selected).toEqual([rows[0], rows[6]]);

      act(() => clear());
      expect(screen.queryByText(/selected/)).not.toBeInTheDocument();
    });

    it("leaves out rows that may not be selected", async () => {
      renderWithProviders(<ServerTable onClick={vi.fn()} />);

      expect(checkboxOf("Row 2")).toBeDisabled();
      await userEvent.click(screen.getByRole("checkbox", { name: "Select all rows" }));

      expect(screen.getByText("4 selected")).toBeInTheDocument();
    });

    it("drops the selection when the search changes, so hidden rows are never affected", async () => {
      renderWithProviders(<ServerTable onClick={vi.fn()} />);
      await userEvent.click(checkboxOf("Row 1"));

      await userEvent.type(screen.getByPlaceholderText("Search"), "x");

      await waitFor(() => expect(screen.queryByText("1 selected")).not.toBeInTheDocument());
    });
  });

  it("labels the actions column for screen readers", () => {
    renderWithProviders(
      <AppDataTable
        data={rows}
        columns={columns}
        rowKey="id"
        rowActions={[{ label: "Edit", onClick: vi.fn() }]}
      />
    );

    expect(screen.getByRole("columnheader", { name: "Actions" })).toBeInTheDocument();
  });

  it("shows a failed request as an error with a retry button, not as empty data", async () => {
    const onRetry = vi.fn();
    renderWithProviders(
      <AppDataTable
        data={[]}
        columns={columns}
        rowKey="id"
        error={{ message: "Server sedang bermasalah", status: 500 }}
        onRetry={onRetry}
      />
    );

    expect(screen.getByText("Server sedang bermasalah")).toBeInTheDocument();
    expect(screen.queryByText("No data available")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
