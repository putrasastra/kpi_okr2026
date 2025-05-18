"use client";

import BarChart from "@/components/utilities/chart-bar/chart-bar";
import DatePicker from "@/components/utilities/date-picker/date-picker";
import ProgressBarCustom from "@/components/utilities/progress-bar/progress-bar";
import ReactSelect from "@/components/utilities/react-select/react-select";
import { formatCurrency } from "@/lib/currency-format";
import { getAllPlatforms } from "@/services/platform/platform-service";
import {
  getDataTracking,
  getTopSpending,
} from "@/services/tracking/tracking-services";
import { useQuery } from "@tanstack/react-query";
import { Button, Popover, Spinner } from "flowbite-react";
import { Form, Formik } from "formik";
import { useMemo, useState } from "react";
import {
  FaBarsProgress,
  FaCalendarDays,
  FaChevronDown,
  FaClipboardList,
  FaFilter,
  FaWindowRestore,
} from "react-icons/fa6";
import { PlatformAmount } from "../home/types";
import { PlatformData } from "../request/input/types";
import {
  FilterValues,
  SpendingItem,
  SpendingResponse,
  TrackingResponse,
} from "./types";

const TrackingPage = () => {
  const formatDateString = (date: Date) => {
    return date.toISOString().split("T")[0];
  };
  const today = new Date();
  const lastWeek = new Date();
  lastWeek.setDate(today.getDate() - 7);

  const [showFilters, setShowFilters] = useState(false);
  const [filter, setFilter] = useState<FilterValues>({
    platform_id: null,
    start_date: formatDateString(lastWeek),
    end_date: formatDateString(today),
  });

  const [openDetailIds, setOpenDetailIds] = useState<Record<string, boolean>>(
    {},
  );

  const toggleDetail = (itemId: string) => {
    setOpenDetailIds((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }));
  };

  const { data: trackingData, isPending: isTrackingPending } =
    useQuery<TrackingResponse>({
      queryKey: ["tracking", filter],
      queryFn: () => getDataTracking(filter),
      retry: 1,
      retryDelay: 1000,
    });

  const { data: spendingData, isPending: isSpendingPending } =
    useQuery<SpendingResponse>({
      queryKey: ["spending", filter],
      queryFn: () => getTopSpending(filter),
      retry: 1,
      retryDelay: 1000,
    });

  const { data: dataPlatforms } = useQuery({
    queryKey: ["platform"],
    queryFn: () => getAllPlatforms(),
    retry: 1,
    retryDelay: 1000,
  });

  const chartData = useMemo(() => {
    const monthNames = trackingData?.data?.monthly_amounts?.map(
      (item) => item.month_name,
    ) || [
      "Januari",
      "Februari",
      "Maret",
      "April",
      "Mei",
      "Juni",
      "Juli",
      "Agustus",
      "September",
      "Oktober",
      "November",
      "Desember",
    ];

    const monthlyAmounts = trackingData?.data?.monthly_amounts?.map(
      (item) => item.total_amount,
    ) || [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

    return {
      labels: monthNames,
      datasets: [
        {
          label: "Pengeluaran 2024",
          data: monthlyAmounts,
          borderColor: "rgb(30, 64, 175)",
          backgroundColor: "rgba(53, 162, 235, 0.5)",
        },
      ],
    };
  }, [trackingData]);

  const platformData = trackingData?.data?.platform_amounts || [];

  const totalPlatformAmount = platformData.reduce(
    (sum: number, platform: PlatformAmount) => sum + platform.total_amount,
    0,
  );

  const onsubmitFilter = async (values: FilterValues) => {
    setFilter({
      platform_id: values.platform_id,
      start_date: values.start_date,
      end_date: values.end_date,
    });
    setShowFilters(false);
  };

  return (
    <div className="space-y-7">
      <div className="space-y-7 rounded-lg bg-white p-4 shadow-md transition-colors duration-200 dark:bg-gray-800">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-center gap-2">
            <FaClipboardList className="text-primary-500 transition-colors duration-200 dark:text-gray-100" />
            <h1 className="text-lg font-medium transition-colors duration-200 dark:text-gray-100">
              General Summary
            </h1>
          </div>

          <Popover
            open={showFilters}
            onOpenChange={setShowFilters}
            content={
              <Formik initialValues={filter} onSubmit={onsubmitFilter}>
                {({ values }) => (
                  <Form className="flex w-72 flex-col gap-4 p-4 text-sm text-gray-500 dark:text-gray-400">
                    <ReactSelect
                      id="platform_id"
                      name="platform_id"
                      placeholder="Pilih platform"
                      options={
                        dataPlatforms?.data?.map((platform: PlatformData) => ({
                          value: platform.id,
                          label: platform.name,
                        })) || []
                      }
                      usePortal={true}
                    />
                    <DatePicker
                      start_date="start_date"
                      end_date="end_date"
                      appenToBody={true}
                      initialStartDate={new Date(values.start_date)}
                      initialEndDate={new Date(values.end_date)}
                    />

                    <Button
                      type="submit"
                      size="sm"
                      className="bg-primary-500 hover:bg-primary-600 cursor-pointer text-white transition-colors duration-200 dark:bg-blue-800 dark:hover:bg-blue-900"
                    >
                      {" "}
                      Terapkan
                    </Button>
                  </Form>
                )}
              </Formik>
            }
          >
            <Button
              size="sm"
              className="border-primary-500 text-primary-500 bg-primary-50 hover:bg-primary-100 cursor-pointer border transition-colors duration-200 dark:border-gray-400 dark:bg-transparent dark:text-gray-100 dark:hover:bg-gray-600"
            >
              <FaFilter className="mr-2" /> Filter
            </Button>
          </Popover>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3">
          <div className="flex flex-col items-center justify-center gap-2 border-b border-gray-300 p-4 text-center md:border-r md:border-b-0">
            <h1 className="text-primary-500 text-2xl font-bold transition-colors duration-200 dark:text-gray-300">
              {formatCurrency(trackingData?.data?.total_amount ?? 0)}
            </h1>
            <h6 className="text-sm text-gray-400">Total Amount</h6>
          </div>
          <div className="flex flex-col items-center justify-center gap-2 border-b border-gray-300 p-4 text-center md:border-r md:border-b-0">
            <h1 className="text-primary-500 text-2xl font-bold transition-colors duration-200 dark:text-gray-300">
              {formatCurrency(trackingData?.data.total_request_amount ?? 0)}
            </h1>
            <h6 className="text-sm text-gray-400">Total Requested</h6>
          </div>
          <div className="flex flex-col items-center justify-center gap-2 p-4 text-center">
            <h1 className="text-primary-500 text-2xl font-bold transition-colors duration-200 dark:text-gray-300">
              {formatCurrency(trackingData?.data?.remaining_amount ?? 0)}
            </h1>
            <h6 className="text-sm text-gray-400">Remaining</h6>
          </div>
        </div>
      </div>

      <div className="space-y-7 rounded-lg bg-white p-4 shadow-md transition-colors duration-200 dark:bg-gray-800">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-center gap-2">
            <FaCalendarDays className="text-primary-500 transition-colors duration-200 dark:text-gray-100" />
            <h1 className="text-lg font-medium transition-colors duration-200 dark:text-gray-100">
              Monthly Amounts
            </h1>
          </div>
        </div>
        <BarChart chartData={chartData} />
      </div>

      <div className="grid grid-cols-12 items-start gap-7">
        <div className="col-span-12 space-y-7 rounded-lg bg-white p-4 shadow-md transition-colors duration-200 md:col-span-6 dark:bg-gray-800">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="flex items-center gap-2">
              <FaBarsProgress className="text-primary-500 transition-colors duration-200 dark:text-gray-100" />
              <h1 className="text-lg font-medium transition-colors duration-200 dark:text-gray-100">
                Summary By Platform
              </h1>
            </div>
          </div>

          {isTrackingPending && (
            <div className="py-6 text-center">
              <Spinner aria-label="Loading data" />
            </div>
          )}

          {!isTrackingPending &&
            trackingData?.data?.platform_amounts?.map((platform, index) => {
              const color = platform.platform_name
                .toLowerCase()
                .includes("facebook")
                ? "primary"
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

          {!isTrackingPending &&
            trackingData?.data?.platform_amounts?.length === 0 && (
              <div className="py-4 text-center text-gray-500">
                No platform data available
              </div>
            )}
        </div>

        <div className="col-span-12 space-y-7 rounded-lg bg-white p-4 shadow-md transition-colors duration-200 md:col-span-6 dark:bg-gray-800">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="flex items-center gap-2">
              <FaWindowRestore className="text-primary-500 transition-colors duration-200 dark:text-gray-100" />
              <h1 className="text-lg font-medium transition-colors duration-200 dark:text-gray-100">
                Top Spending
              </h1>
            </div>
          </div>

          {spendingData?.data?.map((item: SpendingItem, index: number) => (
            <div
              key={index}
              className="bg-primary-50 hover:bg-primary-100 space-y-4 rounded-lg px-5 py-3 dark:bg-gray-700 dark:hover:bg-gray-600"
            >
              <div
                onClick={() => toggleDetail(`item-${index}`)}
                className="text-primary-500 flex cursor-pointer items-center justify-between text-base font-medium dark:text-gray-300"
              >
                <h1>{item.username}</h1>
                <div className="flex items-center gap-3">
                  <h1>{formatCurrency(item.total_budget)}</h1>
                  {openDetailIds[`item-${index}`] ? (
                    <FaChevronDown className="text-primary-500 rotate-180 duration-300 dark:text-gray-300" />
                  ) : (
                    <FaChevronDown className="text-primary-500 duration-300 dark:text-gray-300" />
                  )}
                </div>
              </div>

              {openDetailIds[`item-${index}`] && (
                <hr className="border-gray-300 dark:border-gray-400" />
              )}

              {openDetailIds[`item-${index}`] &&
                item.platforms.map((platform, platformIndex) => (
                  <div
                    key={platformIndex}
                    className="flex justify-between text-sm text-gray-600 dark:text-gray-300"
                  >
                    <span>{platform.platform_name}</span>
                    <span>{formatCurrency(platform.total_amount)}</span>
                  </div>
                ))}
            </div>
          ))}

          {isSpendingPending && (
            <div className="py-6 text-center">
              <Spinner aria-label="Loading data" />
            </div>
          )}

          {!isSpendingPending && spendingData?.data?.length === 0 && (
            <div className="py-4 text-center text-gray-500">
              No data available
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TrackingPage;
