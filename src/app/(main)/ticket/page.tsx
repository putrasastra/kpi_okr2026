"use client";

import axiosInstance from "@/components/providers/axios-instance";
import FilterModal from "@/components/ticket/filter-modal";
import ConfirmModal from "@/components/utilities/confirm-modal/confirm-modal";
import { PaginationComponent } from "@/components/utilities/pagination/pagination";
import DataTableComponent from "@/components/utilities/table-data/table-data";
import { Column } from "@/components/utilities/table-data/types";
import { getExpeditionList } from "@/services/expedition/expedition-service";
import { getDataTicketPagination } from "@/services/ticket/ticket-service";
import { PayloadTicketPagination } from "@/services/ticket/types";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { endOfMonth, startOfMonth } from "date-fns";
import {
  Alert,
  Button,
  Label,
  Modal,
  Spinner,
  TextInput,
} from "flowbite-react";
import moment from "moment";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FaEye } from "react-icons/fa";
import { FaFilter, FaTable } from "react-icons/fa6";
import { HiCheckCircle, HiInformationCircle } from "react-icons/hi";
import {
  MdAdminPanelSettings,
  MdCheckCircle,
  MdOutlineTimelapse,
  MdPending,
  MdPendingActions,
  MdPerson,
  MdReplay,
  MdStickyNote2,
} from "react-icons/md";
import { MultiValue } from "react-select";

interface TicketSummary {
  total_ticket: number;
  total_pending: number;
  total_on_progress: number;
  total_closed: number;
  total_reopen: number;
  total_invalid: number;
  total_need_user_response: number;
  total_need_admin_response: number;
}

interface FilterState {
  search: string;
  status: number[];
  lastMessageByRole: string[];
  startDate: string;
  endDate: string;
  expeditions?: number[];
}

interface StatusOption {
  value: number;
  label: string;
}

interface RoleOption {
  value: string;
  label: string;
}

interface FilterFormValues {
  status: MultiValue<StatusOption>;
  lastMessageByRole: MultiValue<RoleOption>;
  startDate: string;
  endDate: string;
}

