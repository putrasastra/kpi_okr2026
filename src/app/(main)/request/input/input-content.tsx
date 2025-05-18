"use client";

import {
  Field,
  Form,
  Formik,
  ErrorMessage,
  FormikHelpers,
  FieldInputProps,
} from "formik";
import { Button, Checkbox, Label, Textarea, TextInput } from "flowbite-react";
import { useRouter, useSearchParams } from "next/navigation";
import { FaExclamationTriangle } from "react-icons/fa";
import { FaNewspaper, FaRegCircleCheck, FaXmark } from "react-icons/fa6";
import DatePicker from "@/components/utilities/date-picker/date-picker";
import { getAllCampaigns } from "@/services/campaign/campaign-services";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getAllPlatforms } from "@/services/platform/platform-service";
import {
  createRequest,
  getDataRequestById,
  updateRequest,
} from "@/services/request/request-services";
import { BudgetRequestSchema } from "./schema";
import { BudgetFormValues, CampaignData, PlatformData } from "./types";
import ReactSelect from "@/components/utilities/react-select/react-select";
import toast from "react-hot-toast";
import CurrencyInput from "@/components/utilities/currency-input/currency-input";
import { useEffect, useState } from "react";

export default function InputPageContent() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const requestId = searchParams.get("id");
  const isEdit = !!requestId;

  const [formValues, setFormValues] = useState<BudgetFormValues | null>(null);

  const formatDateString = (date: Date) => {
    return date.toISOString().split("T")[0];
  };

  const today = new Date();
  const nextWeek = new Date();
  nextWeek.setDate(today.getDate() + 7);

  const initialValues: BudgetFormValues = {
    title: "",
    description: "",
    campaign_id: 0,
    platform_id: 0,
    campaign_start_date: formatDateString(today),
    campaign_end_date: formatDateString(nextWeek),
    amount: 0,
    target_audience: "",
    urgent_flag: false,
  };

  const {
    data: requestData,
    isLoading: isLoadingRequestData,
    error,
  } = useQuery({
    queryKey: ["request", requestId],
    queryFn: () =>
      getDataRequestById(Number(requestId)).catch((error) => {
        if (error.response?.status === 404) {
          toast.error("Data request tidak ditemukan");
        } else if (error.response?.status >= 500) {
          toast.error(
            "Terjadi kesalahan pada server. Silakan coba lagi nanti.",
          );
        } else {
          toast.error(`Gagal memuat data: ${error.message || "Unknown error"}`);
        }
        throw error;
      }),
    enabled: !!requestId,
    retry: 1,
    retryDelay: 1000,
  });

  useEffect(() => {
    if (requestData && isEdit) {
      const startDate = requestData.data.campaign_start_date 
        ? requestData.data.campaign_start_date.split('T')[0]
        : formatDateString(today);
      
      const endDate = requestData.data.campaign_end_date
        ? requestData.data.campaign_end_date.split('T')[0]
        : formatDateString(nextWeek);
      
      setFormValues({
        title: requestData.data.title || "",
        description: requestData.data.description || "",
        campaign_id: requestData.data.campaign_id || 0,
        platform_id: requestData.data.platform_id || 0,
        campaign_start_date: startDate,
        campaign_end_date: endDate,
        amount: requestData.data.amount || 0,
        target_audience: requestData.data.target_audience || "",
        urgent_flag: requestData.data.urgent_flag || false,
      });
    }
  }, [requestData, isEdit]);

  const { data: dataCampaigns } = useQuery({
    queryKey: ["campaign"],
    queryFn: () => getAllCampaigns(),
    retry: 1,
    retryDelay: 1000,
  });

  const { data: dataPlatforms } = useQuery({
    queryKey: ["platform"],
    queryFn: () => getAllPlatforms(),
    retry: 1,
    retryDelay: 1000,
  });

  const createMutation = useMutation({
    mutationFn: createRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["request"] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: BudgetFormValues) =>
      updateRequest(Number(requestId), data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["request"] });
    },
  });

  const onSubmit = async (
    values: BudgetFormValues,
    { setSubmitting }: FormikHelpers<BudgetFormValues>,
  ) => {
    if (isEdit) {
      // Update existing request
      await toast.promise(updateMutation.mutateAsync(values), {
        loading: "Memperbarui permintaan...",
        success: "Request budget berhasil diperbarui!",
        error: (err) => `Gagal memperbarui request: ${err.message}`,
      });
    } else {
      // Create new request
      await toast.promise(createMutation.mutateAsync(values), {
        loading: "Mengirim permintaan...",
        success: "Request budget berhasil disimpan!",
        error: (err) => `Gagal menyimpan request: ${err.message}`,
      });
    }
    setSubmitting(false);
    router.push("/request");
  };

  const handleCancel = () => {
    router.back();
  };

  if (isEdit && isLoadingRequestData) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600"></div>
        <span className="ml-2">Memuat data...</span>
      </div>
    );
  }

  if (isEdit && !isLoadingRequestData && !requestData?.data) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 p-8 text-center">
        <div className="rounded-full bg-red-100 p-3 text-red-500 dark:bg-red-900 dark:text-red-300">
          <FaExclamationTriangle size={24} />
        </div>
        <h2 className="text-xl font-medium text-gray-900 dark:text-white">
          Data Request Tidak Ditemukan
        </h2>
        <p className="text-gray-500 dark:text-gray-400">
          Request budget yang Anda cari tidak ditemukan atau telah dihapus.
        </p>
        <Button
          onClick={() => router.push("/request")}
          className="bg-primary-500 hover:bg-primary-600 mt-2"
        >
          Kembali ke Daftar Request
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-7 rounded-lg bg-white p-4 shadow-md transition-colors duration-200 dark:bg-gray-800">
      {/* Semua konten form yang ada sebelumnya */}
      <div className="flex items-center gap-2">
        <FaNewspaper className="text-primary-500 transition-colors duration-200 dark:text-gray-100" />
        <h1 className="text-lg font-medium transition-colors duration-200 dark:text-gray-100">
          {isEdit ? "Edit Request Budget" : "Input Budget"}
        </h1>
      </div>

      <Formik
        initialValues={formValues || initialValues}
        validationSchema={BudgetRequestSchema}
        onSubmit={onSubmit}
        enableReinitialize={true}
      >
        {({ isSubmitting, errors, touched, values }) => {
          return (
            <Form className="grid grid-cols-1 gap-7 md:grid-cols-2">
              {/* Semua field form yang ada sebelumnya */}
              <div className="space-y-2">
                <label
                  htmlFor="title"
                  className="block text-sm font-medium text-gray-900 dark:text-gray-200"
                >
                  Judul <span className="text-red-500">*</span>
                </label>
                <Field
                  as={TextInput}
                  id="title"
                  name="title"
                  placeholder="Masukkan judul"
                  className={
                    errors.title && touched.title ? "border-red-500" : ""
                  }
                ></Field>
                <ErrorMessage name="title">
                  {(msg) => (
                    <div className="mt-1 text-xs text-red-500">{msg}</div>
                  )}
                </ErrorMessage>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="campaign_id"
                  className="block text-sm font-medium text-gray-900 dark:text-gray-200"
                >
                  Tujuan Campaign <span className="text-red-500">*</span>
                </label>
                <ReactSelect
                  id="campaign_id"
                  name="campaign_id"
                  placeholder="Pilih campaign"
                  options={
                    dataCampaigns?.data?.map((campaign: CampaignData) => ({
                      value: campaign.id,
                      label: campaign.name,
                    })) || []
                  }
                />
                <ErrorMessage name="campaign_id">
                  {(msg) => (
                    <div className="mt-1 text-xs text-red-500">{msg}</div>
                  )}
                </ErrorMessage>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="platform"
                  className="block text-sm font-medium text-gray-900 dark:text-gray-200"
                >
                  Platform <span className="text-red-500">*</span>
                </label>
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
                />
                <ErrorMessage name="platform_id">
                  {(msg) => (
                    <div className="mt-1 text-xs text-red-500">{msg}</div>
                  )}
                </ErrorMessage>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="amount"
                  className="block text-sm font-medium text-gray-900 dark:text-gray-200"
                >
                  Jumlah Budget <span className="text-red-500">*</span>
                </label>
                <CurrencyInput id="amount" name="amount" placeholder="Rp 0" />
                <ErrorMessage name="amount">
                  {(msg) => (
                    <div className="mt-1 text-xs text-red-500">{msg}</div>
                  )}
                </ErrorMessage>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="target_audience"
                  className="block text-sm font-medium text-gray-900 dark:text-gray-200"
                >
                  Target Audience <span className="text-red-500">*</span>
                </label>
                <Field
                  as={TextInput}
                  id="target_audience"
                  name="target_audience"
                  className={
                    errors.target_audience && touched.target_audience
                      ? "border-red-500"
                      : ""
                  }
                ></Field>
                <ErrorMessage name="target_audience">
                  {(msg) => (
                    <div className="mt-1 text-xs text-red-500">{msg}</div>
                  )}
                </ErrorMessage>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-900 dark:text-gray-200">
                  Periode Kampanye <span className="text-red-500">*</span>
                </label>
                <DatePicker
                  start_date="campaign_start_date"
                  end_date="campaign_end_date"
                  initialStartDate={
                    values.campaign_start_date
                      ? new Date(values.campaign_start_date)
                      : new Date()
                  }
                  initialEndDate={
                    values.campaign_end_date
                      ? new Date(values.campaign_end_date)
                      : new Date()
                  }
                />
                <ErrorMessage name="campaign_start_date">
                  {(msg) => (
                    <div className="mt-1 text-xs text-red-500">{msg}</div>
                  )}
                </ErrorMessage>
                <ErrorMessage name="campaign_end_date">
                  {(msg) => (
                    <div className="mt-1 text-xs text-red-500">{msg}</div>
                  )}
                </ErrorMessage>
              </div>

              <div className="space-y-2 md:col-span-2">
                <label
                  htmlFor="description"
                  className="block text-sm font-medium text-gray-900 dark:text-gray-200"
                >
                  Deskripsi
                </label>
                <Field name="description">
                  {({ field }: { field: FieldInputProps<string> }) => (
                    <Textarea
                      id="description"
                      placeholder="Masukkan deskripsi / catatan"
                      rows={4}
                      className={
                        errors.description && touched.description
                          ? "border-red-500"
                          : ""
                      }
                      {...field}
                    />
                  )}
                </Field>
                <ErrorMessage name="description">
                  {(msg) => (
                    <div className="mt-1 text-xs text-red-500">{msg}</div>
                  )}
                </ErrorMessage>
              </div>

              <div className="mt-6 flex items-start gap-2">
                <div className="flex h-5 items-center">
                  <Field
                    type="checkbox"
                    id="urgent_flag"
                    name="urgent_flag"
                    as={Checkbox}
                  />
                </div>
                <div className="flex flex-col">
                  <Label htmlFor="urgent_flag">Request Urgent</Label>
                  <div className="text-gray-500 dark:text-gray-300">
                    <span className="text-xs font-normal">
                      Diperlukan approval segera mungkin
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex justify-end gap-5 md:col-span-2">
                <Button
                  onClick={handleCancel}
                  outline
                  className="w-full cursor-pointer border-red-500 font-normal text-red-500 shadow hover:border-red-500 hover:bg-red-50 hover:text-red-600 md:w-fit dark:border-gray-600 dark:text-gray-300 dark:hover:border-gray-600 dark:hover:bg-gray-700"
                  type="button"
                >
                  <FaXmark className="mr-2 h-5 w-5" />
                  Batal
                </Button>
                <Button
                  type="submit"
                  className="bg-primary-500 hover:bg-primary-600 w-full cursor-pointer font-normal shadow md:w-fit dark:bg-gray-500 hover:dark:bg-gray-600"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      {isEdit ? "Memperbarui..." : "Menyimpan..."}
                    </>
                  ) : (
                    <>
                      <FaRegCircleCheck className="mr-2 h-5 w-5" />
                      {isEdit ? "Update" : "Simpan"}
                    </>
                  )}
                </Button>
              </div>
            </Form>
          );
        }}
      </Formik>
    </div>
  );
}