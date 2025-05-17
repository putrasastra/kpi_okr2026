"use client";

import ApprovalModal from "@/components/request/approval-modal";
import { PaginationComponent } from "@/components/utilities/pagination/pagination";
import DataTableComponent from "@/components/utilities/table-data/table-data";
import { Column } from "@/components/utilities/table-data/types";
import { formatCurrency } from "@/lib/currency-format";
import { formatDatePeriode } from "@/lib/date-format";
import {
  getDataRequest,
  updateStatusRequest,
} from "@/services/request/request-services";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "flowbite-react";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { FaArrowsRotate, FaTable } from "react-icons/fa6";

export default function RequestPage() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [showModal, setShowModal] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);
  const isAdvertiser = session?.user?.role === "ROLE_ADVERTISER";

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

  const { mutate: updateRequestStatus, isPending: isUpdatingStatus } =
    useMutation({
      mutationFn: (params: {
        id: number;
        status: string;
        rejection_reason?: string;
      }) => updateStatusRequest(params),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["request"] });
        setShowModal(false);
        setSelectedItemId(null);
      },
    });

  const handleStatusUpdate = (data: {
    status: "APPROVED" | "REJECT";
    rejectionReason?: string;
  }) => {
    if (!selectedItemId) return;

    updateRequestStatus({
      id: selectedItemId,
      status: data.status,
      rejection_reason: data.rejectionReason,
    });
  };

  const baseColumns: Column[] = [
    {
      header: "Platform",
      accessor: "platform_name",
      cell: (item) => (
        <div className="flex flex-col items-start gap-2">
          {item.expense_number ? (
            <>
              <p className="text-primary-500">{item.expense_number}</p>
              <p className="text-gray-500">{item.platform_name || "-"}</p>
            </>
          ) : (
            <p className="text-gray-500">{item.platform_name || "-"}</p>
          )}
        </div>
      ),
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
      header: "Reject Reason",
      accessor: "rejection_reason",
      cell: (item) => item.rejection_reason || "-",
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
      const openStatusModal = (id: number) => {
        setSelectedItemId(id);
        setShowModal(true);
      };

      return (
        <Button
          size="xs"
          disabled={item.status !== "PENDING"}
          onClick={() => openStatusModal(item.id)}
          className="bg-primary-500 hover:bg-primary-600 cursor-pointer text-white dark:bg-gray-500 dark:hover:bg-gray-600"
        >
          <FaArrowsRotate className="h-3.5 w-3.5" />
        </Button>
      );
    },
  };

  const columns = !isAdvertiser ? [...baseColumns, actionColumn] : baseColumns;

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
        showNumbering={true}
        pageSize={pageSize}
        currentPage={currentPage}
      />

      <PaginationComponent
        currentPage={currentPage}
        totalPages={data?.data?.pagination?.total_pages}
        totalData={data?.data?.pagination?.total_records}
        pageSize={pageSize}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />

      <ApprovalModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSubmit={handleStatusUpdate}
        isLoading={isUpdatingStatus}
        itemId={selectedItemId}
      />
    </div>
  );
}
