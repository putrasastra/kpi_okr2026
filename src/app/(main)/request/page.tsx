"use client";

import ApprovalModal from "@/components/request/approval-modal";
import DatePicker from "@/components/utilities/date-picker/date-picker";
import { PaginationComponent } from "@/components/utilities/pagination/pagination";
import DataTableComponent from "@/components/utilities/table-data/table-data";
import { Column } from "@/components/utilities/table-data/types";
import { formatCurrency } from "@/lib/currency-format";
import { formatDatePeriode } from "@/lib/date-format";
import { getAllPlatforms } from "@/services/platform/platform-service";
import {
  getDataRequest,
  getRequestSummary,
  updateStatusRequest,
} from "@/services/request/request-services";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Button, Label, Select } from "flowbite-react";
import { Form, Formik } from "formik";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FaPencilAlt } from "react-icons/fa";
import { FaArrowsRotate, FaFilter, FaTable } from "react-icons/fa6";

interface RequestData {
  page: number;
  page_size: number;
  start_date?: string;
  end_date?: string;
  status?: string;
  platform?: string;
}

interface FilterValues {
  filter_start_date: string;
  filter_end_date: string;
  status: string;
  platform: string;
}

export default function RequestPage() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const router = useRouter();

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [showModal, setShowModal] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  // Filter states
  const today = new Date();
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  const [startDate, setStartDate] = useState<Date | null>(firstDayOfMonth);
  const [endDate, setEndDate] = useState<Date | null>(today);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [platformFilter, setPlatformFilter] = useState<string>("");

  const formatDateToYYYYMMDD = (date: Date | null) => {
    if (!date) return "";
    return format(date, "yyyy-MM-dd");
  };

  const initialFilterValues: FilterValues = {
    filter_start_date: formatDateToYYYYMMDD(startDate),
    filter_end_date: formatDateToYYYYMMDD(endDate),
    status: statusFilter,
    platform: platformFilter,
  };

  const isAdvertiser = session?.user?.role === "ROLE_ADVERTISER";
  const isAdmin = session?.user?.role === "ROLE_ADMIN";

  const onPageChange = (page: number) => setCurrentPage(page);
  const onPageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: [
      "request",
      currentPage,
      pageSize,
      startDate,
      endDate,
      statusFilter,
      platformFilter,
    ],
    queryFn: () =>
      getDataRequest({
        page: currentPage,
        page_size: pageSize,
        start_date: formatDateToYYYYMMDD(startDate),
        end_date: formatDateToYYYYMMDD(endDate),
        status: statusFilter || "",
        platform: platformFilter || "",
      } as RequestData),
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

  const handleResetFilters = () => {
    setStartDate(null);
    setEndDate(null);
    setStatusFilter("");
    setPlatformFilter("");
    setCurrentPage(1);
  };

  const handleApplyFilterStatus = (status: string) => {
    setStatusFilter(status);
    setCurrentPage(1);
  };

  const handleFilterSubmit = (values: FilterValues) => {
    setStartDate(
      values.filter_start_date ? new Date(values.filter_start_date) : null,
    );
    setEndDate(
      values.filter_end_date ? new Date(values.filter_end_date) : null,
    );
    setStatusFilter(values.status);
    setPlatformFilter(values.platform);
    setCurrentPage(1);
  };

  const columns: Column[] = [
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
    {
      header: "Act",
      accessor: "action",
      cell: (item) => {
        const openStatusModal = (id: number) => {
          setSelectedItemId(id);
          setShowModal(true);
        };

        return (
          <div className="flex justify-start gap-2">
            {(isAdmin || !isAdvertiser) && (
              <button
                onClick={() => openStatusModal(item.id)}
                disabled={item.status !== "PENDING"}
                className="cursor-pointer rounded disabled:opacity-50 disabled:cursor-default bg-green-50 p-1.5 text-green-500 transition-colors hover:bg-green-100 dark:bg-gray-700 dark:hover:bg-gray-600"
                title="Edit"
              >
                <FaArrowsRotate className="h-3.5 w-3.5" />
              </button>
            )}

            {(isAdmin || isAdvertiser) && (
              <button
                onClick={() => router.push(`/request/input?id=${item.id}`)}
                disabled={item.status !== "PENDING"}
                className="cursor-pointer rounded disabled:opacity-50 disabled:cursor-default bg-blue-50 p-1.5 text-blue-500 transition-colors hover:bg-blue-100 dark:bg-gray-700 dark:hover:bg-gray-600"
                title="Edit"
              >
                <FaPencilAlt size={14} />
              </button>
            )}
          </div>
        );
      },
    },
  ];

  const { data: dataPlatforms } = useQuery({
    queryKey: ["platform"],
    queryFn: () => getAllPlatforms(),
    retry: 1,
    retryDelay: 1000,
  });

  const { data: summaryData, isLoading: isSummaryLoading } = useQuery({
    queryKey: [
      "request-summary",
      platformFilter,
      formatDateToYYYYMMDD(startDate),
      formatDateToYYYYMMDD(endDate),
    ],
    queryFn: () =>
      getRequestSummary({
        platform: platformFilter,
        start_date: formatDateToYYYYMMDD(startDate),
        end_date: formatDateToYYYYMMDD(endDate),
      }),
  });

  return (
    <div className="space-y-7 rounded-lg bg-white p-4 shadow-md transition-colors duration-200 dark:bg-gray-800">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="flex items-center gap-2">
          <FaTable className="text-primary-500 transition-colors duration-200 dark:text-gray-100" />
          <h1 className="text-lg font-medium transition-colors duration-200 dark:text-gray-100">
            Data Request
          </h1>
        </div>
        <Button
          color="blue"
          size="sm"
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2"
        >
          <FaFilter className="h-4 w-4" />
          {showFilters ? "Hide Filters" : "Show Filters"}
        </Button>
      </div>

      {showFilters && (
        <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm sm:p-4 dark:border-gray-700 dark:bg-gray-800">
          <Formik
            initialValues={initialFilterValues}
            onSubmit={handleFilterSubmit}
            enableReinitialize
          >
            {({ values, setFieldValue }) => (
              <Form className="space-y-3 sm:space-y-4">
                <div className="grid gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-4">
                  <div className="col-span-full md:col-span-2">
                    <Label className="mb-1.5 block text-sm font-medium">
                      Date Range
                    </Label>
                    <div className="relative w-full">
                      <DatePicker
                        start_date="filter_start_date"
                        end_date="filter_end_date"
                        initialStartDate={startDate || new Date()}
                        initialEndDate={endDate || new Date()}
                        appenToBody={true}
                      />
                    </div>
                  </div>
                  <div className="col-span-full space-y-1.5 md:col-span-1">
                    <Label
                      htmlFor="status"
                      className="block text-sm font-medium"
                    >
                      Status
                    </Label>
                    <Select
                      id="status"
                      name="status"
                      value={values.status}
                      onChange={(e) => setFieldValue("status", e.target.value)}
                      className="w-full"
                    >
                      <option value="">All Status</option>
                      <option value="PENDING">Pending</option>
                      <option value="APPROVED">Approved</option>
                      <option value="REJECT">Reject</option>
                    </Select>
                  </div>
                  <div className="col-span-full space-y-1.5 md:col-span-1">
                    <Label
                      htmlFor="platform"
                      className="block text-sm font-medium"
                    >
                      Platform
                    </Label>
                    <Select
                      id="platform"
                      name="platform"
                      value={values.platform}
                      onChange={(e) =>
                        setFieldValue("platform", e.target.value)
                      }
                      className="w-full"
                    >
                      <option value="">All Platforms</option>
                      {dataPlatforms?.data?.map((platform: any) => (
                        <option key={platform.id} value={platform.id}>
                          {platform.name}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>
                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-2">
                  <Button
                    size="sm"
                    color="gray"
                    onClick={() => {
                      setFieldValue("filter_start_date", "");
                      setFieldValue("filter_end_date", "");
                      setFieldValue("status", "");
                      setFieldValue("platform", "");
                      handleResetFilters();
                    }}
                    type="button"
                    className="w-full sm:w-auto"
                  >
                    Reset Filters
                  </Button>
                  <Button
                    size="sm"
                    type="submit"
                    color="blue"
                    className="w-full sm:w-auto"
                  >
                    Apply Filters
                  </Button>
                </div>
              </Form>
            )}
          </Formik>
        </div>
      )}

      {summaryData?.data && (
        <div className="mb-4 grid grid-cols-2 gap-4 md:grid-cols-4">
          <div
            onClick={() => handleApplyFilterStatus("")}
            className="cursor-pointer rounded-lg bg-blue-50 p-4 text-center dark:bg-blue-900"
          >
            <div className="text-xs text-gray-500">Total Requests</div>
            <div className="text-2xl font-bold text-blue-700 dark:text-blue-200">
              {summaryData.data.total_request_budget}
            </div>
          </div>
          <div
            onClick={() => handleApplyFilterStatus("PENDING")}
            className="cursor-pointer rounded-lg bg-yellow-50 p-4 text-center dark:bg-yellow-900"
          >
            <div className="text-xs text-gray-500">Pending</div>
            <div className="text-2xl font-bold text-yellow-700 dark:text-yellow-200">
              {summaryData.data.total_pending}
            </div>
          </div>
          <div
            onClick={() => handleApplyFilterStatus("APPROVED")}
            className="cursor-pointer rounded-lg bg-green-50 p-4 text-center dark:bg-green-900"
          >
            <div className="text-xs text-gray-500">Approved</div>
            <div className="text-2xl font-bold text-green-700 dark:text-green-200">
              {summaryData.data.total_approved}
            </div>
          </div>
          <div
            onClick={() => handleApplyFilterStatus("REJECT")}
            className="cursor-pointer rounded-lg bg-red-50 p-4 text-center dark:bg-red-900"
          >
            <div className="text-xs text-gray-500">Rejected</div>
            <div className="text-2xl font-bold text-red-700 dark:text-red-200">
              {summaryData.data.total_rejected}
            </div>
          </div>
        </div>
      )}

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
