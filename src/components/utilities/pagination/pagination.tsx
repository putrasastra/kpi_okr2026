"use client";

import { Select } from "flowbite-react";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi";
import { PaginationProps } from "./types";

export function PaginationComponent({
  currentPage,
  totalPages,
  totalData = 0,
  pageSize = 10,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  const getPageNumbers = () => {
    const pageNumbers = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      // If total pages is less than or equal to 5, show all pages
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      // Always show first page
      pageNumbers.push(1);

      // Calculate the range of pages to show around current page
      let startPage = Math.max(2, currentPage - 1);
      let endPage = Math.min(totalPages - 1, currentPage + 1);

      // Adjust if we're near the start
      if (currentPage <= 3) {
        endPage = 4;
      }
      // Adjust if we're near the end
      if (currentPage >= totalPages - 2) {
        startPage = totalPages - 3;
      }

      // Add ellipsis after first page if needed
      if (startPage > 2) {
        pageNumbers.push("...");
      }

      // Add middle pages
      for (let i = startPage; i <= endPage; i++) {
        pageNumbers.push(i);
      }

      // Add ellipsis before last page if needed
      if (endPage < totalPages - 1) {
        pageNumbers.push("...");
      }

      // Always show last page
      pageNumbers.push(totalPages);
    }

    return pageNumbers;
  };

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalData);

  return (
    <div className="flex flex-col items-center justify-between md:flex-row">
      <div className="mt-5 flex w-full items-center justify-between gap-4 md:mt-0 md:justify-start">
        <Select
          id="page-size"
          sizing="sm"
          className="w-18"
          value={pageSize.toString()}
          onChange={(e) => onPageSizeChange(parseInt(e.target.value, 10))}
        >
          <option value="10">10</option>
          <option value="20">20</option>
          <option value="50">50</option>
          <option value="75">75</option>
          <option value="100">100</option>
          <option value="500">500</option>
        </Select>
        <div className="text-sm text-gray-500 dark:text-gray-300">
          {totalData > 0
            ? `${startItem} - ${endItem} of ${totalData}`
            : "0 results"}
        </div>
      </div>

      <div className="mt-4 mb-2 flex justify-center">
        <div className="inline-flex rounded-md">
          <button
            onClick={() => currentPage > 1 && onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="cursor-pointer rounded-l-md border border-gray-200 bg-white px-3 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-gray-700 dark:text-gray-300"
          >
            <HiChevronLeft className="text-primary-500 h-5 w-5 dark:text-gray-300 dark:hover:text-gray-500" />
          </button>

          {getPageNumbers().map((page, index) =>
            page === "..." ? (
              <span
                key={`ellipsis-${currentPage}-${index}`}
                className="border border-l-0 border-gray-200 bg-white px-3 py-1.5 text-gray-500 dark:bg-gray-700 dark:text-gray-300"
              >
                ...
              </span>
            ) : (
              <button
                key={`page-${page}`}
                onClick={() => onPageChange(page as number)}
                className={`cursor-pointer px-3 py-1.5 ${
                  currentPage === page
                    ? "border-primary-500 bg-primary-500 border border-l-0 font-medium text-white shadow-md dark:border-gray-300 dark:bg-gray-400 dark:text-gray-300 dark:hover:text-gray-500"
                    : "text-primary-500 border border-l-0 border-gray-200 bg-white hover:bg-gray-100 dark:bg-gray-700 dark:text-gray-300 dark:hover:text-gray-500"
                }`}
              >
                {page}
              </button>
            ),
          )}

          <button
            onClick={() =>
              currentPage < totalPages && onPageChange(currentPage + 1)
            }
            disabled={currentPage === totalPages}
            className="cursor-pointer rounded-r-md border border-l-0 border-gray-200 bg-white px-3 py-1.5 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-gray-700 dark:text-gray-300"
          >
            <HiChevronRight className="text-primary-500 h-5 w-5 dark:text-gray-300 dark:hover:text-gray-500" />
          </button>
        </div>
      </div>
    </div>
  );
}
