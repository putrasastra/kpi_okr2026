"use client";

import {
  Button,
  Label,
  Modal,
  ModalBody,
  ModalFooter,
  TextInput,
} from "flowbite-react";
import { ErrorMessage, Field, FieldInputProps, Form, Formik } from "formik";
import { useRef } from "react";
import { PlatformSchema } from "./schema";
import { InputPlatformModalProps } from "./types";
// Import komponen ImageDropzone
import ReactSelect from "@/components/utilities/react-select/react-select";
import { getAllExpenses } from "@/services/expense/expense-service";
import { ExpenseData } from "@/services/expense/types";
import { useQuery } from "@tanstack/react-query";

const InputPlatformModal: React.FC<InputPlatformModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialValues = {
    name: "",
    icon_url: "",
    color_code: "",
    expense_tag_id: null,
  },
  isEdit = false,
}) => {
  const nameInputRef = useRef<HTMLInputElement>(null);
  const { data: dataExpenses } = useQuery({
    queryKey: ["expenses"],
    queryFn: () => getAllExpenses(),
    retry: 1,
    retryDelay: 1000,
  });
  return (
    <Modal show={isOpen} size="md" onClose={onClose} dismissible>
      <div className="from-primary-50 rounded-t-lg border-b border-gray-100 bg-gradient-to-r to-indigo-50 p-6 dark:border-gray-700 dark:from-gray-800 dark:to-gray-700">
        <h3 className="text-2xl font-semibold text-gray-800 dark:text-white">
          {isEdit ? "Edit Platform" : "Tambah Platform"}
        </h3>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-300">
          {isEdit
            ? "Ubah nama platform yang sudah ada"
            : "Buat pilihan platform baru"}
        </p>
      </div>

      <ModalBody className="bg-white dark:bg-gray-800">
        <Formik
          initialValues={initialValues}
          validationSchema={PlatformSchema}
          onSubmit={(values, { setSubmitting }) => {
            onSubmit(values);
            setSubmitting(false);
          }}
        >
          {({ errors, touched }) => (
            <Form id="platform-form" className="space-y-5">
              <div className="space-y-2">
                <label
                  htmlFor="expense_tag_id"
                  className="block text-sm font-medium text-gray-900 dark:text-gray-200"
                >
                  Expense Type <span className="text-red-500">*</span>
                </label>
                <ReactSelect
                  isClearable
                  id="expense_tag_id"
                  name="expense_tag_id"
                  placeholder="Pilih expense type"
                  options={
                    dataExpenses?.data?.map((expense: ExpenseData) => ({
                      value: expense.id,
                      label: expense.name,
                    })) || []
                  }
                />
              </div>

              <div>
                <Label
                  htmlFor="name"
                  className="mb-1 block font-medium text-gray-700 dark:text-gray-200"
                >
                  Nama Platform
                </Label>
                <Field name="name">
                  {({ field }: { field: FieldInputProps<string> }) => (
                    <TextInput
                      id="name"
                      placeholder="Masukkan nama platform"
                      className="w-full transition-all duration-200 focus:ring-2 focus:ring-blue-300"
                      ref={nameInputRef}
                      {...field}
                      color={
                        errors.name && touched.name ? "failure" : undefined
                      }
                    />
                  )}
                </Field>
                <ErrorMessage
                  name="name"
                  component="div"
                  className="mt-1.5 text-sm text-red-500"
                />
              </div>
            </Form>
          )}
        </Formik>
      </ModalBody>

      <ModalFooter className="from-primary-50 rounded-b-lg border-t border-gray-100 bg-gradient-to-r to-indigo-50 dark:border-gray-700 dark:from-gray-800 dark:to-gray-700">
        <div className="flex w-full justify-end gap-3">
          <Button
            color="light"
            onClick={onClose}
            className="cursor-pointer px-4 font-medium dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
          >
            Batal
          </Button>
          <Button
            type="submit"
            form="platform-form"
            className="bg-primary-500 hover:bg-primary-600 dark:bg-primary-600 dark:hover:bg-primary-700 cursor-pointer px-4 font-medium transition-all duration-200 hover:shadow-md"
          >
            {isEdit ? "Update Platform" : "Tambah Platform"}
          </Button>
        </div>
      </ModalFooter>
    </Modal>
  );
};

export default InputPlatformModal;
