"use client";

import { Field, Form, Formik, ErrorMessage } from "formik";
import {
  Button,
  Checkbox,
  Label,
  Select,
  Textarea,
  TextInput,
} from "flowbite-react";
import { useRouter } from "next/navigation";
import { FaNewspaper, FaRegCircleCheck, FaXmark } from "react-icons/fa6";
import DatePicker from "@/components/Utilities/datePicker";
import { getAllCampaigns } from "@/services/campaign-services";
import { useQuery } from "@tanstack/react-query";
import { getAllPlatforms } from "@/services/platform-service";
import { createRequest } from "@/services/request-services";
import { BudgetRequestSchema } from "./schema";
import { BudgetFormValues } from "./types";

export default function InputPage() {
  const router = useRouter();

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

  const { data: dataCampaigns, refetch: refetchCampaigns } = useQuery({
    queryKey: ["campaign"],
    queryFn: () => getAllCampaigns(),
    retry: 1,
    retryDelay: 1000,
  });

  const { data: dataPlatforms, refetch: refetchPlatforms } = useQuery({
    queryKey: ["platform"],
    queryFn: () => getAllPlatforms(),
    retry: 1,
    retryDelay: 1000,
  });

  const onSubmit = async (values: BudgetFormValues, { setSubmitting }: any) => {
    try {
      console.log("Form values:", values);

      await createRequest(values);
      router.push("/request");
    } catch (error) {
      console.error("Error submitting form:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  return (
    <div className="space-y-7 rounded-lg bg-white p-4 shadow-md transition-colors duration-200 dark:bg-gray-800">
      <div className="flex items-center gap-2">
        <FaNewspaper className="text-primary-500 transition-colors duration-200 dark:text-gray-100" />
        <h1 className="text-lg font-medium transition-colors duration-200 dark:text-gray-100">
          Input Budget
        </h1>
      </div>

      <Formik
        initialValues={initialValues}
        validationSchema={BudgetRequestSchema}
        onSubmit={onSubmit}
      >
        {({ isSubmitting, errors, touched, setFieldValue }) => (
          <Form className="grid grid-cols-1 gap-7 md:grid-cols-2">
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
              <Field
                as={Select}
                id="campaign_id"
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                  setFieldValue("campaign_id", Number(e.target.value));
                }}
                className={
                  errors.campaign_id && touched.campaign_id
                    ? "border-red-500"
                    : ""
                }
              >
                <option hidden value="">
                  Pilih campaign
                </option>
                {dataCampaigns?.data?.map((campaign: any) => (
                  <option key={campaign.id} value={campaign.id}>
                    {campaign.name}
                  </option>
                ))}
              </Field>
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
              <Field
                as={Select}
                id="platform"
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                  setFieldValue("platform_id", Number(e.target.value));
                }}
                className={
                  errors.platform_id && touched.platform_id
                    ? "border-red-500"
                    : ""
                }
              >
                <option hidden value="">
                  Pilih platform
                </option>
                {dataPlatforms?.data?.map((platform: any) => (
                  <option key={platform.id} value={platform.id}>
                    {platform.name}
                  </option>
                ))}
              </Field>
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
              <Field name="amount">
                {({ field }: { field: any }) => (
                  <TextInput
                    id="amount"
                    type="number"
                    placeholder="Rp. 1.000.000"
                    className={`w-full ${errors.amount && touched.amount ? "border-red-500" : ""}`}
                    {...field}
                  />
                )}
              </Field>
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
                initialStartDate={new Date(initialValues.campaign_start_date)}
                initialEndDate={new Date(initialValues.campaign_end_date)}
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
                {({ field }: { field: any }) => (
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
                className="bg-primary-500 hover:bg-primary-600 dark:bg-gray-500 w-full cursor-pointer font-normal shadow md:w-fit hover:dark:bg-gray-600"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Menyimpan...
                  </>
                ) : (
                  <>
                    <FaRegCircleCheck className="mr-2 h-5 w-5" />
                    Simpan
                  </>
                )}
              </Button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
}
