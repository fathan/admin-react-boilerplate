import { useRef, useState } from "react";
import { Button } from "@chakra-ui/react";
import { Table } from "@tanstack/react-table";
import {
  UIDataTableActiveFilters,
  UIDataTableFilterButton,
} from "@/components/shared/molecules/UIDataTableFilter";
import UIDropdownMenu from "@/components/shared/molecules/UIDropdownMenu";

import { DataTableColumnDef, TableFilterValues } from "@/types/datatable.types";
import type { FilterField } from "@/utils/table-filter.utils";

// import BaseTablePerPage from "@/components/shared/atoms/BaseTablePerPage";
import BaseTableSearchInput from "@/components/shared/atoms/BaseTableSearchInput";
import { LuDownload } from "react-icons/lu";
import { Columns } from "lucide-react";

interface UIDataTableToolbarProps<TData> {
  /** Tampil selama ada baris yang dicentang */
  bulkActions?: { label: string; icon?: React.ReactNode; colorPalette?: string; onClick: () => void }[];
  table: Table<TData>;
  title?: string;
  description?: string;
  globalFilter: string;
  onGlobalFilterChange: (value: string) => void;
  searchable?: boolean;
  searchPlaceholder?: string;
  columnToggle?: boolean;
  exportCsv?: boolean;
  exportPdf?: boolean;
  exportFilename?: string;
  onExportCsv?: () => void;
  onExportPdf?: () => void;
  pagination?: boolean;
  pageSizeOptions?: number[];
  totalCount: number;
  selectedCount: number;
  onClearSelection?: () => void;
  filterFields?: FilterField[];
  filterValues?: TableFilterValues;
  onFilterChange: (key: string, value: string) => void;
  onClearFilters: () => void;
  leftContent?: React.ReactNode;
  rightContent?: React.ReactNode;
}

function UIDataTableToolbar<TData>({
  table,
  title,
  description,
  globalFilter,
  onGlobalFilterChange,
  searchable,
  searchPlaceholder,
  columnToggle,
  exportCsv,
  exportPdf,
  onExportCsv,
  onExportPdf,
  // pagination,
  // pageSizeOptions = [10, 25, 50, 100],
  // totalCount,
  selectedCount,
  leftContent,
  rightContent,
  onClearSelection,
  bulkActions = [],
  filterFields = [],
  filterValues = {},
  onFilterChange,
  onClearFilters,
}: UIDataTableToolbarProps<TData>) {
  const [columnToggleOpen, setColumnToggleOpen] = useState(false);
  const toggleRef = useRef<HTMLDivElement>(null);

  const toggleableColumns = table
    .getAllColumns()
    .filter(
      (col) =>
        col.getCanHide() &&
        !(col.columnDef as DataTableColumnDef<TData>).hideFromToggle
    );

  const hasBulkActions = bulkActions.length > 0;

  const selectionBar = selectedCount > 0 && (
    <div className="flex min-h-10 flex-wrap items-center gap-2 px-3 py-0.5 bg-primary-50 border border-primary-200 rounded-lg text-sm text-primary-700 dark:bg-digital-blue-500/15 dark:border-digital-blue-500/30 dark:text-digital-blue-200">
      <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
      </svg>
      <span className="font-medium">{selectedCount} selected</span>
      {bulkActions.map(({ label, icon, colorPalette = "gray", onClick }) => (
        <Button key={label} size="xs" variant="subtle" colorPalette={colorPalette} onClick={onClick}>
          {icon}
          {label}
        </Button>
      ))}
      <button
        onClick={onClearSelection}
        className="ml-1 text-primary-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
        aria-label="Clear selection"
      >
        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );

  return (
    <div className="space-y-3">
      {/* Title & Description */}
      {(title || description) && (
        <div className="mb-7">
          {title && <h2 className="text-base font-semibold text-gray-800 dark:text-gray-100">{title}</h2>}
          {description && <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{description}</p>}
        </div>
      )}

      {/* Toolbar Row */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        {/* Left: search */}
        <div className="flex items-center gap-2 flex-wrap">
          {searchable && (
            <BaseTableSearchInput
              value={globalFilter}
              onChange={onGlobalFilterChange}
              placeholder={searchPlaceholder}
            />
          )}

          {filterFields.length > 0 && (
            <UIDataTableFilterButton
              fields={filterFields}
              values={filterValues}
              onChange={onFilterChange}
              onClear={onClearFilters}
            />
          )}

          {!hasBulkActions && selectionBar}

          {leftContent}
        </div>

        {/* Right: per page + column toggle + export */}
        {/* Aksi massal menggantikan tombol ini, bukan menambah baris, supaya tabel tidak melompat */}
        {hasBulkActions && selectionBar}
        <div className={`flex-wrap items-center gap-2 ${hasBulkActions && selectedCount > 0 ? "hidden" : "flex"}`}>
          {/* {pagination && (
            <BaseTablePerPage
              value={table.getState().pagination.pageSize}
              options={pageSizeOptions}
              onChange={(size) => table.setPageSize(size)}
              totalCount={totalCount}
            />
          )} */}
          {rightContent}

          <UIDropdownMenu
            trigger={
              <Button variant="subtle" colorPalette="primary">
                <LuDownload className="mr-2" />
                Export
              </Button>
            }
            groupLabel="Export"
            items={[
              { value: "csv", label: "CSV", onSelect: onExportCsv, hidden: !exportCsv },
              { value: "pdf", label: "PDF", onSelect: onExportPdf, hidden: !exportPdf },
            ]}
          />

           {/* Column Toggle */}
          {columnToggle && (
            <div className="relative" ref={toggleRef}>
              <Button
                onClick={() => setColumnToggleOpen((v) => !v)}
                className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 dark:text-gray-400 bg-white dark:bg-dark-surface border border-gray-200 dark:border-white/10 rounded-sm hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
              >
                <Columns className="w-4 h-4" />
                Columns
              </Button>

              {columnToggleOpen && (
                <>
                  {/* Backdrop */}
                  <div
                    aria-hidden="true"
                    className="fixed inset-0 z-10"
                    onClick={() => setColumnToggleOpen(false)}
                  />
                  {/* Dropdown */}
                  <div className="absolute right-0 top-full mt-1.5 w-52 bg-white dark:bg-dark-raised border border-gray-200 dark:border-white/10 rounded-xl shadow-lg z-20 py-1.5 overflow-hidden">
                    <div className="px-3 py-1.5 border-b border-gray-100 dark:border-white/10 flex items-center justify-between">
                      <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Visible Columns
                      </span>
                      <button
                        onClick={() => table.resetColumnVisibility()}
                        className="text-xs text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-400"
                      >
                        Reset
                      </button>
                    </div>
                    {toggleableColumns.map((col) => (
                      <label
                        key={col.id}
                        className="flex items-center gap-2.5 px-3 py-2 hover:bg-gray-50 dark:hover:bg-white/5 cursor-pointer transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={col.getIsVisible()}
                          onChange={col.getToggleVisibilityHandler()}
                          className="w-4 h-4 rounded border-gray-300 dark:border-white/20 text-primary-600 dark:text-primary-400"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300 capitalize">
                          {typeof col.columnDef.header === "string"
                            ? col.columnDef.header
                            : col.id}
                        </span>
                      </label>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <UIDataTableActiveFilters fields={filterFields} values={filterValues} onChange={onFilterChange} />
    </div>
  );
}

export default UIDataTableToolbar;