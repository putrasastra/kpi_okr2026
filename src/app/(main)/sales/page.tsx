"use client";

import { TrackingModal } from "@/components/TrackingModal";
import { useInfiniteQuery } from "@tanstack/react-query";
import axios from "axios";
import { Modal } from "flowbite-react";
import moment from "moment";
import { useEffect, useRef, useState } from "react";
import { FaTable } from "react-icons/fa";
import { HiOutlineClipboardCopy } from "react-icons/hi";

// Custom Select component since Flowbite's doesn't support label prop
const CustomSelect = ({
  label,
  options,
  onChange,
  value,
}: {
  label: string;
  options: Array<{ label: string; value: string }>;
  onChange: (value: string) => void;
  value?: string;
}) => (
  <div className="flex w-full max-w-sm flex-col">
    <label className="mb-1 text-sm font-medium text-gray-700">{label}</label>
    <select
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
    >
      <option value="">Select {label.toLowerCase()}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </div>
);

interface OrderSales {
  id: number;
  order_no: string;
  order_date: string;
  invoice_no: string;
  invoice_date: string;
  delivery_date: string;
  delivery_number: string;
  customer_id: number;
  customer_group_id: number;
  customer_name: string;
  customer_district: string;
  customer_city: string;
  customer_state: string;
  customer_country_code: string;
  customer_dest_code: string;
  customer_phone: string;
  warehouse_id: number;
  warehouse_code: string;
  expedition_id: number;
  expedition_name: string;
  seller_id: number | null;
  seller_name: string | null;
  seller_phone: string | null;
  advertiser_id: number;
  advertiser_name: string;
  cs_id: number;
  cs_name: string;
  cs_phone: string;
  item_amount: number;
  discount_manual: number;
  discount_template: number;
  delivery_fee: number;
  admin_fee: number;
  cod_amount: number;
  total_amount: number;
  discount_ongkir: number;
  discount_bundling: number;
  total_discount: number;
  add_amount_cost: number;
  upline_type: string;
  salesman_upline_id: number;
  division_id: number;
  status_code: number;
  status_desc: string;
  counter_follow_up: string;
  is_tagihan: boolean;
  is_mp: boolean;
  type_order: number;
  remark: string;
  url_file_path: string | null;
  type_integration: string | null;
  delivery_number_remark: string | null;
  over_sla_difference_day: string | null;
  modified_by: string;
  modified_at: string;
  created_at: string;
}

interface FilterState {
  user_id: number;
  last_id: number;
  page_size: number;
  type_user: number;
  expeditions: string[];
  types: number[];
  status: number[];
  data: string;
  is_advance_search: boolean;
  advance_criteria_search: string[];
  division_ids: string[];
  salesman_ids: string[];
  store_ids: string[];
  channel_ids: string[];
  warehouse_ids: string[];
  product_ids: string[];
}

interface QueryResponse {
  data: {
    result: OrderSales[];
  };
}

interface TrackingDetail {
  desc: string;
  status: string | null;
  note: string | null;
  driver_name: string | null;
  driver_phone: string | null;
  photo: string | null;
  time: string;
}

interface TrackingData {
  delivery_number: string;
  sla_min: number;
  sla_max: number;
  driver_name: string | null;
  driver_phone: string | null;
  created_at: string;
  wait_to_pickup_at: string | null;
  dispatch_at: string | null;
  process_return_at: string | null;
  return_at: string | null;
  delivered_at: string | null;
  problem_description: string | null;
  retur_description: string | null;
  delivered_description: string | null;
  photo_pod: string | null;
  details: TrackingDetail[];
}

interface TrackingResponse {
  data: TrackingData;
  error: string | null;
}

const filters = [
  { label: "Semua", value: "all" },
  { label: "Non MP", value: "non-mp" },
  { label: "MP", value: "mp" },
];

const statusOptions = [
  { label: "Pengiriman terkendala", value: 10 },
  { label: "On delivery", value: 5 },
  { label: "Retur terkunci", value: 11 },
];

