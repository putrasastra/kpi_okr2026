"use client";

import axiosInstance from "@/components/providers/axios-instance";
import FilterModal from "@/components/ticket/filter-modal";
import ConfirmModal from "@/components/utilities/confirm-modal/confirm-modal";
import { PaginationComponent } from "@/components/utilities/pagination/pagination";
import type { Option } from "@/components/utilities/react-select/types";
import DataTableComponent from "@/components/utilities/table-data/table-data";
import { Column } from "@/components/utilities/table-data/types";
import { API_URLS } from "@/lib/api-urls";
import { getExpeditionList } from "@/services/expedition/expedition-service";
import { getImageUrlS3 } from "@/services/file-services/file-services";
import { getAllTicketCategories } from "@/services/ticket-category/ticket-category-service";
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
  TabItem,
  Tabs,
  TextInput,
} from "flowbite-react";
import moment from "moment";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useDropzone } from "react-dropzone";
import { FaEye } from "react-icons/fa";
import { FaFilter, FaTable } from "react-icons/fa6";
import { HiCheckCircle, HiInformationCircle } from "react-icons/hi";
import {
  MdAddBox,
  MdAdminPanelSettings,
  MdCheckCircle,
  MdOutlineTimelapse,
  MdPending,
  MdPendingActions,
  MdPerson,
  MdReplay,
  MdStickyNote2,
} from "react-icons/md";
import Select from "react-select";
import * as XLSX from "xlsx";

interface TicketSummary {
  total_ticket: number;
  total_pending: number;
  total_on_progress: number;
  total_closed: number;
  total_reopen: number;
  total_invalid: number;
  total_need_user_response: number;
  total_need_admin_response: number;
  total_pending_expedition: number;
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
  status: StatusOption[];
  lastMessageByRole: RoleOption[];
  startDate: string;
  endDate: string;
}

// Extend Option type for deliveryOptions
interface DeliveryOption extends Option {
  id: number;
}

