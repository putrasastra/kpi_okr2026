"use client";

import { useSession } from "next-auth/react";
import DataTableComponent, { Column } from "@/components/Utilities/dataTable";
import { PaginationComponent } from "@/components/Utilities/pagination";
import { formatCurrency } from "@/lib/currency-format";
import { formatDatePeriode } from "@/lib/date-format";
import {
  getDataRequest,
  updateStatusRequest,
} from "@/services/request-services";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Popover } from "flowbite-react";
import { useState } from "react";
import { FaEllipsisVertical, FaTable } from "react-icons/fa6";

export default function RequestPage() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const isAdmin = session?.user?.role === "ROLE_DISTRIBUTOR";

  const onPageChange = (page: number) => setCurrentPage(page);
  const onPageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["request", currentPage, pageSize],
    queryFn: () => getDataRequest({ page: currentPage, page_size: pageSize }),
    retry: 1,
    retryDelay: 1000,
  });

  const { mutate: approveRequest, isPending: isApproving } = useMutation({
    mutationFn: (id: number) => updateStatusRequest({ id, status: "APPROVED" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["request"] });
    },
  });

  const { mutate: rejectRequest, isPending: isRejecting } = useMutation({
    mutationFn: (id: number) =>
      updateStatusRequest({ id, status: "REJECT", rejection_reason: null }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["request"] });
    },
  });

  const baseColumns: Column[] = [
    {
      header: "Platform",
      accessor: "platform_name",
    },
    {
      header: "Tujuan",
      accessor: "title",
    },
    {
      header: "Deskripsi",
      accessor: "description",
    },
    {
      header: "Periode Iklan",
      accessor: "campaign_period",
      cell: (item) =>
        formatDatePeriode(item.campaign_start_date, item.campaign_end_date),
    },
    {
      header: "Nominal",
      accessor: "amount",
      cell: (item) => formatCurrency(item.amount),
    },
    {
      header: "Dibuat Oleh",
      accessor: "created_by",
    },
    {
      header: "Status",
      accessor: "status",
      cell: (item) => {
        const getStatusColors = (status: string | undefined) => {
          if (!status) return { bg: "bg-gray-100", text: "text-gray-500" };

          const normalizedStatus = status.toUpperCase();

          switch (normalizedStatus) {
            case "PENDING":
              return { bg: "bg-gray-100", text: "text-gray-600" };
            case "APPROVED":
              return { bg: "bg-green-100", text: "text-green-600" };
            case "REJECT":
              return { bg: "bg-red-100", text: "text-red-600" };
            default:
              return { bg: "bg-yellow-100", text: "text-yellow-500" };
          }
        };

        const statusColors = getStatusColors(item.status);

        return (
          <span
            className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${statusColors.bg} ${statusColors.text}`}
          >
            {item.status}
          </span>
        );
      },
    },
  ];

  const actionColumn: Column = {
    header: "Act",
    accessor: "action",
    cell: (item) => {
      const [showActions, setShowActions] = useState(false);

      return (
        <Popover
          open={showActions}
          onOpenChange={setShowActions}
          placement="bottom"
          content={
            <div className="flex flex-col gap-2 p-2 whitespace-nowrap">
              <button
                onClick={() => {
                  approveRequest(item.id);
                  setShowActions(false);
                }}
                className="w-32 cursor-pointer items-center rounded border border-green-500 px-2.5 py-1.5 text-xs font-medium text-green-500 hover:bg-green-50"
              >
                Approve
              </button>
              <button
                onClick={() => {
                  rejectRequest(item.id);
                  setShowActions(false);
                }}
                className="w-32 cursor-pointer items-center rounded border border-red-500 px-2.5 py-1.5 text-xs font-medium text-red-500 hover:bg-red-50"
              >
                Reject
              </button>
            </div>
          }
        >
          <button
            disabled={item.status !== "PENDING"}
            className="cursor-pointer p-1 text-primary-500 disabled:cursor-default disabled:opacity-50"
            onClick={() => setShowActions(!showActions)}
          >
            <FaEllipsisVertical />
          </button>
        </Popover>
      );
    },
  };

  const columns = isAdmin ? [...baseColumns, actionColumn] : baseColumns;

  return (
    <div className="space-y-7 rounded-lg bg-white p-4 shadow-md transition-colors duration-200 dark:bg-gray-800">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="flex items-center gap-2">
          <FaTable className="text-primary-500 transition-colors duration-200 dark:text-gray-100" />
          <h1 className="text-lg font-medium transition-colors duration-200 dark:text-gray-100">
            Data Request
          </h1>
        </div>
      </div>

      <DataTableComponent
        data={data?.data?.data}
        columns={columns}
        isPending={isPending}
        isError={isError}
        refetch={refetch}
      />

      <PaginationComponent
        currentPage={currentPage}
        totalPages={data?.data?.pagination?.total_pages}
        totalData={data?.data?.pagination?.total_records}
        pageSize={pageSize}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    </div>
  );
}