export default function SalesPage() {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const [showGoToTop, setShowGoToTop] = useState(false);
  const [rowCount, setRowCount] = useState(10);
  const [selectedFilter, setSelectedFilter] = useState("all");

  const [filterState, setFilterState] = useState<FilterState>({
    user_id: 1,
    last_id: 0,
    page_size: 10,
    type_user: 1,
    expeditions: [],
    types: [],
    status: [],
    data: "",
    division_ids: [],
    salesman_ids: [],
    store_ids: [],
    channel_ids: [],
    warehouse_ids: [],
    is_advance_search: false,
    advance_criteria_search: [],
    product_ids: [],
  });

  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  const { data, fetchNextPage, hasNextPage, isLoading } = useInfiniteQuery({
    queryKey: ["orders", filterState],
    queryFn: async ({ pageParam = 0 }) => {
      const response = await axios.post(
        process.env.NEXT_PUBLIC_API_BASE_URL + "/v1/order_sales",
        {
          ...filterState,
          last_id: pageParam,
        },
        {
          headers: {
            accept: "application/json, text/plain, */*",
            authorization:
              "Basic TmpRMVlqVXhNalZtT0dJM1pHWmlPRFkxWW1GbU1tUm1ZakZtTm1ObU9EWTpPREEzTm1JM1pqUmpPV1l3TURobFl6YzNNRE5oTTJFd09USXhZbUZtTWpV",
            "content-type": "application/json",
          },
        },
      );

      return response.data;
    },
    getNextPageParam: (lastPage: QueryResponse) => {
      if (
        !lastPage.data?.result?.length ||
        lastPage.data.result.length < filterState.page_size
      ) {
        return undefined;
      }
      return lastPage.data.result[lastPage.data.result.length - 1].id;
    },
    initialPageParam: 0,
  });

  const lastElementRef = useRef(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    if (!lastElementRef.current) return;

    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isLoading) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 },
    );

    observerRef.current.observe(lastElementRef.current);

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [hasNextPage, fetchNextPage, isLoading]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilterState((prev) => ({ ...prev, data: e.target.value }));
  };

  const flatData =
    data?.pages?.flatMap((page: QueryResponse) => page.data.result) || [];

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [searchTab, setSearchTab] = useState<"simple" | "advanced">("simple");
  const [advancedFields, setAdvancedFields] = useState<string[]>([
    "Nomor resi",
  ]);
  const [advancedInput, setAdvancedInput] = useState<string>("");

  const fieldOptions = [
    { label: "Nomor resi", value: "delivery_number" },
    { label: "Order no", value: "order_no" },
    { label: "Invoice no", value: "invoice_number" },
    { label: "Customer name", value: "customer_name" },
    { label: "Customer phone", value: "customer_phone" },
  ];

  const handleAdvancedInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setAdvancedInput(e.target.value);
  };

  const getAdvancedDataArray = () => {
    return advancedInput
      .split(/,|\\n/) // split by comma or newline
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
  };

  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [showCopyToast, setShowCopyToast] = useState(false);

  const [isTrackingModalOpen, setIsTrackingModalOpen] = useState(false);
  const [selectedDeliveryNumber, setSelectedDeliveryNumber] =
    useState<string>("");

  return (
    <>
      {/* Toast for copy feedback */}
      {showCopyToast && (
        <div className="animate-fade-in-out fixed top-6 right-6 z-50 rounded bg-green-600 px-4 py-2 text-white shadow-lg">
          Copied to clipboard!
        </div>
      )}
      <Modal
        show={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        size="xl"
        className="dark:bg-gray-800"
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Filters
          </h3>
          <button
            onClick={() => setIsFilterModalOpen(false)}
            className="text-gray-400 hover:text-gray-500 dark:text-gray-500 dark:hover:text-gray-400"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
        <div className="space-y-4 p-6">
          <div className="space-y-4">
            {/* Status Multi-Select */}
            <div>
              <label className="mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                Filter by status
              </label>
              <div className="flex flex-col gap-2">
                {statusOptions.map((option) => (
                  <label key={option.value} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={filterState.status.includes(option.value)}
                      onChange={(e) => {
                        setFilterState((prev) => {
                          let newStatus = prev.status.slice();
                          if (e.target.checked) {
                            newStatus = [...newStatus, option.value];
                          } else {
                            newStatus = newStatus.filter(
                              (s) => s !== option.value,
                            );
                          }
                          return { ...prev, status: newStatus };
                        });
                      }}
                      className="h-4 w-4 rounded border-gray-300 accent-blue-600 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      {option.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
            <CustomSelect
              label="Filter by warehouse"
              options={[
                { label: "PACK", value: "PACK" },
                { label: "MAIN", value: "MAIN" },
                { label: "OTHER", value: "OTHER" },
              ]}
              value={filterState.warehouse_ids[0]}
              onChange={(value) => {
                setFilterState((prev) => ({
                  ...prev,
                  warehouse_ids: value ? [value] : [],
                }));
              }}
            />
          </div>
        </div>
      </Modal>

      <div className="space-y-2 rounded-lg bg-white p-4 shadow-md transition-all duration-300 ease-in-out dark:bg-gray-800">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-center gap-2">
            <FaTable className="text-primary-500 transition-colors duration-200 dark:text-gray-100" />
            <h1 className="text-lg font-medium transition-colors duration-200 dark:text-gray-100">
              Data penjualan
            </h1>
          </div>
        </div>
        <div>
          <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {filters.map((f) => (
                <button
                  key={f.value}
                  className={`rounded-full border px-4 py-1 text-sm transition-all duration-200 ease-in-out ${
                    selectedFilter === f.value
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-gray-300 bg-white text-gray-700 hover:border-blue-600 hover:text-blue-600 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:border-blue-500 dark:hover:text-blue-400"
                  }`}
                  onClick={() => {
                    setSelectedFilter(f.value);
                    setFilterState((prev) => ({
                      ...prev,
                      types:
                        f.value === "all"
                          ? []
                          : f.value === "non-mp"
                            ? [0]
                            : [1],
                    }));
                  }}
                >
                  {f.label}
                </button>
              ))}
              {/* Status multi-select button group */}
              {statusOptions.map((option) => (
                <button
                  key={option.value}
                  className={`ml-1 rounded-full border px-4 py-1 text-sm transition-all duration-200 ease-in-out ${
                    filterState.status.includes(option.value)
                      ? "border-green-600 bg-green-600 text-white"
                      : "border-gray-300 bg-white text-gray-700 hover:border-green-600 hover:text-green-600 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:border-green-500 dark:hover:text-green-400"
                  }`}
                  onClick={() => {
                    setFilterState((prev) => {
                      const already = prev.status.includes(option.value);
                      return {
                        ...prev,
                        status: already
                          ? prev.status.filter((s) => s !== option.value)
                          : [...prev.status, option.value],
                      };
                    });
                  }}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <select
                  className="appearance-none rounded-lg border border-gray-300 bg-white px-4 py-2 pr-8 text-sm transition-all duration-200 ease-in-out focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300"
                  value={rowCount}
                  onChange={(e) => {
                    const newRowCount = Number(e.target.value);
                    setRowCount(newRowCount);
                    setFilterState((prev) => ({
                      ...prev,
                      page_size: newRowCount,
                    }));
                  }}
                >
                  {[10, 25, 50, 100, 500, 1000].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700 dark:text-gray-300">
                  <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20">
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                  </svg>
                </div>
              </div>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search delivery number, invoice, customer"
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 pl-10 text-sm transition-all duration-200 ease-in-out focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300 dark:placeholder-gray-400"
                  value={filterState.data}
                  onFocus={() => {
                    setAdvancedFields(["delivery_number"]);
                  }}
                  onClick={() => {
                    setIsSearchModalOpen(true);
                  }}
                  readOnly
                />
                <div className="absolute inset-y-0 left-0 flex items-center pl-3">
                  <svg
                    className="h-5 w-5 text-gray-400 dark:text-gray-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>
          <div className="max-h-[600px] overflow-auto rounded-lg border border-gray-200 shadow dark:border-gray-700">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th
                    scope="col"
                    className="sticky left-0 z-10 bg-gray-50 px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase dark:bg-gray-700 dark:text-gray-300"
                  >
                    No
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase dark:text-gray-300"
                  >
                    <div className="flex items-center gap-1">
                      <span>Order No</span>
                      <svg
                        className="h-3 w-3"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </div>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase dark:text-gray-300"
                  >
                    Awb
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase dark:text-gray-300"
                  >
                    Detail
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase dark:text-gray-300"
                  >
                    Ringkasan
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-700 uppercase dark:text-gray-300"
                  >
                    Modified At
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-800">
                {isLoading ? (
                  <tr>
                    <td colSpan={11} className="py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <svg
                          className="h-5 w-5 animate-spin text-blue-500"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                        Loading...
                      </div>
                    </td>
                  </tr>
                ) : (
                  flatData.map((item, index) => (
                    <tr
                      key={item.id}
                      className="align-middle transition-colors duration-200 ease-in-out hover:bg-gray-50 dark:hover:bg-gray-700"
                    >
                      <td className="sticky left-0 z-10 bg-white px-6 py-4 text-sm text-gray-900 dark:bg-gray-800 dark:text-gray-300">
                        {index + 1}
                      </td>
                      {/* Order Info */}
                      <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                        <div>{item.id}</div>
                        <div>{item.order_no}</div>
                        <div className="text-xs text-gray-400 dark:text-gray-500">
                          #{item.invoice_no}
                        </div>
                        <div className="text-xs text-gray-400 dark:text-gray-500">
                          {formatDate(item.order_date)}
                        </div>
                      </td>
                      {/* Customer & Status */}
                      <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                        <div className="flex items-center gap-1">
                          <a
                            href={`https://wa.me/62${item.customer_phone.replace(/^0+/, "62")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-x-1.5 text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300"
                          >
                            <svg
                              className="h-4 w-4"
                              fill="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.273-.099-.471-.148-.669.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.447-.52.151-.174.2-.298.3-.497.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.5-.669-.51-.173-.007-.372-.009-.571-.009-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.099 3.2 5.077 4.363.71.306 1.263.489 1.695.625.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.288.173-1.413z" />
                            </svg>
                            <span className="font-semibold text-green-600 dark:text-green-400">
                              {item.customer_name}
                            </span>
                          </a>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className="cursor-pointer hover:text-blue-600 dark:hover:text-blue-400"
                            onClick={() => {
                              if (item.delivery_number) {
                                setSelectedDeliveryNumber(item.delivery_number);
                                setIsTrackingModalOpen(true);
                              }
                            }}
                          >
                            {item.delivery_number ?? "-"}
                          </span>
                          {item.delivery_number && (
                            <span
                              className={`flex cursor-pointer items-center justify-center rounded text-gray-700 transition-all duration-200 ease-in-out hover:bg-blue-100 hover:text-blue-700 dark:text-gray-300 dark:hover:bg-blue-900 dark:hover:text-blue-300 ${copiedId === item.id ? "border-green-300 bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300" : ""}`}
                              onClick={async () => {
                                await navigator.clipboard.writeText(
                                  item.delivery_number,
                                );
                                setCopiedId(item.id);
                                setShowCopyToast(true);
                                setTimeout(() => {
                                  setCopiedId(null);
                                  setShowCopyToast(false);
                                }, 1500);
                              }}
                              title="Copy delivery number"
                            >
                              <HiOutlineClipboardCopy className="h-4 w-4" />
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-gray-400 dark:text-gray-500">
                          {item.status_desc && (
                            <span
                              className={`inline-block rounded px-2 py-0.5 text-xs font-semibold ${
                                item.status_desc === "On Delivery"
                                  ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
                                  : item.status_desc === "Paket terkendala"
                                    ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
                                    : item.status_desc === "Retur Terkunci"
                                      ? "bg-red-800 text-white dark:bg-red-900 dark:text-red-100"
                                      : item.status_desc === "Confirmed"
                                        ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
                                        : item.status_desc == "PAID"
                                          ? "bg-purple-800 text-white dark:bg-purple-900 dark:text-purple-100"
                                          : item.status_desc == "Retur Selesai"
                                            ? "bg-cyan-800 text-white dark:bg-cyan-900 dark:text-cyan-100"
                                            : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300"
                              }`}
                            >
                              {item.status_desc}
                            </span>
                          )}
                        </div>
                      </td>
                      {/* Shipping Info */}
                      <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                        <div>{item.expedition_name}</div>
                        <div className="text-xs text-gray-400 dark:text-gray-500">
                          {item.customer_name}
                        </div>
                        <div className="text-xs text-gray-400 dark:text-gray-500">
                          {item.customer_city}
                        </div>
                        <div className="text-xs text-gray-400 dark:text-gray-500">
                          {item.remark}
                        </div>
                      </td>
                      {/* Grand Total */}
                      <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                        <div>
                          Total item:{" "}
                          <span className="font-semibold">
                            {formatCurrency(item.item_amount)}
                          </span>
                        </div>
                        <div className="text-xs text-gray-400 dark:text-gray-500">
                          Biaya tambahan: {formatCurrency(item.add_amount_cost)}
                        </div>
                        <div className="text-xs text-gray-400 dark:text-gray-500">
                          Ongkir: {formatCurrency(item.delivery_fee)}
                        </div>
                        <div className="text-xs text-gray-400 dark:text-gray-500">
                          Discount:{" "}
                          {formatCurrency(
                            item.discount_ongkir +
                              item.discount_bundling +
                              item.total_discount,
                          )}
                        </div>
                        <div className="font-bold text-green-600 dark:text-green-400">
                          Grand total:{" "}
                          {formatCurrency(
                            item.total_amount -
                              item.discount_ongkir -
                              item.discount_bundling -
                              item.total_discount +
                              item.add_amount_cost,
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                        {item.modified_by} <br />
                        {moment(item.modified_at).format("DD-mm-yyyy hh:ss")}
                      </td>
                    </tr>
                  ))
                )}
                {hasNextPage && (
                  <tr>
                    <td
                      colSpan={11}
                      ref={lastElementRef}
                      className="py-4 text-center"
                    >
                      <div className="flex items-center justify-center gap-2">
                        <svg
                          className="h-5 w-5 animate-spin text-blue-500"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                        Loading more...
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <div className="text-sm text-gray-700 dark:text-gray-300">
              Showing {flatData.length} results
            </div>
          </div>
        </div>
        {showGoToTop && (
          <button
            onClick={scrollToTop}
            className="fixed right-8 bottom-8 rounded-full bg-blue-600 p-3 text-white shadow-lg transition-all duration-200 ease-in-out hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none dark:bg-blue-500 dark:hover:bg-blue-600"
            aria-label="Go to top"
          >
            <svg
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 10l7-7m0 0l7 7m-7-7v18"
              />
            </svg>
          </button>
        )}
        <Modal
          show={isSearchModalOpen}
          onClose={() => setIsSearchModalOpen(false)}
          dismissible
          size="md"
          className="dark:bg-gray-800"
        >
          <div className="px-0 py-0 sm:px-0 sm:py-0">
            <div className="mx-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-800">
              <div className="flex items-center justify-between border-b border-gray-200 px-6 pt-6 pb-2 dark:border-gray-700">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  Pencarian
                </h3>
                <button
                  className="rounded-full p-1 text-gray-400 transition-colors hover:text-gray-700 focus:outline-none dark:text-gray-500 dark:hover:text-gray-300"
                  onClick={() => setIsSearchModalOpen(false)}
                  aria-label="Close"
                >
                  <svg
                    className="h-6 w-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
              <div className="w-full px-6 pt-4 pb-6">
                <div className="mb-6 grid w-full grid-cols-2 gap-x-2">
                  <button
                    className={`rounded-lg px-6 py-2 font-medium transition-all duration-200 ease-in-out focus:outline-none ${searchTab === "simple" ? "bg-blue-700 text-white shadow dark:bg-blue-600" : "bg-gray-100 text-gray-700 hover:bg-blue-100 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"}`}
                    onClick={() => setSearchTab("simple")}
                  >
                    Simple Search
                  </button>
                  <button
                    className={`rounded-lg px-6 py-2 font-medium transition-all duration-200 ease-in-out focus:outline-none ${searchTab === "advanced" ? "bg-blue-700 text-white shadow dark:bg-blue-600" : "bg-gray-100 text-gray-700 hover:bg-blue-100 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"}`}
                    onClick={() => setSearchTab("advanced")}
                  >
                    Advanced Search
                  </button>
                </div>
                {searchTab === "simple" ? (
                  <>
                    <label className="mb-2 block font-semibold text-gray-800 dark:text-gray-200">
                      Pencarian
                    </label>
                    <input
                      type="text"
                      placeholder="Search delivery number, invoice, customer"
                      className="mb-6 w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-3 text-base text-gray-900 transition-all duration-200 ease-in-out focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300 dark:placeholder-gray-400"
                      value={advancedInput}
                      onChange={(e) => setAdvancedInput(e.target.value)}
                    />
                  </>
                ) : (
                  <>
                    <label className="mb-2 block font-semibold text-gray-800 dark:text-gray-200">
                      Pencarian
                    </label>
                    <div className="mb-3 grid grid-cols-1 gap-1 sm:grid-cols-2">
                      {/* Field selector */}
                      {fieldOptions.map((field) => (
                        <label
                          key={field.value}
                          className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 transition-colors hover:bg-blue-50 dark:hover:bg-gray-700"
                        >
                          <input
                            type="checkbox"
                            checked={advancedFields.includes(field.value)}
                            onChange={() => {
                              setAdvancedFields((prev) =>
                                prev.includes(field.value)
                                  ? prev.filter((f) => f !== field.value)
                                  : [...prev, field.value],
                              );
                            }}
                            className="h-4 w-4 rounded border-gray-300 accent-blue-600 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300">
                            {field.label}
                          </span>
                        </label>
                      ))}
                    </div>
                    <textarea
                      placeholder="Enter data, separated by comma or new line"
                      className="mb-3 w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-3 text-base text-gray-900 transition-all duration-200 ease-in-out focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300 dark:placeholder-gray-400"
                      value={advancedInput}
                      onChange={handleAdvancedInput}
                      rows={4}
                    />
                    <div className="mb-4 text-xs text-gray-500 dark:text-gray-400">
                      Pisahkan data dengan koma (,) atau tekan Enter.
                    </div>
                  </>
                )}
                <div className="mt-2 flex w-full justify-end gap-3">
                  <button
                    className="rounded-lg bg-gray-100 px-6 py-2 font-medium text-gray-800 transition-all duration-200 ease-in-out hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                    onClick={() => setIsSearchModalOpen(false)}
                  >
                    Batal
                  </button>
                  <button
                    className="rounded-lg bg-blue-700 px-6 py-2 font-medium text-white shadow transition-all duration-200 ease-in-out hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-700"
                    onClick={() => {
                      setIsSearchModalOpen(false);
                      setFilterState((prev) => ({
                        ...prev,
                        is_advance_search: searchTab == "advanced",
                        data: getAdvancedDataArray().join(","),
                        advance_criteria_search: advancedFields,
                      }));
                    }}
                  >
                    Cari data
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Modal>
      </div>

      {/* Replace the old tracking modal with the new component */}
      <TrackingModal
        isOpen={isTrackingModalOpen}
        onClose={() => setIsTrackingModalOpen(false)}
        deliveryNumber={selectedDeliveryNumber}
      />
    </>
  );
}

const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case "pending":
      return "yellow";
    case "processing":
      return "blue";
    case "completed":
      return "green";
    case "cancelled":
      return "red";
    default:
      return "gray";
  }
};