// Simple debounce implementation
function debounceFn<T extends (...args: any[]) => void>(fn: T, delay: number) {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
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

  const [manualForm, setManualForm] = useState<{
    category: Option | null;
    salesId: DeliveryOption | null;
    subject: string;
    message: string;
    attachment: string;
  }>({
    category: null,
    salesId: null,
    subject: "",
    message: "",
    attachment: "",
  });
  const [manualFormError, setManualFormError] = useState<{
    category?: string;
    salesId?: string;
    subject?: string;
    message?: string;
    attachment?: string;
  }>({});
  const [categories, setCategories] = useState<Option[]>([]);
  const [salesOptions, setSalesOptions] = useState<Option[]>([]);
  const [isManualSubmitting, setIsManualSubmitting] = useState(false);
  const [deliveryOptions, setDeliveryOptions] = useState<DeliveryOption[]>([]);
  const [isDeliveryLoading, setIsDeliveryLoading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [droppedFile, setDroppedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [sending, setSending] = useState(false);
  const [file, setFile] = useState<{ url: string; filename: string } | null>(
    null,
  );
  const [importRows, setImportRows] = useState<any[]>([]);
  const [importStatus, setImportStatus] = useState<
    {
      status: "pending" | "success" | "failed";
      message?: string;
      s3file?: string;
    }[]
  >([]);
  const [importSummary, setImportSummary] = useState({
    pending: 0,
    success: 0,
    failed: 0,
  });
  const [isProcessingImport, setIsProcessingImport] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

  // Fetch categories on modal open
  useEffect(() => {
    if (isCreateModalOpen) {
      getAllTicketCategories().then((res) => {
        setCategories(
          (res?.data || []).map((cat: { id: number; title: string }) => ({
            value: cat.id,
            label: cat.title,
          })),
        );
      });
      // Simulate sales options (should be fetched from API)
      setSalesOptions([
        { value: "SALES123", label: "SALES123" },
        { value: "SALES456", label: "SALES456" },
        { value: "SALES789", label: "SALES789" },
      ]);
    }
  }, [isCreateModalOpen]);

  const statusOptions: StatusOption[] = [
    { value: 0, label: "Pending" },
    { value: 1, label: "On Progress" },
    { value: 2, label: "Reopened" },
    { value: 3, label: "Closed" },
    { value: 9, label: "Invalid" },
    { value: 10, label: "Pending expedition" },
  ];

  const roleOptions: RoleOption[] = [
    { value: "ADMIN", label: "Admin" },
    { value: "USER", label: "User" },
    { value: "EXPEDITION", label: "Ekspedisi" },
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

  const validateManualForm = () => {
    const err: typeof manualFormError = {};
    // DEBUG: log the attachment value
    console.log("Attachment value:", manualForm.attachment);
    if (!manualForm.category) err.category = "Kategori harus diisi";
    if (!manualForm.salesId) err.salesId = "Delivery number harus diisi";
    if (!manualForm.subject) err.subject = "Subject harus diisi";
    if (!manualForm.message) err.message = "Pesan harus diisi";
    // Accept any non-empty string for attachment
    if (
      !manualForm.attachment ||
      typeof manualForm.attachment !== "string" ||
      manualForm.attachment.trim() === ""
    ) {
      err.attachment = "Lampiran harus diisi";
    }
    setManualFormError(err);
    return Object.keys(err).length === 0;
  };

  const handleManualSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validateManualForm()) return;
    setIsManualSubmitting(true);
    setError("");
    setSuccess("");
    try {
      // Replace with actual API call
      await axiosInstance.post(
        `${API_URLS.BASE_URL}/secure/v1/ticketing/create?user_id=${session?.user?.id}`,
        {
          category_id: manualForm.category?.value,
          ftsalesh_id: manualForm.salesId?.id, // use id, not delivery_number
          subject: manualForm.subject,
          message: manualForm.message,
          attachment: [manualForm.attachment],
        },
      );
      setSuccess("Ticket berhasil ditambahkan");
      setIsCreateModalOpen(false);
      setManualForm({
        category: null,
        salesId: null,
        subject: "",
        message: "",
        attachment: "",
      });
      queryClient.invalidateQueries({ queryKey: ["ticket-category"] });
    } catch (err) {
      setError("Gagal membuat ticket. Silakan coba lagi.");
    } finally {
      setIsManualSubmitting(false);
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    setError("");
    setSuccess("");
    setIsSubmitting(true);

    try {
      await axiosInstance.put(
        `${API_URLS.BASE_URL}/secure/v1/ticket/${selectedItem.id}`,
        {
          title: formData.title,
        },
      );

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
      await axiosInstance.delete(
        `${API_URLS.BASE_URL}/secure/v1/ticket/${selectedItem.id}`,
      );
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
          <span>{item.created_by}</span>
          <br />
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
                      : item.status == 10
                        ? "text-purple-600"
                        : "text-red-600"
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
                    : item.status == 10
                      ? "Pending expedition"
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
          <span>{item.created_by_user ?? "-"}</span>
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

  const fetchDeliveryOptions = debounceFn(async (input: string) => {
    if (!input || input.length < 3) {
      setDeliveryOptions([]);
      return;
    }
    setIsDeliveryLoading(true);
    try {
      const res = await axiosInstance.get(
        `${API_URLS.BASE_URL}/secure/v1/ticketing/search?user_id=${session?.user?.id}&delivery_number=${encodeURIComponent(input)}`,
      );
      const data = res.data?.data || [];
      setDeliveryOptions(
        data
          .filter((item: any) => item.delivery_number)
          .map((item: any) => ({
            value: item.delivery_number,
            label: `${item.delivery_number} - ${item.receiver_name} - ${item.warehouse_code}`,
            id: item.id, // include id
          })),
      );
    } catch (err) {
      setDeliveryOptions([]);
    } finally {
      setIsDeliveryLoading(false);
    }
  }, 400);

  // DropzoneArea component
  function DropzoneArea() {
    const { getRootProps, getInputProps, isDragActive } = useDropzone({
      accept: { "image/*": [] },
      multiple: false,
      onDrop: (acceptedFiles) => {
        if (acceptedFiles && acceptedFiles.length > 0) {
          setDroppedFile(acceptedFiles[0]);
        }
      },
    });
    return (
      <div
        {...getRootProps()}
        className={`flex h-32 w-full cursor-pointer items-center justify-center rounded border-2 border-dashed transition-colors ${
          isDragActive
            ? "border-blue-500 bg-blue-50"
            : "border-gray-300 bg-gray-100"
        }`}
      >
        <input {...getInputProps()} />
        {isDragActive ? (
          <p>Drop the file here ...</p>
        ) : (
          <p>Drag & drop a file here, or click to select</p>
        )}
      </div>
    );
  }

  // Helper to fetch and upload image to S3
  async function uploadImageToS3(url: string): Promise<string | null> {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const formData = new FormData();
      formData.append("file", blob, "imported_image.jpg");
      const res = await axiosInstance.post(
        `/open-api/v1/s3/upload?folder=temp`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );
      return res.data.data.filename;
    } catch (err) {
      return null;
    }
  }

  // Excel file handler
  function handleExcelFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const data = new Uint8Array(evt.target?.result as ArrayBuffer);
      const workbook = XLSX.read(data, { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });
      // Assume first row is header
      const [header, ...body] = rows;
      const mapped = (body as any[][]).map((row) => ({
        timestamp: row[0],
        delivery_number: row[1],
        keterangan: row[2],
        link_konfirmasi: row[3],
      }));
      setImportRows(mapped);
      setImportStatus(mapped.map(() => ({ status: "pending" })));
      setImportSummary({ pending: mapped.length, success: 0, failed: 0 });
    };
    reader.readAsArrayBuffer(file);
  }

  // Process import
  async function processImportRows() {
    setIsProcessingImport(true);
    let pending = 0,
      success = 0,
      failed = 0;
    const newStatus = [...importStatus];
    for (let i = 0; i < importRows.length; i++) {
      let s3file = null;
      let status: "success" | "failed" = "success";
      let message = "";
      try {
        // If link_konfirmasi is an image URL, upload to S3
        if (
          importRows[i].link_konfirmasi &&
          (importRows[i].link_konfirmasi.endsWith(".jpg") ||
            importRows[i].link_konfirmasi.endsWith(".png"))
        ) {
          s3file = await uploadImageToS3(importRows[i].link_konfirmasi);
          if (!s3file) throw new Error("Upload failed");
        }
        // Create ticket (simulate minimal payload)
        await axiosInstance.post(
          `${API_URLS.BASE_URL}/secure/v1/ticketing/create-import?user_id=${session?.user?.id}`,
          {
            // You may need to map delivery_number to id if needed
            created_at: importRows[i].timestamp,
            message: importRows[i].keterangan,
            delivery_number: importRows[i].delivery_number,
            attachment: s3file ? [s3file] : [importRows[i].link_konfirmasi],
            // Add other fields as needed
          },
        );
        newStatus[i] = { status: "success", s3file: s3file || undefined };
        success++;
      } catch (err) {
        newStatus[i] = {
          status: "failed",
          message: (err as any)?.message || "Failed",
        };
        failed++;
      }
      pending = importRows.length - (success + failed);
      setImportStatus([...newStatus]);
      setImportSummary({ pending, success, failed });
    }
    setIsProcessingImport(false);
  }

  // Add a helper to reset all import state
  function resetImportState() {
    setImportRows([]);
    setImportStatus([]);
    setImportSummary({ pending: 0, success: 0, failed: 0 });
    setIsProcessingImport(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  // Update exportFailedRows to export as Excel
  function exportFailedRows() {
    const failedRows = importRows
      .map((row, idx) => ({
        ...row,
        status: importStatus[idx]?.status,
        error: importStatus[idx]?.message,
      }))
      .filter((row) => row.status === "failed");
    if (failedRows.length === 0) return;
    // Convert to Excel
    const ws = XLSX.utils.json_to_sheet(failedRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Failed Imports");
    const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const blob = new Blob([wbout], { type: "application/octet-stream" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "failed_imports.xlsx";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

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
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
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
              status: [10],
              lastMessageByRole: [],
            })
          }
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Pending expedition
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {summaryData?.total_pending_expedition
                  ? new Intl.NumberFormat("id-ID").format(
                      summaryData.total_pending_expedition,
                    )
                  : 0}
              </p>
            </div>
            <div className="rounded-full bg-cyan-100 p-3 dark:bg-cyan-900">
              <MdAddBox className="h-6 w-6 text-cyan-500 dark:text-cyan-300" />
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
      <div
        className={
          session?.user?.role != "ROLE_EKSPEDISI"
            ? "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
            : "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-2"
        }
      >
        {session?.user?.role != "ROLE_EKSPEDISI" && (
          <>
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
          </>
        )}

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
            <Button color="blue" onClick={() => setIsCreateModalOpen(true)}>
              + Buat Ticket Baru
            </Button>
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
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h3 className="text-lg font-medium">Buat Ticket Baru</h3>
          <Button
            color={"white"}
            onClick={() => {
              resetImportState();
              return setIsCreateModalOpen(false);
            }}
          >
            X
          </Button>
        </div>
        <div className="p-6">
          {/* Tabs for Manual and Import Excel */}
          <Tabs aria-label="Buat Ticket Tabs" variant="default">
            <TabItem active title="Manual">
              <form className="space-y-4" onSubmit={handleManualSubmit}>
                <div>
                  <Label htmlFor="category">Kategori</Label>
                  <Select
                    id="category"
                    name="category"
                    placeholder="Pilih kategori"
                    options={categories}
                    value={manualForm.category}
                    onChange={(opt) =>
                      setManualForm((f) => ({ ...f, category: opt }))
                    }
                    isClearable
                    isSearchable
                  />
                  {manualFormError.category && (
                    <div className="mt-1 text-xs text-red-500">
                      {manualFormError.category}
                    </div>
                  )}
                </div>
                <div>
                  <Label htmlFor="salesId">Delivery number</Label>
                  <Select
                    id="salesId"
                    name="salesId"
                    placeholder="Cari delivery number minimal 3 huruf"
                    options={deliveryOptions}
                    value={manualForm.salesId}
                    onInputChange={(input) => {
                      fetchDeliveryOptions(input);
                    }}
                    onChange={(opt) =>
                      setManualForm((f) => ({ ...f, salesId: opt }))
                    }
                    isClearable
                    isSearchable
                    isLoading={isDeliveryLoading}
                  />
                  {manualFormError.salesId && (
                    <div className="mt-1 text-xs text-red-500">
                      {manualFormError.salesId}
                    </div>
                  )}
                </div>
                <div>
                  <Label htmlFor="subject">Subject</Label>
                  <TextInput
                    id="subject"
                    placeholder="Follow up, Ubah status, dll"
                    value={manualForm.subject}
                    onChange={(e) =>
                      setManualForm((f) => ({ ...f, subject: e.target.value }))
                    }
                    required
                  />
                  {manualFormError.subject && (
                    <div className="mt-1 text-xs text-red-500">
                      {manualFormError.subject}
                    </div>
                  )}
                </div>
                <div>
                  <Label htmlFor="message">Pesan</Label>
                  <textarea
                    id="message"
                    className="w-full rounded-lg border border-gray-300 p-2 text-sm"
                    placeholder="Tulis pesan yang ingin disampaikan"
                    value={manualForm.message}
                    onChange={(e) =>
                      setManualForm((f) => ({ ...f, message: e.target.value }))
                    }
                    rows={4}
                    required
                  />
                  {manualFormError.message && (
                    <div className="mt-1 text-xs text-red-500">
                      {manualFormError.message}
                    </div>
                  )}
                </div>
                <div>
                  <Label>Lampiran</Label>
                  {manualForm.attachment ? (
                    <div className="mb-2 flex items-center gap-2">
                      {/* <span className="text-xs text-green-700">
                        {manualForm.attachment}
                      </span> */}
                      {/* Preview image if available */}
                      <img
                        src={getImageUrlS3(manualForm.attachment)}
                        alt="Preview"
                        className="h-52 w-52 rounded border object-contain"
                        style={{ background: "#f9f9f9" }}
                        onError={(e) =>
                          (e.currentTarget.style.display = "none")
                        }
                      />
                      <Button
                        color="gray"
                        size="xs"
                        onClick={() =>
                          setManualForm((f) => ({ ...f, attachment: "" }))
                        }
                      >
                        Hapus
                      </Button>
                    </div>
                  ) : (
                    <Button
                      color="gray"
                      onClick={() => setShowUploadModal(true)}
                      type="button"
                    >
                      Upload File
                    </Button>
                  )}
                  {manualFormError.attachment && (
                    <div className="mt-1 text-xs text-red-500">
                      {manualFormError.attachment}
                    </div>
                  )}
                </div>
                <Modal
                  show={showUploadModal}
                  onClose={() => setShowUploadModal(false)}
                  size="md"
                  dismissible
                >
                  <div className="relative flex flex-col items-center p-6">
                    {/* Close button top right */}
                    <button
                      className="absolute top-2 right-2 rounded-full p-2 text-gray-500 transition hover:bg-gray-200"
                      aria-label="Close upload modal"
                      onClick={() => setShowUploadModal(false)}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={2}
                        stroke="currentColor"
                        className="h-5 w-5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                    <h3 className="mb-4 text-lg font-medium">
                      Upload Attachment
                    </h3>
                    <DropzoneArea />
                    {sending && (
                      <div className="my-4 w-full">
                        <div className="h-2 w-full rounded bg-gray-200">
                          <div
                            className="h-2 rounded bg-blue-500 transition-all"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                        <div className="mt-1 text-center text-xs text-gray-600">
                          {uploadProgress}%
                        </div>
                      </div>
                    )}
                    {droppedFile && (
                      <div className="mt-4 w-full text-center">
                        <span className="mb-2 block">{droppedFile.name}</span>
                        <Button
                          color="dark"
                          className="w-full"
                          onClick={async () => {
                            setSending(true);
                            setUploadProgress(0);
                            const formData = new FormData();
                            formData.append("file", droppedFile);
                            try {
                              const res = await axiosInstance.post(
                                `/open-api/v1/s3/upload?folder=temp`,
                                formData,
                                {
                                  headers: {
                                    "Content-Type": "multipart/form-data",
                                  },
                                  onUploadProgress: (progressEvent) => {
                                    if (progressEvent.total) {
                                      setUploadProgress(
                                        Math.round(
                                          (progressEvent.loaded * 100) /
                                            progressEvent.total,
                                        ),
                                      );
                                    }
                                  },
                                },
                              );
                              setFile({
                                url: res.data.data.url,
                                filename: res.data.data.filename,
                              });
                              setManualForm((f) => ({
                                ...f,
                                attachment: res.data.data.filename,
                              }));
                              setShowUploadModal(false);
                              setDroppedFile(null);
                            } catch (err) {
                              alert("Upload failed");
                            } finally {
                              setSending(false);
                              setUploadProgress(0);
                            }
                          }}
                          disabled={sending}
                        >
                          {sending ? <Spinner size="sm" /> : "Upload"}
                        </Button>
                      </div>
                    )}
                  </div>
                </Modal>
                <div className="flex justify-end gap-2">
                  <Button
                    color="gray"
                    onClick={() => {
                      resetImportState();
                      return setIsCreateModalOpen(false);
                    }}
                    type="button"
                  >
                    Batal
                  </Button>
                  <Button type="submit" disabled={isManualSubmitting}>
                    {isManualSubmitting ? <Spinner size="sm" /> : "Simpan"}
                  </Button>
                </div>
              </form>
            </TabItem>
            <TabItem title="Import Excel">
              <div className="mb-4 flex items-center gap-4">
                <label className="inline-flex cursor-pointer items-center rounded bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleExcelFile}
                    className="hidden"
                  />
                  <span>📁 Import Excel</span>
                </label>
                {importRows.length > 0 && (
                  <span className="ml-2 font-medium text-green-600">
                    ✔ File loaded
                  </span>
                )}
              </div>
              {importRows.length > 0 && (
                <div className="relative">
                  <button
                    className="absolute top-2 right-2 z-10 rounded-full p-2 text-gray-500 transition hover:bg-gray-200"
                    aria-label="Close import preview"
                    onClick={resetImportState}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                      stroke="currentColor"
                      className="h-5 w-5"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                  <div className="mb-4 max-h-[500px] overflow-x-auto overflow-y-auto rounded-lg border shadow">
                    <table className="min-w-full text-xs">
                      <thead className="sticky top-0 z-10 bg-gray-100">
                        <tr>
                          <th className="border px-2 py-2">Timestamp</th>
                          <th className="border px-2 py-2">Delivery Number</th>
                          <th className="border px-2 py-2">Keterangan</th>
                          <th className="border px-2 py-2">Link konfirmasi</th>
                          <th className="border px-2 py-2">Preview</th>
                          <th className="border px-2 py-2">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {importRows.map((row, idx) => (
                          <tr
                            key={idx}
                            className={
                              idx % 2 === 0 ? "bg-white" : "bg-gray-50"
                            }
                          >
                            <td className="border px-2 py-2">
                              {row.timestamp}
                            </td>
                            <td className="border px-2 py-2">
                              {row.delivery_number}
                            </td>
                            <td className="border px-2 py-2">
                              {row.keterangan}
                            </td>
                            <td className="border px-2 py-2">
                              {row.link_konfirmasi && (
                                <a
                                  href={row.link_konfirmasi}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="break-all text-blue-600 underline"
                                >
                                  {row.link_konfirmasi}
                                </a>
                              )}
                            </td>
                            <td className="border px-2 py-2">
                              {typeof importStatus[idx]?.s3file === "string" &&
                              importStatus[idx].s3file ? (
                                <img
                                  src={getImageUrlS3(
                                    (importStatus[idx].s3file as string) || "",
                                  )}
                                  alt="preview"
                                  className="h-12 w-12 rounded border bg-white object-cover shadow transition-transform duration-200 hover:scale-150"
                                />
                              ) : row.link_konfirmasi &&
                                (row.link_konfirmasi.endsWith(".jpg") ||
                                  row.link_konfirmasi.endsWith(".png")) ? (
                                <img
                                  src={row.link_konfirmasi}
                                  alt="preview"
                                  className="h-12 w-12 rounded border bg-white object-cover shadow transition-transform duration-200 hover:scale-150"
                                />
                              ) : null}
                            </td>
                            <td className="border px-2 py-2">
                              {importStatus[idx]?.status === "pending" && (
                                <span className="inline-block rounded bg-yellow-100 px-2 py-1 text-xs text-yellow-800">
                                  Pending
                                </span>
                              )}
                              {importStatus[idx]?.status === "success" && (
                                <span className="inline-block rounded bg-green-100 px-2 py-1 text-xs text-green-800">
                                  Success
                                </span>
                              )}
                              {importStatus[idx]?.status === "failed" && (
                                <span className="inline-block rounded bg-red-100 px-2 py-1 text-xs text-red-800">
                                  Failed
                                </span>
                              )}
                              {importStatus[idx]?.status === "failed" &&
                                importStatus[idx]?.message && (
                                  <span className="mt-1 block text-xs text-red-500">
                                    {importStatus[idx]?.message}
                                  </span>
                                )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="my-2 flex gap-4 text-sm">
                    <span className="rounded bg-yellow-100 px-3 py-1 text-yellow-800">
                      Pending: {importSummary.pending}
                    </span>
                    <span className="rounded bg-green-100 px-3 py-1 text-green-800">
                      Success: {importSummary.success}
                    </span>
                    <span className="rounded bg-red-100 px-3 py-1 text-red-800">
                      Failed: {importSummary.failed}
                    </span>
                  </div>
                  {importSummary.failed > 0 && (
                    <Button
                      color="red"
                      onClick={exportFailedRows}
                      className="mb-2"
                    >
                      Export Failed
                    </Button>
                  )}
                  <div className="mt-4 flex items-center gap-x-2">
                    {importSummary.pending === 0 &&
                    (importSummary.success > 0 || importSummary.failed > 0) ? (
                      <Button
                        color="blue"
                        onClick={resetImportState}
                        type="button"
                      >
                        Selesai
                      </Button>
                    ) : (
                      <Button
                        color="gray"
                        onClick={() => {
                          resetImportState();
                          return setIsCreateModalOpen(false);
                        }}
                        type="button"
                      >
                        Batal
                      </Button>
                    )}
                    <Button
                      className="bg-blue-600 px-6 py-2 text-white transition hover:bg-blue-700"
                      onClick={processImportRows}
                      disabled={
                        isProcessingImport || importSummary.pending === 0
                      }
                    >
                      {isProcessingImport ? <Spinner size="sm" /> : "Process"}
                    </Button>
                  </div>
                </div>
              )}
            </TabItem>
          </Tabs>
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