export default function TicketPage() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const router = useRouter();

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<{
    id: number;
    title: string;
  } | null>(null);
  const [formData, setFormData] = useState({ title: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    search: "",
    status: [],
    lastMessageByRole: [],
    startDate: startOfMonth(new Date()).toISOString().split("T")[0],
    endDate: endOfMonth(new Date()).toISOString().split("T")[0],
  });

  // Read URL parameters on page load
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const newFilters = { ...filters };

    const search = searchParams.get("search");
    if (search) newFilters.search = search;

    const status = searchParams.get("status");
    if (status) newFilters.status = status.split(",").map(Number);

    const role = searchParams.get("role");
    if (role) newFilters.lastMessageByRole = role.split(",");

    const startDate = searchParams.get("startDate");
    if (startDate) newFilters.startDate = startDate;

    const endDate = searchParams.get("endDate");
    if (endDate) newFilters.endDate = endDate;

    const expeditions = searchParams.get("expedition");
    if (expeditions)
      newFilters.expeditions = expeditions.split(",").map(Number);

    const page = searchParams.get("page");
    if (page) setCurrentPage(Number(page));

    const pageSize = searchParams.get("pageSize");
    if (pageSize) setPageSize(Number(pageSize));

    setFilters(newFilters);
  }, []);

  const statusOptions: StatusOption[] = [
    { value: 0, label: "Pending" },
    { value: 1, label: "On Progress" },
    { value: 2, label: "Reopened" },
    { value: 3, label: "Closed" },
    { value: 9, label: "Invalid" },
  ];

  const roleOptions: RoleOption[] = [
    { value: "ADMIN", label: "Admin" },
    { value: "USER", label: "User" },
  ];

  const handleFilterChange = (newFilters: FilterState) => {
    setFilters(newFilters);
    const searchParams = new URLSearchParams(window.location.search);

    if (newFilters.search) searchParams.set("search", newFilters.search);
    if (newFilters.status.length > 0)
      searchParams.set("status", newFilters.status.join(","));
    if (newFilters.lastMessageByRole.length > 0)
      searchParams.set("role", newFilters.lastMessageByRole.join(","));
    if (newFilters.startDate)
      searchParams.set("startDate", newFilters.startDate);
    if (newFilters.endDate) searchParams.set("endDate", newFilters.endDate);
    if (newFilters.expeditions && newFilters.expeditions.length > 0)
      searchParams.set("expedition", newFilters.expeditions.join(","));
    else searchParams.delete("expedition");

    // Reset to page 1 when filters change
    searchParams.set("page", "1");

    const newUrl = `${window.location.pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ""}`;
    window.history.pushState({}, "", newUrl);
  };

  const handleResetFilters = () => {
    setFilters({
      search: "",
      status: [],
      lastMessageByRole: [],
      startDate: startOfMonth(new Date()).toISOString().split("T")[0],
      endDate: endOfMonth(new Date()).toISOString().split("T")[0],
      expeditions: [],
    });
    setCurrentPage(1);
    setIsFilterModalOpen(false);
    // Keep only page and pageSize in URL when resetting filters
    const searchParams = new URLSearchParams();
    searchParams.set("page", "1");
    searchParams.set("pageSize", pageSize.toString());
    const newUrl = `${window.location.pathname}?${searchParams.toString()}`;
    window.history.pushState({}, "", newUrl);
  };

  const { data: summaryData } = useQuery({
    queryKey: ["ticket-summary", session?.user?.id],
    queryFn: async () => {
      const response = await axiosInstance.get(
        `/secure/v1/ticketing/summary?user_id=${session?.user?.id}`,
      );
      return response.data.data as TicketSummary;
    },
    enabled: !!session?.user?.id,
  });

  const { data: expeditionsData } = useQuery({
    queryKey: ["expeditions"],
    queryFn: async () => {
      const data = await getExpeditionList();
      return data.data;
    },
  });

  const onPageChange = (page: number) => {
    setCurrentPage(page);
    const searchParams = new URLSearchParams(window.location.search);
    searchParams.set("page", page.toString());
    const newUrl = `${window.location.pathname}?${searchParams.toString()}`;
    window.history.pushState({}, "", newUrl);
  };

  const onPageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
    const searchParams = new URLSearchParams(window.location.search);
    searchParams.set("pageSize", size.toString());
    searchParams.set("page", "1");
    const newUrl = `${window.location.pathname}?${searchParams.toString()}`;
    window.history.pushState({}, "", newUrl);
  };

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: [
      "ticket-category",
      currentPage,
      pageSize,
      session?.user?.id,
      filters,
    ],
    queryFn: () =>
      getDataTicketPagination(
        {
          page: currentPage,
          limit: pageSize,
          order: "desc",
          sortBy: "id",
          search: filters.search,
          status: filters.status,
          last_message_by_role: filters.lastMessageByRole,
          start_date: filters.startDate,
          end_date: filters.endDate,
          expeditions: filters.expeditions,
        } as PayloadTicketPagination,
        session?.user?.id!!,
      ),
    retry: 1,
    retryDelay: 1000,
    enabled: !!session?.user?.id,
  });

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsSubmitting(true);

    try {
      await axiosInstance.post("/secure/v1/ticket/create", {
        title: formData.title,
      });

      // Reset form and close modal
      setFormData({ title: "" });
      setIsCreateModalOpen(false);
      setSuccess("Ticket berhasil ditambahkan");

      // Refetch the data
      queryClient.invalidateQueries({ queryKey: ["ticket-category"] });
    } catch (err) {
      setError("Failed to create ticket. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    setError("");
    setSuccess("");
    setIsSubmitting(true);

    try {
      await axiosInstance.put(`/secure/v1/ticket/${selectedItem.id}`, {
        title: formData.title,
      });

      // Reset form and close modal
      setFormData({ title: "" });
      setIsEditModalOpen(false);
      setSelectedItem(null);
      setSuccess("Ticket berhasil diperbarui");

      // Refetch the data
      queryClient.invalidateQueries({ queryKey: ["ticket-category"] });
    } catch (err) {
      setError("Failed to update ticket. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedItem) return;

    setError("");
    setSuccess("");
    setIsDeleting(true);
    try {
      await axiosInstance.delete(`/secure/v1/ticket/${selectedItem.id}`);
      setIsDeleteModalOpen(false);
      setSuccess("Ticket berhasil dihapus");
      queryClient.invalidateQueries({ queryKey: ["ticket-category"] });
    } catch (err) {
      setError("Failed to delete ticket. Please try again.");
    } finally {
      setIsDeleting(false);
      setSelectedItem(null);
    }
  };

  const handleEditClick = async (item: any) => {
    setIsLoading(true);
    try {
      const response = await axiosInstance.get(`/secure/v1/ticket/${item.id}`);
      setSelectedItem(response.data.data);
      setFormData({ title: response.data.data.title });
      setIsEditModalOpen(true);
    } catch (err) {
      setError("Failed to fetch ticket data. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const columns: Column[] = [
    {
      header: "Ticket",
      accessor: "ticket_no",
    },
    {
      header: "Kategori",
      accessor: "category_name",
    },
    {
      header: "Warehouse",
      accessor: "warehouse_code",
      cell: (item) => (
        <>
          <span>{item.warehouse_code}</span>
          <br />
          <span>{item.expedition_name}</span>
        </>
      ),
    },
    {
      header: "Delivery number",
      accessor: "delivery_number",
      cell: (item) => (
        <>
          <span>{item.delivery_number}</span>
          <br />
          <span>{item.status_delivery_number}</span>
        </>
      ),
    },
    {
      header: "Subject",
      accessor: "subject",
      cell: (item) => (
        <div dangerouslySetInnerHTML={{ __html: item.subject.slice(0, 100) }} />
      ),
    },
    {
      header: "Status",
      accessor: "status",
      cell: (item) => {
        return (
          <span
            className={`text-xs ${
              item.status == 0
                ? "text-yellow-500"
                : item.status == 1
                  ? "text-blue-500"
                  : item.status == 2
                    ? "text-green-500"
                    : item.status == 9
                      ? "text-red-600"
                      : "text-red-500"
            }`}
          >
            {item.status == 0
              ? "Pending"
              : item.status == 1
                ? "On Progress"
                : item.status == 2
                  ? "Reopen"
                  : item.status == 9
                    ? "Invalid"
                    : "Closed"}
          </span>
        );
      },
    },
    {
      header: "Dibuat",
      accessor: "created_at",
      cell: (item) => (
        <>
          <span>{item.created_by}</span>
          <br />
          <span>{moment(item.updated_at).format("DD-MM-YYYY HH:mm")}</span>
        </>
      ),
    },
    {
      header: "Act",
      accessor: "action",
      cell: (item) => {
        return (
          <div className="flex justify-start gap-2">
            <button
              className="cursor-pointer rounded bg-blue-50 p-1.5 text-blue-500 transition-colors hover:bg-blue-100 disabled:cursor-default disabled:opacity-50 dark:bg-gray-700 dark:hover:bg-gray-600"
              title="Detail"
              onClick={() => router.push(`/ticket/detail/${item.id}`)}
              disabled={isLoading}
            >
              <FaEye className="h-3.5 w-3.5" />
            </button>

            {/* <button
              className="cursor-pointer rounded bg-green-50 p-1.5 text-green-500 transition-colors hover:bg-green-100 disabled:cursor-default disabled:opacity-50 dark:bg-gray-700 dark:hover:bg-gray-600"
              title="Edit"
              onClick={() => handleEditClick(item)}
              disabled={isLoading}
            >
              <FaPencilAlt className="h-3.5 w-3.5" />
            </button> */}

            {/* <button
              className="cursor-pointer rounded bg-red-50 p-1.5 text-red-500 transition-colors hover:bg-red-100 disabled:cursor-default disabled:opacity-50 dark:bg-gray-700 dark:hover:bg-gray-600"
              title="Hapus"
              onClick={() => {
                setSelectedItem({ id: item.id, title: item.title });
                setIsDeleteModalOpen(true);
              }}
            >
              <FaTrash className="h-3.5 w-3.5" />
            </button> */}
          </div>
        );
      },
    },
  ];

  const expeditionOptions = (expeditionsData || []).map((exp) => ({
    value: exp.id,
    label: exp.name,
  }));

  return (
    <div className="space-y-7 rounded-lg bg-white p-4 shadow-md transition-colors duration-200 dark:bg-gray-800">
      {success && (
        <Alert
          color="success"
          icon={HiCheckCircle}
          onDismiss={() => setSuccess("")}
        >
          <span className="font-medium">Success!</span> {success}
        </Alert>
      )}
      {error && (
        <Alert
          color="failure"
          icon={HiInformationCircle}
          onDismiss={() => setError("")}
        >
          <span className="font-medium">Error!</span> {error}
        </Alert>
      )}
      <div className="flex items-center gap-2">
        <FaTable className="text-primary-500 transition-colors duration-200 dark:text-gray-100" />
        <h1 className="text-lg font-medium transition-colors duration-200 dark:text-gray-100">
          Ringkasan ticket
        </h1>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div
          className="cursor-pointer rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700"
          onClick={() =>
            handleFilterChange({
              ...filters,
              status: [],
              lastMessageByRole: [],
            })
          }
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Total ticket
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {summaryData?.total_ticket
                  ? new Intl.NumberFormat("id-ID").format(
                      summaryData.total_ticket,
                    )
                  : 0}
              </p>
            </div>
            <div className="rounded-full bg-yellow-100 p-3 dark:bg-yellow-900">
              <MdStickyNote2 className="h-6 w-6 text-yellow-500 dark:text-yellow-300" />
            </div>
          </div>
        </div>

        <div
          className="cursor-pointer rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700"
          onClick={() =>
            handleFilterChange({
              ...filters,
              status: [0],
              lastMessageByRole: [],
            })
          }
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Pending
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {summaryData?.total_pending
                  ? new Intl.NumberFormat("id-ID").format(
                      summaryData.total_pending,
                    )
                  : 0}
              </p>
            </div>
            <div className="rounded-full bg-gray-100 p-3 dark:bg-gray-900">
              <MdPending className="h-6 w-6 text-gray-500 dark:text-gray-300" />
            </div>
          </div>
        </div>

        <div
          className="cursor-pointer rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700"
          onClick={() =>
            handleFilterChange({
              ...filters,
              status: [1],
              lastMessageByRole: [],
            })
          }
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                On Progress
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {summaryData?.total_on_progress
                  ? new Intl.NumberFormat("id-ID").format(
                      summaryData.total_on_progress,
                    )
                  : 0}
              </p>
            </div>
            <div className="rounded-full bg-blue-100 p-3 dark:bg-blue-900">
              <MdPendingActions className="h-6 w-6 text-blue-500 dark:text-blue-300" />
            </div>
          </div>
        </div>

        <div
          className="cursor-pointer rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700"
          onClick={() =>
            handleFilterChange({
              ...filters,
              status: [3],
              lastMessageByRole: [],
            })
          }
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Closed
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {summaryData?.total_closed
                  ? new Intl.NumberFormat("id-ID").format(
                      summaryData.total_closed,
                    )
                  : 0}
              </p>
            </div>
            <div className="rounded-full bg-green-100 p-3 dark:bg-green-900">
              <MdCheckCircle className="h-6 w-6 text-green-500 dark:text-green-300" />
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div
          className="cursor-pointer rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700"
          onClick={() =>
            handleFilterChange({
              ...filters,
              status: [2],
              lastMessageByRole: [],
            })
          }
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Reopen
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {summaryData?.total_reopen
                  ? new Intl.NumberFormat("id-ID").format(
                      summaryData.total_reopen,
                    )
                  : 0}
              </p>
            </div>
            <div className="rounded-full bg-purple-100 p-3 dark:bg-purple-900">
              <MdReplay className="h-6 w-6 text-purple-500 dark:text-purple-300" />
            </div>
          </div>
        </div>

        <div
          className="cursor-pointer rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700"
          onClick={() =>
            handleFilterChange({
              ...filters,
              status: [9],
              lastMessageByRole: [],
            })
          }
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Invalid
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {summaryData?.total_invalid
                  ? new Intl.NumberFormat("id-ID").format(
                      summaryData.total_invalid,
                    )
                  : 0}
              </p>
            </div>
            <div className="rounded-full bg-red-100 p-3 dark:bg-red-900">
              <MdOutlineTimelapse className="h-6 w-6 text-red-500 dark:text-red-300" />
            </div>
          </div>
        </div>

        <div
          className="cursor-pointer rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700"
          onClick={() =>
            handleFilterChange({
              ...filters,
              status: [],
              lastMessageByRole: ["ADMIN"],
            })
          }
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Need User Response
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {summaryData?.total_need_user_response
                  ? new Intl.NumberFormat("id-ID").format(
                      summaryData.total_need_user_response,
                    )
                  : 0}
              </p>
            </div>
            <div className="rounded-full bg-orange-100 p-3 dark:bg-orange-900">
              <MdPerson className="h-6 w-6 text-orange-500 dark:text-orange-300" />
            </div>
          </div>
        </div>

        <div
          className="cursor-pointer rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700"
          onClick={() =>
            handleFilterChange({
              ...filters,
              status: [],
              lastMessageByRole: ["USER"],
            })
          }
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Need Admin Response
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {summaryData?.total_need_admin_response
                  ? new Intl.NumberFormat("id-ID").format(
                      summaryData.total_need_admin_response,
                    )
                  : 0}
              </p>
            </div>
            <div className="rounded-full bg-red-100 p-3 dark:bg-red-900">
              <MdAdminPanelSettings className="h-6 w-6 text-red-500 dark:text-red-300" />
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2 rounded-lg bg-white p-4 shadow-md transition-all duration-300 ease-in-out dark:bg-gray-800">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-center gap-2">
            <FaTable className="text-primary-500 transition-colors duration-200 dark:text-gray-100" />
            <h1 className="text-lg font-medium transition-colors duration-200 dark:text-gray-100">
              Data ticket
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {(filters.status.length > 0 ||
              filters.lastMessageByRole.length > 0) && (
              <Button color="gray" onClick={handleResetFilters}>
                Reset Filter
              </Button>
            )}
            <Button color="gray" onClick={() => setIsFilterModalOpen(true)}>
              <FaFilter className="mr-2 h-3.5 w-3.5" />
              Filter
            </Button>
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
          onRowClick={async (item) => {
            if (!item.is_open) {
              try {
                await axiosInstance.get(`/secure/v1/ticketing/open/${item.id}`);
                queryClient.invalidateQueries({
                  queryKey: ["ticket-category"],
                });
              } catch (err) {
                setError("Failed to open ticket. Please try again.");
              }
            }
            router.push(`/ticket/detail/${item.id}`);
          }}
        />

        <PaginationComponent
          currentPage={currentPage}
          totalPages={data?.data?.pagination?.total_pages || 0}
          totalData={data?.data?.pagination?.total_records || 0}
          pageSize={pageSize}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      </div>

      <FilterModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        onApply={handleFilterChange}
        onReset={handleResetFilters}
        initialValues={{
          search: filters.search,
          status: filters.status.map((value) => ({
            value,
            label:
              statusOptions.find((option) => option.value === value)?.label ||
              "",
          })),
          lastMessageByRole: filters.lastMessageByRole.map((value) => ({
            value,
            label:
              roleOptions.find((option) => option.value === value)?.label || "",
          })),
          startDate: filters.startDate,
          endDate: filters.endDate,
          expedition: Array.isArray(filters.expeditions)
            ? filters.expeditions
                .map((id) => expeditionOptions.find((opt) => opt.value === id))
                .filter((opt): opt is { value: number; label: string } =>
                  Boolean(opt),
                )
            : [],
        }}
        statusOptions={statusOptions}
        roleOptions={roleOptions}
        expeditionOptions={expeditionOptions}
      />

      <Modal
        show={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        dismissible
      >
        <div className="border-b border-gray-200 px-6 py-4">
          <h3 className="text-lg font-medium">Tambah Ticket</h3>
        </div>
        <div className="p-6">
          {error && (
            <Alert
              color="failure"
              icon={HiInformationCircle}
              onDismiss={() => setError("")}
            >
              <span className="font-medium">Error!</span> {error}
            </Alert>
          )}
          <form onSubmit={handleCreateSubmit} className="space-y-4">
            <div>
              <div className="mb-2 block">
                <Label htmlFor="title">Nama Ticket</Label>
              </div>
              <TextInput
                id="title"
                type="text"
                placeholder="Masukkan nama ticket"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button color="gray" onClick={() => setIsCreateModalOpen(false)}>
                Batal
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <div className="flex items-center">
                    <Spinner size="sm" />
                    <span className="ml-2">Loading...</span>
                  </div>
                ) : (
                  "Simpan"
                )}
              </Button>
            </div>
          </form>
        </div>
      </Modal>

      <Modal
        show={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedItem(null);
          setFormData({ title: "" });
        }}
        dismissible
      >
        <div className="border-b border-gray-200 px-6 py-4">
          <h3 className="text-lg font-medium">Edit Ticket</h3>
        </div>
        <div className="p-6">
          {error && (
            <Alert
              color="failure"
              icon={HiInformationCircle}
              onDismiss={() => setError("")}
            >
              <span className="font-medium">Error!</span> {error}
            </Alert>
          )}
          <form onSubmit={handleEdit} className="space-y-4">
            <div>
              <div className="mb-2 block">
                <Label htmlFor="title">Nama Ticket</Label>
              </div>
              <TextInput
                id="title"
                type="text"
                placeholder="Masukkan nama kategori"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                color="gray"
                onClick={() => {
                  setIsEditModalOpen(false);
                  setSelectedItem(null);
                  setFormData({ title: "" });
                }}
              >
                Batal
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <div className="flex items-center">
                    <Spinner size="sm" />
                    <span className="ml-2">Loading...</span>
                  </div>
                ) : (
                  "Simpan"
                )}
              </Button>
            </div>
          </form>
        </div>
      </Modal>

      <ConfirmModal
        show={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        cancelText="Batal"
        confirmText="Hapus"
        message={`Apakah Anda yakin ingin menghapus kategori ticket ${selectedItem?.title}?`}
      />
    </div>
  );
}
