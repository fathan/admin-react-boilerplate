import {
  ColumnFiltersState,
  ColumnPinningState,
  ExpandedState,
  PaginationState,
  RowSelectionState,
  SortingState,
  VisibilityState,
  getCoreRowModel,
  getExpandedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";


import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppDataTableProps, DataTableColumnDef, TableFilterValues } from "@/types/datatable.types";
import { getFilterFields, matchesFilters } from "@/utils/table-filter.utils";

/** Satu array yang tetap: array baru di setiap render membuat tabel client-side terus kembali ke halaman pertama. */
const NO_DATA: never[] = [];

export function useDataTable<TData extends object>({
  data: allData = NO_DATA,
  columns,
  rowKey,
  searchable,
  sortable,
  pagination,
  defaultPageSize = 10,
  selectable,
  multiSelect: isMultiSelect,
  bulkActions = [],
  isRowSelectable,
  expandable,
  serverSide,
  totalRows,
  onParamsChange,
  onRowSelect,
  filters = [],
  initialSorting = [],
  initialColumnVisibility = {},
  initialSearch = "",
}: AppDataTableProps<TData>) {
  const multiSelect = isMultiSelect || bulkActions.length > 0;

  /** ── State ────────────────────────────────────────────────────────────────── */
  const [globalFilter, setGlobalFilter] = useState(initialSearch);
  const [filterValues, setFilterValues] = useState<TableFilterValues>({});
  const [sorting, setSorting] = useState<SortingState>(initialSorting);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(initialColumnVisibility);
  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>({});
  /**
   * Baris terpilih beserta datanya. Datanya ikut disimpan karena di mode server-side,
   * baris dari halaman lain sudah tidak ada di `data`.
   */
  const [selectedRows, setSelectedRows] = useState<Record<string, TData>>({});
  const rowSelection = useMemo<RowSelectionState>(
    () => Object.fromEntries(Object.keys(selectedRows).map((id) => [id, true])),
    [selectedRows]
  );
  const clearSelection = useCallback(() => setSelectedRows({}), []);
  const [expanded, setExpanded] = useState<ExpandedState>({});
  const [pagination_, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: defaultPageSize,
  });

  /**
   * Hasil pencarian dan filter baru selalu dimulai dari halaman pertama. Pilihan baris
   * dikosongkan, supaya aksi massal tidak mengenai baris yang sudah tidak terlihat.
   */
  const startNewResult = useCallback(() => {
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    clearSelection();
  }, [clearSelection]);

  const handleGlobalFilterChange = useCallback(
    (value: string) => {
      setGlobalFilter(value);
      startNewResult();
    },
    [startNewResult]
  );

  /** Filter. Nilai kosong berarti filter dihapus */
  const hasActiveFilters = Object.keys(filterValues).length > 0;

  const updateFilters = (values: TableFilterValues) => {
    setFilterValues(values);
    startNewResult();
  };

  const setFilter = (key: string, value: string) => {
    const { [key]: _removed, ...others } = filterValues;
    updateFilters(value ? { ...others, [key]: value } : others);
  };

  const data = useMemo(
    () =>
      serverSide || !hasActiveFilters
        ? allData
        : allData.filter((row) => matchesFilters(row, filters, filterValues)),
    [allData, serverSide, hasActiveFilters, filters, filterValues]
  );

  /** Pindah ke halaman terakhir yang masih ada, mis. setelah baris terakhir dihapus */
  useEffect(() => {
    if (!serverSide || !totalRows) return;

    const lastPageIndex = Math.ceil(totalRows / pagination_.pageSize) - 1;
    if (pagination_.pageIndex > lastPageIndex) {
      setPagination((prev) => ({ ...prev, pageIndex: lastPageIndex }));
    }
  }, [serverSide, totalRows, pagination_.pageIndex, pagination_.pageSize]);

  /** Debounce search untuk server-side */
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout>>();

  /** ── Build columns dengan checkbox & expand ───────────────────────────────── */
  const builtColumns = useMemo(() => {
    const result: DataTableColumnDef<TData>[] = [];

    /** Expand column */
    if (expandable) {
      result.push({
        id: "__expand__",
        header: () => null,
        size: 48,
        enableSorting: false,
        hideFromToggle: true,
        cell: ({ row }) =>
          row.getCanExpand() ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                row.toggleExpanded();
              }}
              className="flex items-center justify-center w-7 h-7 rounded-md transition-colors hover:bg-gray-100 dark:hover:bg-white/10"
              aria-label={row.getIsExpanded() ? "Collapse row" : "Expand row"}
            >
              <svg
                className={`w-4 h-4 text-gray-500 dark:text-gray-400 transition-transform duration-200 ${
                  row.getIsExpanded() ? "rotate-90" : ""
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          ) : null,
      });
    }

    /** Checkbox column */
    if (multiSelect) {
      result.push({
        id: "__select__",
        size: 28,
        enableSorting: false,
        hideFromToggle: true,
        header: ({ table }) => (
          <input
            type="checkbox"
            checked={table.getIsAllPageRowsSelected()}
            ref={(el) => {
              if (el) el.indeterminate = table.getIsSomePageRowsSelected();
            }}
            onChange={table.getToggleAllPageRowsSelectedHandler()}
            className="w-4 h-4 rounded border-gray-300 dark:border-white/20 text-primary-600 dark:text-primary-400 cursor-pointer"
            aria-label="Select all rows"
          />
        ),
        cell: ({ row }) => (
          <input
            type="checkbox"
            checked={row.getIsSelected()}
            disabled={!row.getCanSelect()}
            onChange={row.getToggleSelectedHandler()}
            onClick={(e) => e.stopPropagation()}
            className="w-4 h-4 rounded border-gray-300 dark:border-white/20 text-primary-600 dark:text-primary-400 cursor-pointer disabled:opacity-40"
            aria-label="Select row"
          />
        ),
      });
    } else if (selectable) {
      result.push({
        id: "__select__",
        size: 28,
        enableSorting: false,
        hideFromToggle: true,
        header: () => null,
        cell: ({ row }) => (
          <input
            type="radio"
            checked={row.getIsSelected()}
            onChange={() => {
              setSelectedRows({ [row.id]: row.original });
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-4 h-4 border-gray-300 dark:border-white/20 text-primary-600 dark:text-primary-400 cursor-pointer"
            aria-label="Select row"
          />
        ),
      });
    }

    return [...result, ...columns];
  }, [columns, expandable, multiSelect, selectable]);

  /** ── TanStack Table instance ──────────────────────────────────────────────── */
  const table = useReactTable<TData>({
    data,
    columns: builtColumns,
    state: {
      globalFilter,
      sorting,
      columnFilters,
      columnVisibility,
      columnPinning,
      rowSelection,
      expanded,
      pagination: pagination_,
    },
    // Untuk server-side: nonaktifkan processing di client
    manualPagination: serverSide,
    manualSorting: serverSide,
    manualFiltering: serverSide,
    pageCount: serverSide && totalRows != null
      ? Math.ceil(totalRows / pagination_.pageSize)
      : undefined,
    getRowId: (row) => String(row[rowKey]),
    getRowCanExpand: () => !!expandable,
    enableRowSelection: (row) =>
      !!(multiSelect || selectable) && (isRowSelectable?.(row.original) ?? true),
    enableMultiRowSelection: multiSelect,
    onGlobalFilterChange: handleGlobalFilterChange,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnPinningChange: setColumnPinning,
    onRowSelectionChange: (updater) => {
      const next = typeof updater === "function" ? updater(rowSelection) : updater;
      const rowsById = new Map(data.map((row) => [String(row[rowKey]), row]));

      setSelectedRows((prev) =>
        Object.fromEntries(
          Object.keys(next)
            .filter((id) => next[id])
            .map((id) => [id, prev[id] ?? rowsById.get(id)!])
        )
      );
    },
    onExpandedChange: setExpanded,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: sortable && !serverSide ? getSortedRowModel() : undefined,
    getFilteredRowModel: searchable && !serverSide ? getFilteredRowModel() : undefined,
    getPaginationRowModel: pagination && !serverSide ? getPaginationRowModel() : undefined,
    getExpandedRowModel: expandable ? getExpandedRowModel() : undefined,
  });

  /** ── Notify parent saat row selection berubah ─────────────────────────────── */
  useEffect(() => {
    if (!onRowSelect) return;
    onRowSelect(Object.values(selectedRows));
  }, [selectedRows]);

  /** ── Server-side: notify parent saat params berubah ──────────────────────── */
  useEffect(() => {
    if (!serverSide || !onParamsChange) return;

    clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = setTimeout(() => {
      onParamsChange({
        page: pagination_.pageIndex + 1,
        pageSize: pagination_.pageSize,
        search: globalFilter,
        sorting,
        filters: hasActiveFilters ? filterValues : undefined,
      });
    }, 300);

    return () => clearTimeout(searchDebounceRef.current);
  }, [pagination_.pageIndex, pagination_.pageSize, globalFilter, sorting, filterValues, serverSide]);

  /** ── Export CSV ───────────────────────────────────────────────────────────── */
  const exportCsv = useCallback(
    (filename = "document.csv") => {
      const visibleColumns = table
        .getAllColumns()
        .filter(
          (col) =>
            col.getIsVisible() &&
            !["__select__", "__expand__", "__actions__"].includes(col.id)
        );

      const headers = visibleColumns
        .map((col) => {
          const header = col.columnDef.header;
          return typeof header === "string" ? header : col.id;
        })
        .join(",");

      const rows = table.getFilteredRowModel().rows.map((row) =>
        visibleColumns
          .map((col) => {
            const cell = row
              .getAllCells()
              .find((c) => c.column.id === col.id);
            const val = cell?.getValue();
            const str = val == null ? "" : String(val);
            return str.includes(",") ? `"${str}"` : str;
          })
          .join(",")
      );

      const csv = [headers, ...rows].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);
    },
    [table]
  );

  /** ── Export Pdf ───────────────────────────────────────────────────────── */
  const exportPdf = useCallback(
    async (filename = "document.pdf") => {
      // Library PDF besar, jadi baru diunduh saat export pertama.
      const [{ jsPDF }, { default: autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
      const doc = new jsPDF();

      autoTable(doc, {
        head: [
          table
            .getAllColumns()
            .filter((col) => col.getIsVisible())
            .map((col) => col.columnDef.header as string),
        ],
        body: table
          .getFilteredRowModel()
          .rows.map((row) =>
            table
              .getAllColumns()
              .filter((col) => col.getIsVisible())
              .map((col) => String(row.getValue(col.id)))
          ),
      });

      doc.save(filename);
    },
    [table]
  );

  /** ── Computed values ──────────────────────────────────────────────────────── */
  const selectedCount = Object.keys(selectedRows).length;
  const totalCount = serverSide ? (totalRows ?? 0) : table.getFilteredRowModel().rows.length;

  return {
    table,
    globalFilter,
    setGlobalFilter: handleGlobalFilterChange,
    filterFields: getFilterFields(filters),
    filterValues,
    hasActiveFilters,
    setFilter,
    clearFilters: () => updateFilters({}),
    selectedRows: Object.values(selectedRows),
    selectedCount,
    clearSelection,
    totalCount,
    exportCsv,
    exportPdf,
    pagination: pagination_,
    setPagination,
  };
}