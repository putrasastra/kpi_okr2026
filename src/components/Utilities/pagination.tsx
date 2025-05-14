"use client";

import { Select } from "flowbite-react";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi";

type PaginationProps = {
  currentPage: number;
  totalPages: number;
  totalData: number;
  pageSize: number; // Add this prop
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void; // Add this callback
};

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

    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, startPage + 4);

    if (endPage - startPage < 4) {
      startPage = Math.max(1, endPage - 4);
    }

    for (let i = startPage; i <= endPage; i++) {
      pageNumbers.push(i);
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
            <HiChevronLeft className="h-5 w-5 text-primary-500 dark:text-gray-300 dark:hover:text-gray-500" />
          </button>

          {getPageNumbers().map((page) => (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              className={`cursor-pointer px-3 ${
                currentPage === page
                  ? "border border-l-0 border-primary-500 bg-primary-500 font-medium text-white shadow-md dark:border-gray-300 dark:bg-gray-400 dark:text-gray-300 dark:hover:text-gray-500"
                  : "border border-l-0 border-gray-200 bg-white text-primary-500 hover:bg-gray-100 dark:bg-gray-700 dark:text-gray-300 dark:hover:text-gray-500"
              }`}
            >
              {page}
            </button>
          ))}

          <button
            onClick={() =>
              currentPage < totalPages && onPageChange(currentPage + 1)
            }
            disabled={currentPage === totalPages}
            className="cursor-pointer rounded-r-md border border-l-0 border-gray-200 bg-white px-3 py-1.5 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-gray-700 dark:text-gray-300"
          >
            <HiChevronRight className="h-5 w-5 text-primary-500 dark:text-gray-300 dark:hover:text-gray-500" />
          </button>
        </div>
      </div>
    </div>
  );
}
