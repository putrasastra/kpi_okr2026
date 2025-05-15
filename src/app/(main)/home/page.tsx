"use client";

import {
  Breadcrumb,
  BreadcrumbItem,
  Button,
  Spinner,
  TextInput,
} from "flowbite-react";
import { HiHome } from "react-icons/hi";
import {
  FaWallet,
  FaMoneyBillWave,
  FaClock,
  FaWindowRestore,
  FaTable,
  FaBarsProgress,
} from "react-icons/fa6";
import ProgressBarCustom from "@/components/utilities/progress-bar/progress-bar";
import { useEffect, useState } from "react";
import { PaginationComponent } from "@/components/utilities/pagination/pagination";
import { formatCurrency } from "@/lib/currency-format";
import { useQuery } from "@tanstack/react-query";
import { getDataDashboard } from "@/services/dashboard/dashboard-services";
import DataTableComponent from "@/components/utilities/table-data/table-data";
import { Column } from "@/components/utilities/table-data/types";
import { formatDatePeriode } from "@/lib/date-format";
import { getDataRequest } from "@/services/request/request-services";
import Link from "next/link";

export interface PlatformAmount {
  platform_name: string;
  total_amount: number;
}

interface Request {
  id: string;
  title: string;
  description: string;
  campaign_start_date: string;
  campaign_end_date: string;
  created_by: string;
  status: string;
}

interface DashboardData {
  total_budget: number;
  total_request_amount: number;
  total_pending_request_amount: number;
  remaining_amount: number;
  platform_amounts: PlatformAmount[];
  requests?: Request[];
}

export interface DashboardResponse {
  status: boolean;
  message: string;
  data: DashboardData;
}

export default function HomePage() {
  const dashboardItemsTemplate = [
    {
      id: "total_budget",
      title: "Total Budget Periode Ini",
      icon: <FaWallet className="text-primary-500 h-8 w-8" />,
      textColor: "text-primary-500",
    },
    {
      id: "total_request_amount",
      title: "Budget Terpakai",
      icon: <FaMoneyBillWave className="h-8 w-8 text-red-500" />,
      textColor: "text-red-500",
    },
    {
      id: "total_pending_request_amount",
      title: "Request Menunggu Persetujuan",
      icon: <FaClock className="h-8 w-8 text-amber-500" />,
      textColor: "text-amber-500",
    },
    {
      id: "remaining_amount",
      title: "Budget Tersisa",
      icon: <FaWallet className="h-8 w-8 text-green-500" />,
      textColor: "text-green-500",
    },
  ];

  const {
    data: dashboardData,
    isPending: isDashboardPending,
    isError: isDashboardError,
    refetch: refetchDashboard,
  } = useQuery<DashboardResponse>({
    queryKey: ["dashboard"],
    queryFn: () => getDataDashboard(),
    retry: 1,
    retryDelay: 1000,
  });

  const {
    data: requestData,
    isPending: isRequestPending,
    isError: isRequestError,
    refetch: refetchRequest,
  } = useQuery({
    queryKey: ["request"],
    queryFn: () => getDataRequest({ page: 1, page_size: 10 }),
    retry: 1,
    retryDelay: 1000,
  });

  const itemsDashboard = dashboardItemsTemplate.map((item) => {
    const value = dashboardData?.data?.[item.id as keyof DashboardData] ?? 0;

    return {
      ...item,
      value: value as number,
    };
  });

  // Data for progress bar
  const platformData = dashboardData?.data?.platform_amounts || [];

  const totalPlatformAmount = platformData.reduce(
    (sum: number, platform: PlatformAmount) => sum + platform.total_amount,
    0,
  );

  const columns: Column[] = [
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
            case "REJECTED":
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

  return (
    <div className="space-y-7">
      <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-4">
        {itemsDashboard.map((item, index) => (
          <div
            key={index}
            className="flex items-center justify-between gap-4 rounded-xl bg-white p-4 shadow-md transition-colors duration-200 dark:bg-gray-800"
          >
            <div className="space-y-3">
              <h1 className="text-sm text-gray-500 dark:text-gray-300">
                {item.title}
              </h1>
              <h1 className={`text-2xl font-bold ${item.textColor}`}>
                {formatCurrency(item.value)}
              </h1>
            </div>
            {item.icon}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 items-start gap-7 md:grid-cols-12">
        <div className="space-y-7 rounded-lg bg-white p-4 shadow-md transition-colors duration-200 md:col-span-4 dark:bg-gray-800">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="flex items-center gap-2">
              <FaBarsProgress className="text-primary-500 transition-colors duration-200 dark:text-gray-100" />
              <h1 className="text-lg font-medium transition-colors duration-200 dark:text-gray-100">
                Summary By Platform
              </h1>
            </div>
          </div>

          {isDashboardPending && (
            <div className="py-6 text-center">
              <Spinner aria-label="Loading data" />
            </div>
          )}

          {!isDashboardPending &&
            platformData.map((platform, index) => {
              const color = platform.platform_name
                .toLowerCase()
                .includes("facebook")
                ? "blue"
                : platform.platform_name.toLowerCase().includes("instagram")
                  ? "purple"
                  : platform.platform_name.toLowerCase().includes("tiktok")
                    ? "green"
                    : "gray";

              return (
                <ProgressBarCustom
                  key={index}
                  progress={
                    totalPlatformAmount > 0
                      ? Math.round(
                          (platform.total_amount / totalPlatformAmount) * 100,
                        )
                      : 0
                  }
                  label={platform.platform_name}
                  value={formatCurrency(platform.total_amount)}
                  color={color}
                />
              );
            })}

          {!isDashboardPending && platformData.length === 0 && (
            <div className="py-4 text-center text-gray-500">
              No platform data available
            </div>
          )}
        </div>

        <div className="space-y-7 rounded-lg bg-white p-4 shadow-md transition-colors duration-200 md:col-span-8 dark:bg-gray-800">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="flex items-center gap-2">
              <FaTable className="text-primary-500 transition-colors duration-200 dark:text-gray-100" />
              <h1 className="text-lg font-medium transition-colors duration-200 dark:text-gray-100">
                Data Request
              </h1>
            </div>

            <Link href="/request" className="w-full md:w-fit">
              <Button
                size="sm"
                className="text-primary-500 border-primary-500 hover:bg-primary-50 w-full cursor-pointer border bg-transparent md:w-fit dark:border-gray-400 dark:bg-transparent dark:text-gray-100 dark:hover:bg-gray-600"
              >
                Lihat Lainnya
              </Button>
            </Link>
          </div>
          <DataTableComponent
            data={requestData?.data?.data}
            columns={columns}
            isPending={isRequestPending}
            isError={isRequestError}
            refetch={refetchRequest}
            showNumbering={true}
          />
        </div>
      </div>
    </div>
  );
}
