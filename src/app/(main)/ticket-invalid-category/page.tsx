"use client";

import axiosInstance from "@/components/providers/axios-instance";
import ConfirmModal from "@/components/utilities/confirm-modal/confirm-modal";
import { PaginationComponent } from "@/components/utilities/pagination/pagination";
import DataTableComponent from "@/components/utilities/table-data/table-data";
import { Column } from "@/components/utilities/table-data/types";
import { PayloadTicketCategoryPagination } from "@/services/ticket-category/types";
import { getDataTicketInvalidCategoryPagination } from "@/services/ticket-invalid-category/ticket-category-service";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  Button,
  Label,
  Modal,
  Spinner,
  TextInput,
} from "flowbite-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FaPencilAlt, FaPlus, FaTrash } from "react-icons/fa";
import { FaTable } from "react-icons/fa6";
import { HiCheckCircle, HiInformationCircle } from "react-icons/hi";

export default function TicketPage() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const router = useRouter();

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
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

  const onPageChange = (page: number) => setCurrentPage(page);
  const onPageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["ticket-category", currentPage, pageSize],
    queryFn: () =>
      getDataTicketInvalidCategoryPagination({
        page: currentPage,
        page_size: pageSize,
      } as PayloadTicketCategoryPagination),
    retry: 1,
    retryDelay: 1000,
  });

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsSubmitting(true);

    try {
      await axiosInstance.post("/secure/v1/ticket_invalid_category/create", {
        title: formData.title,
      });

      // Reset form and close modal
      setFormData({ title: "" });
      setIsCreateModalOpen(false);
      setSuccess("Kategori ticket berhasil ditambahkan");

      // Refetch the data
      queryClient.invalidateQueries({ queryKey: ["ticket-category"] });
    } catch (err) {
      setError("Failed to create ticket category. Please try again.");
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
      await axiosInstance.put(
        `/secure/v1/ticket_invalid_category/${selectedItem.id}`,
        {
          title: formData.title,
        },
      );

      // Reset form and close modal
      setFormData({ title: "" });
      setIsEditModalOpen(false);
      setSelectedItem(null);
      setSuccess("Kategori ticket berhasil diperbarui");

      // Refetch the data
      queryClient.invalidateQueries({ queryKey: ["ticket-category"] });
    } catch (err) {
      setError("Failed to update ticket category. Please try again.");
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
        `/secure/v1/ticket_invalid_category/${selectedItem.id}`,
      );
      setIsDeleteModalOpen(false);
      setSuccess("Kategori ticket berhasil dihapus");
      queryClient.invalidateQueries({ queryKey: ["ticket-category"] });
    } catch (err) {
      setError("Failed to delete ticket category. Please try again.");
    } finally {
      setIsDeleting(false);
      setSelectedItem(null);
    }
  };

  const handleEditClick = async (item: any) => {
    setIsLoading(true);
    try {
      const response = await axiosInstance.get(
        `/secure/v1/ticket_invalid_category/${item.id}`,
      );
      setSelectedItem(response.data.data);
      setFormData({ title: response.data.data.title });
      setIsEditModalOpen(true);
    } catch (err) {
      setError("Failed to fetch ticket category data. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const columns: Column[] = [
    {
      header: "Kategori",
      accessor: "title",
    },
    {
      header: "Act",
      accessor: "action",
      cell: (item) => {
        return (
          <div className="flex justify-start gap-2">
            <button
              className="cursor-pointer rounded bg-green-50 p-1.5 text-green-500 transition-colors hover:bg-green-100 disabled:cursor-default disabled:opacity-50 dark:bg-gray-700 dark:hover:bg-gray-600"
              title="Edit"
              onClick={() => handleEditClick(item)}
              disabled={isLoading}
            >
              <FaPencilAlt className="h-3.5 w-3.5" />
            </button>
            <button
              className="cursor-pointer rounded bg-red-50 p-1.5 text-red-500 transition-colors hover:bg-red-100 disabled:cursor-default disabled:opacity-50 dark:bg-gray-700 dark:hover:bg-gray-600"
              title="Hapus"
              onClick={() => {
                setSelectedItem({ id: item.id, title: item.title });
                setIsDeleteModalOpen(true);
              }}
            >
              <FaTrash className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      },
    },
  ];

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
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="flex items-center gap-2">
          <FaTable className="text-primary-500 transition-colors duration-200 dark:text-gray-100" />
          <h1 className="text-lg font-medium transition-colors duration-200 dark:text-gray-100">
            Data kategori invalid ticket
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Button
            className="bg-primary-500"
            onClick={() => setIsCreateModalOpen(true)}
          >
            <FaPlus className="h-3.5 w-3.5" />
            Tambah kategori ticket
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
      />

      <PaginationComponent
        currentPage={currentPage}
        totalPages={data?.data?.pagination?.total_pages || 0}
        totalData={data?.data?.pagination?.total_records || 0}
        pageSize={pageSize}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />

      <Modal
        show={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        dismissible
      >
        <div className="border-b border-gray-200 px-6 py-4">
          <h3 className="text-lg font-medium">Tambah Kategori Ticket</h3>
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
                <Label htmlFor="title">Nama Kategori</Label>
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
          <h3 className="text-lg font-medium">Edit Kategori Ticket</h3>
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
                <Label htmlFor="title">Nama Kategori</Label>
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
