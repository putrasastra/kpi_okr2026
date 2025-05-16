"use client";

import DataTableComponent from "@/components/utilities/table-data/table-data";
import {
  getAllCampaigns,
  deleteCampaigns,
  createCampaigns,
  updateCampaigns,
} from "@/services/campaign/campaign-services";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { FaTable, FaPencilAlt, FaTrashAlt } from "react-icons/fa";
import ConfirmationModal from "@/components/utilities/confirm-modal/confirm-modal";
import InputCampaignModal from "@/components/master/campaign/InputCampaignModal";
import { Button } from "flowbite-react";
import { HiOutlinePlusCircle } from "react-icons/hi";
import { CampaignFormValues } from "@/components/master/campaign/types";
import toast from "react-hot-toast";
import { CampaignData } from "./types";

const MasterCampaignPage = () => {
  const queryClient = useQueryClient();

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [campaignToDelete, setCampaignToDelete] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<{
    id: number;
    name: string;
  } | null>(null);

  const { data, refetch, isPending, isError } = useQuery({
    queryKey: ["campaign"],
    queryFn: () => getAllCampaigns(),
    retry: 1,
    retryDelay: 1000,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCampaigns,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campaign"] });
      setShowDeleteModal(false);
      setCampaignToDelete(null);
    },
  });

  const createMutation = useMutation({
    mutationFn: createCampaigns,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campaign"] });
      setIsModalOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: CampaignFormValues }) =>
      updateCampaigns(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campaign"] });
      setIsModalOpen(false);
      setEditingCampaign(null);
    },
  });

  const handleEdit = (id: number, name: string) => {
    setEditingCampaign({ id, name });
    setIsModalOpen(true);
  };

  const handleDelete = (id: number) => {
    setCampaignToDelete(id);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (campaignToDelete) {
      await toast.promise(deleteMutation.mutateAsync(campaignToDelete), {
        loading: "Menghapus data...",
        success: "Data berhasil dihapus!",
        error: (err) => `Gagal menghapus: ${err.message}`,
      });
    }
  };

  const handleOpenModal = (campaign?: { id: number; name: string }) => {
    if (campaign) {
      setEditingCampaign(campaign);
    } else {
      setEditingCampaign(null);
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (values: CampaignFormValues) => {
    if (editingCampaign) {
      await toast.promise(
        updateMutation.mutateAsync({ id: editingCampaign.id, data: values }),
        {
          loading: "Menyimpan perubahan...",
          success: "Data berhasil diperbarui!",
          error: (err) => `Gagal memperbarui: ${err.message}`,
        },
      );
    } else {
      await toast.promise(createMutation.mutateAsync(values), {
        loading: "Membuat Data baru...",
        success: "Data berhasil dibuat!",
        error: (err) => `Gagal membuat data: ${err.message}`,
      });
    }
  };

  const columns = [
    {
      header: "Nama Campaign",
      accessor: "name",
    },
    {
      header: "Act",
      accessor: "act",
      cell: (item: CampaignData) => (
        <div className="flex justify-start gap-2">
          <button
            onClick={() => handleEdit(item.id, item.name)}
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
            Data Campaign
          </h1>
        </div>
        <Button
          size="sm"
          className="bg-primary-500 hover:bg-primary-600 w-full cursor-pointer font-normal shadow md:w-fit dark:bg-gray-700 dark:hover:bg-gray-600"
          onClick={() => handleOpenModal()}
        >
          <HiOutlinePlusCircle className="mr-2 h-5 w-5" />
          Tambah Campaign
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
        message="Are you sure you want to delete this campaign?"
      />

      <InputCampaignModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
        initialValues={
          editingCampaign ? { name: editingCampaign.name } : undefined
        }
        isEdit={!!editingCampaign}
      />
    </div>
  );
};

export default MasterCampaignPage;
