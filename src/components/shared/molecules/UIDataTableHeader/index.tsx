import { Header, Table, flexRender } from "@tanstack/react-table";
import React from "react";
import BaseTableSortIcon from "@/components/shared/atoms/BaseTableSortIcon";

interface UIDataTableHeaderProps<TData> {
  table: Table<TData>;
  sortable?: boolean;
  columnPinning?: boolean;
  /** Sediakan judul untuk kolom aksi di ujung kanan */
  hasActions?: boolean;
}

function UIDataTableHeader<TData>({
  table,
  sortable,
  columnPinning,
  hasActions = false,
}: UIDataTableHeaderProps<TData>) {
  const getPinStyle = (header: Header<TData, unknown>): React.CSSProperties => {
    const col = header.column;
    if (!col.getIsPinned()) return {};
    return {
      position: "sticky",
      insetInlineStart: col.getIsPinned() === "left" ? `${col.getStart("left")}px` : undefined,
      insetInlineEnd: col.getIsPinned() === "right" ? `${col.getAfter("right")}px` : undefined,
      zIndex: 1,
    };
  };

  return (
    <thead>
      {table.getHeaderGroups().map((headerGroup) => (
        <tr key={headerGroup.id} className="border-b-2 border-gray-100 dark:border-white/10">
          {headerGroup.headers.map((header) => {
            const canSort = sortable && header.column.getCanSort();
            const sorted = header.column.getIsSorted();
            const isPinned = header.column.getIsPinned();

            return (
              <th
                key={header.id}
                colSpan={header.colSpan}
                style={{
                  width: header.getSize(),
                  ...getPinStyle(header),
                }}
                className={`
                  relative ${header.column.id === "__select__" ? "pl-3" : "px-3"} py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider
                  select-none whitespace-nowrap
                  ${isPinned ? "shadow-sm bg-white dark:bg-dark-surface" : ""}
                  ${
                    canSort
                      ? "cursor-pointer hover:text-gray-700 hover:bg-gray-50 dark:hover:text-gray-200 dark:hover:bg-white/5 transition-colors"
                      : ""
                  }
                `}
              >
                <div className="flex items-center group">
                  {header.isPlaceholder ? null : (
                    <>
                      {canSort ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className="flex cursor-pointer items-center gap-1 uppercase tracking-wider"
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          <BaseTableSortIcon direction={sorted} />
                        </button>
                      ) : (
                        <span className="flex items-center gap-1">
                          {flexRender(header.column.columnDef.header, header.getContext())}
                        </span>
                      )}

                      {/* Pin button: melayang, supaya tidak menambah lebar kolom saat tak terlihat */}
                      {columnPinning && !["__select__", "__expand__", "__actions__"].includes(header.column.id) && (
                        <button
                          onClick={() => {
                            if (isPinned) {
                              header.column.pin(false);
                            } else {
                              header.column.pin("left");
                            }
                          }}
                          className={`
                            absolute right-0 top-1/2 -translate-y-1/2
                            opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity
                            w-5 h-5 rounded flex items-center justify-center
                            ${isPinned ? "opacity-100 text-primary-500" : "text-gray-300 hover:text-gray-500 dark:hover:text-gray-200"}
                          `}
                          title={isPinned ? "Unpin column" : "Pin column left"}
                        >
                          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z" />
                          </svg>
                        </button>
                      )}
                    </>
                  )}
                </div>
              </th>
            );
          })}

          {hasActions && (
            <th className="md:sticky right-0 z-[1] bg-white dark:bg-dark-surface">
              <span className="sr-only">Actions</span>
            </th>
          )}
        </tr>
      ))}
    </thead>
  );
}

export default UIDataTableHeader;