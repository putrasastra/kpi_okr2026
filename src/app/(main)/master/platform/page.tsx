"use client";

import DataTableComponent from "@/components/utilities/table-data/table-data";
import {
  getAllPlatforms,
  deletePlatforms,
  createPlatforms,
  updatePlatforms,
} from "@/services/platform/platform-service";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { FaTable, FaPencilAlt, FaTrashAlt } from "react-icons/fa";
import ConfirmationModal from "@/components/utilities/confirm-modal/confirm-modal";
import InputPlatformModal from "@/components/master/platform/InputPlatformModal";
import { Button } from "flowbite-react";
import { HiOutlinePlusCircle } from "react-icons/hi";
import { PlatformFormValues } from "@/components/master/platform/types";
import { Column } from "@/components/utilities/table-data/types";
import { getImageUrl } from "@/services/file-services/file-services";
import toast from "react-hot-toast";
import { PlatformData } from "./types";
import Image from "next/image";

const MasterPlatformPage = () => {
  const queryClient = useQueryClient();

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [platformToDelete, setPlatformToDelete] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlatform, setEditingPlatform] = useState<{
    id: number;
    name: string;
    icon_url: string;
    color_code: string;
  } | null>(null);

  const { data, refetch, isPending, isError } = useQuery({
    queryKey: ["platform"],
    queryFn: () => getAllPlatforms(),
    retry: 1,
    retryDelay: 1000,
  });

  const deleteMutation = useMutation({
    mutationFn: deletePlatforms,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["platform"] });
      setShowDeleteModal(false);
      setPlatformToDelete(null);
    },
  });

  const createMutation = useMutation({
    mutationFn: createPlatforms,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["platform"] });
      setIsModalOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: PlatformFormValues }) =>
      updatePlatforms(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["platform"] });
      setIsModalOpen(false);
      setEditingPlatform(null);
    },
    onError: (error) => {
      console.log(error);
    },
  });

  const handleEdit = (item: PlatformData) => {
    setEditingPlatform({
      id: item.id,
      name: item.name,
      icon_url: item.icon_url || "",
      color_code: item.color_code || "",
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id: number) => {
    setPlatformToDelete(id);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (platformToDelete) {
      await toast.promise(deleteMutation.mutateAsync(platformToDelete), {
        loading: "Menghapus data...",
        success: "Data berhasil dihapus!",
        error: (err) => `Gagal menghapus: ${err.message}`,
      });
    }
  };

  const handleOpenModal = (platform?: {
    id: number;
    name: string;
    icon_url: string;
    color_code: string;
  }) => {
    if (platform) {
      setEditingPlatform(platform);
    } else {
      setEditingPlatform(null);
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (values: PlatformFormValues) => {
    if (editingPlatform) {
      await toast.promise(
        updateMutation.mutateAsync({ id: editingPlatform.id, data: values }),
        {
          loading: "Menyimpan perubahan...",
          success: "Data berhasil diperbarui!",
          error: (err) => `Gagal memperbarui: ${err.message}`,
        },
      );
    } else {
      await toast.promise(createMutation.mutateAsync(values), {
        loading: "Menyimpan perubahan...",
        success: "Data berhasil diperbarui!",
        error: (err) => `Gagal memperbarui: ${err.message}`,
      });
    }
  };

  const columns: Column[] = [
    {
      header: "Nama Platform",
      accessor: "name",
    },
    {
      header: "Icon URL",
      accessor: "icon_url",
      cell: (item) => (
        <>
          <Image
            src={getImageUrl(item.icon_url, "original")}
            alt="Preview"
            className="h-12 w-auto object-contain p-2"
            width={100}
            height={100}
          />
        </>
      ),
    },
    {
      header: "Kode Warna",
      accessor: "color_code",
    },
    {
      header: "Act",
      accessor: "act",
      cell: (item: PlatformData) => (
        <div className="flex justify-start gap-2">
          <button
            onClick={() => handleEdit(item)}
            className="cursor-pointer rounded bg-blue-50 p-1.5 text-blue-500 transition-colors hover:bg-blue-100 dark:bg-gray-700 dark:hover:bg-gray-600"
            title="Edit"
          >
            <FaPencilAlt size={14} />
          </button>
          <button
            onClick={() => handleDelete(item.id)}
            className="cursor-pointer rounded bg-red-50 p-1.5 text-red-500 transition-colors hover:bg-red-100 dark:bg-gray-700 dark:hover:bg-gray-600"
            title="Delete"
          >
            <FaTrashAlt size={14} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-7 rounded-lg bg-white p-4 shadow-md transition-colors duration-200 dark:bg-gray-800">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="flex items-center gap-2">
          <FaTable className="text-primary-500 transition-colors duration-200 dark:text-gray-100" />
          <h1 className="text-lg font-medium transition-colors duration-200 dark:text-gray-100">
            Data Platform
          </h1>
        </div>
        <Button
          size="sm"
          className="bg-primary-500 hover:bg-primary-600 w-full cursor-pointer font-normal shadow md:w-fit dark:bg-gray-700 dark:hover:bg-gray-600"
          onClick={() => handleOpenModal()}
        >
          <HiOutlinePlusCircle className="mr-2 h-5 w-5" />
          Tambah Platform
        </Button>
      </div>

      <DataTableComponent
        data={data?.data}
        columns={columns}
        isPending={isPending}
        isError={isError}
        refetch={refetch}
        showNumbering={true}
        currentPage={1}
        pageSize={10}
      />

      <ConfirmationModal
        show={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={confirmDelete}
        message="Are you sure you want to delete this platform?"
      />

      <InputPlatformModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
        initialValues={
          editingPlatform
            ? {
                name: editingPlatform.name,
                icon_url: editingPlatform.icon_url,
                color_code: editingPlatform.color_code,
              }
            : undefined
        }
        isEdit={!!editingPlatform}
      />
    </div>
  );
};

export default MasterPlatformPage;
