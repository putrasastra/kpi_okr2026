import { Spinner } from "flowbite-react";
import React from "react";
import { DataTableProps } from "./types";

const DataTableComponent: React.FC<DataTableProps> = ({
  data = [],
  columns,
  isPending = false,
  isError = false,
  refetch,
  showNumbering = false,
  currentPage = 1,
  pageSize = 10,
  onRowClick,
}) => {
  return (
    <div>
      {/* Loading State */}
      {isPending && (
        <div className="py-6 text-center">
          <Spinner aria-label="Loading data" />
        </div>
      )}

      {/* Error State */}
      {isError && (
        <div className="mb-4 rounded-lg bg-red-100 p-4 text-red-800">
          <p className="font-medium">Failed to load data</p>
          {refetch && (
            <button
              onClick={() => refetch()}
              className="mt-2 rounded bg-red-700 px-3 py-1 text-sm text-white hover:bg-red-800"
            >
              Try again
            </button>
          )}
        </div>
      )}

      {/* Table for Desktop View */}
      {!isPending && !isError && (
        <div className="overflow-x-auto">
          <table className="hidden w-full md:table">
            <thead className="bg-gray-50 text-xs text-gray-800 uppercase dark:bg-gray-700 dark:text-gray-300">
              <tr>
                {/* Add the No column if showNumbering is true */}
                {showNumbering && (
                  <th className="w-16 px-5 py-3 text-start">No</th>
                )}
                {columns.map((column, index) => (
                  <th key={index} className="px-5 py-3 text-start">
                    {column.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-sm font-normal text-gray-500 dark:text-gray-200">
              {data && data.length > 0 ? (
                data.map((item, rowIndex) => (
                  <tr
                    key={rowIndex}
                    className={`border-b border-gray-100 dark:border-gray-600 ${
                      onRowClick
                        ? "cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700"
                        : ""
                    } ${item.is_open != undefined && !item.is_open ? "bg-blue-50 dark:bg-blue-900" : ""}`}
                    onClick={() => onRowClick && onRowClick(item)}
                  >
                    {/* Add the row number if showNumbering is true */}
                    {showNumbering && (
                      <td className="px-5 py-4 text-start">
                        {(currentPage - 1) * pageSize + rowIndex + 1}
                      </td>
                    )}
                    {columns.map((column, colIndex) => (
                      <td
                        key={colIndex}
                        className="px-5 py-4 text-start capitalize"
                      >
                        {column.cell
                          ? column.cell(item)
                          : item[column.accessor]}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={
                      showNumbering ? columns.length + 1 : columns.length
                    }
                    className="px-5 py-8 text-center text-gray-500"
                  >
                    No data available
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Mobile Cards View */}
          <div className="space-y-4 md:hidden">
            {data && data.length > 0 ? (
              data.map((item, index) => (
                <div
                  key={index}
                  className={`rounded-lg border border-gray-200 p-4 ${
                    onRowClick
                      ? "cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700"
                      : ""
                  } ${!item.is_open ? "bg-blue-100 dark:bg-blue-900" : ""}`}
                  onClick={() => onRowClick && onRowClick(item)}
                >
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {/* Add the row number if showNumbering is true */}
                    {showNumbering && (
                      <>
                        <div className="font-medium text-gray-800 dark:text-gray-400">
                          No
                        </div>
                        <div className="text-gray-500">
                          {(currentPage - 1) * pageSize + index + 1}
                        </div>
                      </>
                    )}
                    {columns.map((column, colIndex) => (
                      <React.Fragment key={colIndex}>
                        <div className="font-medium text-gray-800 dark:text-gray-400">
                          {column.header}
                        </div>
                        <div className="text-gray-500 capitalize dark:text-gray-200">
                          {column.cell
                            ? column.cell(item)
                            : item[column.accessor]}
                        </div>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-gray-500">
                No data available
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DataTableComponent;
