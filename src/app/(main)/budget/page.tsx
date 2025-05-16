"use client";

import { useSession } from "next-auth/react";
import DataTableComponent from "@/components/utilities/table-data/table-data";
import { Column } from "@/components/utilities/table-data/types";
import { PaginationComponent } from "@/components/utilities/pagination/pagination";
import { formatCurrency } from "@/lib/currency-format";
import { dateFormatWithTime } from "@/lib/date-format";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "flowbite-react";
import { useState } from "react";
import { FaTable } from "react-icons/fa6";
import {
  createBudgets,
  getAllBudgets,
  updateBudgets,
} from "@/services/budget/budget-services";
import { HiOutlinePlusCircle } from "react-icons/hi";
import InputBudgetModal from "@/components/budget/input-modal";
import { BudgetFormValues } from "@/components/budget/types";
import { FaPencilAlt } from "react-icons/fa";
import toast from "react-hot-toast";

export default function BudgetPage() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<{
    id: number | undefined | null;
    name: string;
    description: string;
    total_amount: number;
    is_active: boolean;
  } | null>(null);

  const isAdvertiser = session?.user?.role === "ROLE_ADVERTISER";

  const onPageChange = (page: number) => setCurrentPage(page);
  const onPageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["budget", currentPage, pageSize],
    queryFn: () =>
      getAllBudgets({ page_number: currentPage, page_size: pageSize }),
    retry: 1,
    retryDelay: 1000,
  });

  const createMutation = useMutation({
    mutationFn: createBudgets,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budget"] });
      setIsModalOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateBudgets,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budget"] });
      setIsModalOpen(false);
      setEditingBudget(null);
    },
  });

  const handleSubmit = async (values: BudgetFormValues) => {
    if (editingBudget) {
      await toast.promise(
        updateMutation.mutateAsync({ ...values, id: editingBudget.id }),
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

  const handleEdit = (item: BudgetFormValues) => {
    setEditingBudget({
      id: item.id,
      name: item.name,
      description: item.description,
      total_amount: item.total_amount,
      is_active: item.is_active,
    });
    setIsModalOpen(true);
  };

  const handleOpenModal = (platform?: {
    id: number;
    name: string;
    description: string;
    total_amount: number;
    is_active: boolean;
  }) => {
    if (platform) {
      setEditingBudget(platform);
    } else {
      setEditingBudget(null);
    }
    setIsModalOpen(true);
  };

  const baseColumns: Column[] = [
    {
      header: "Nama",
      accessor: "name",
    },
    {
      header: "Deskripsi",
      accessor: "description",
    },
    {
      header: "Periode",
      accessor: "period",
      cell: (item) => (
        <>
          {item.period} - {item.year}
        </>
      ),
    },
    {
      header: "Nominal",
      accessor: "total_amount",
      cell: (item) => formatCurrency(item.total_amount),
    },
    {
      header: "Dibuat Oleh",
      accessor: "created_by",
      cell: (item) => (
        <>
          <div>{item.created_by}</div>
          <div className="text-xs">{dateFormatWithTime(item.created_at)}</div>
        </>
      ),
    },
    {
      header: "Status",
      accessor: "status",
      cell: (item) => {
        const getStatusColors = (isActive: boolean | undefined) => {
          if (isActive === undefined)
            return { bg: "bg-gray-100", text: "text-gray-500" };

          return isActive
            ? { bg: "bg-green-100", text: "text-green-600" }
            : { bg: "bg-red-100", text: "text-red-600" };
        };

        const statusColors = getStatusColors(item.is_active);

        return (
          <span
            className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${statusColors.bg} ${statusColors.text}`}
          >
            {item.is_active ? "Aktif" : "Tidak Aktif"}
          </span>
        );
      },
    },
  ];

  const actionColumn: Column = {
    header: "Act",
    accessor: "action",
    cell: (item) => (
      <button
        onClick={() => handleEdit(item)}
        className="cursor-pointer rounded bg-blue-50 p-1.5 text-blue-500 transition-colors hover:bg-blue-100 dark:bg-gray-700 dark:hover:bg-gray-600"
        title="Edit"
      >
        <FaPencilAlt size={14} />
      </button>
    ),
  };

  const columns = !isAdvertiser ? [...baseColumns, actionColumn] : baseColumns;

  return (
    <div className="space-y-7 rounded-lg bg-white p-4 shadow-md transition-colors duration-200 dark:bg-gray-800">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="flex items-center gap-2">
          <FaTable className="text-primary-500 transition-colors duration-200 dark:text-gray-100" />
          <h1 className="text-lg font-medium transition-colors duration-200 dark:text-gray-100">
            Data Budget
          </h1>
        </div>
        <Button
          size="sm"
          className="bg-primary-500 hover:bg-primary-600 w-full cursor-pointer font-normal shadow md:w-fit dark:bg-gray-700 dark:hover:bg-gray-600"
          onClick={() => handleOpenModal()}
        >
          <HiOutlinePlusCircle className="mr-2 h-5 w-5" />
          Tambah Budget
        </Button>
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

      <InputBudgetModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
        initialValues={
          editingBudget
            ? {
                name: editingBudget.name,
                description: editingBudget.description,
                total_amount: editingBudget.total_amount,
                is_active: editingBudget.is_active,
              }
            : undefined
        }
        isEdit={!!editingBudget}
      />
    </div>
  );
}
