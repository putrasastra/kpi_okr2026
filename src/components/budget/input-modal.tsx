"use client";

import {
  Button,
  Label,
  Modal,
  ModalBody,
  ModalFooter,
  Radio,
  TextInput,
} from "flowbite-react";
import { useRef } from "react";
import { Formik, Form, Field, ErrorMessage, FieldInputProps } from "formik";
import { InputBudgetModalProps } from "./types";
import { BudgetSchema } from "./schema";

const InputBudgetModal: React.FC<InputBudgetModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialValues = {
    name: "",
    description: "",
    total_amount: 0,
    is_active: false,
  },
  isEdit = false,
}) => {
  const nameInputRef = useRef<HTMLInputElement>(null);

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
          validationSchema={BudgetSchema}
          onSubmit={(values, { setSubmitting }) => {
            onSubmit(values);
            setSubmitting(false);
          }}
        >
          {({ errors, touched, values, setFieldValue }) => (
            <Form id="platform-form" className="space-y-5">
              <div>
                <Label
                  htmlFor="name"
                  className="mb-1 block font-medium text-gray-700 dark:text-gray-200"
                >
                  Nama
                </Label>
                <Field name="name">
                  {({ field }: { field: FieldInputProps<string> }) => (
                    <TextInput
                      id="name"
                      placeholder="Masukkan nama budget"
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
              <div>
                <Label
                  htmlFor="description"
                  className="mb-1 block font-medium text-gray-700 dark:text-gray-200"
                >
                  Deskripsi
                </Label>
                <Field name="description">
                  {({ field }: { field: FieldInputProps<string> }) => (
                    <TextInput
                      id="description"
                      placeholder="Masukkan deskripsi budget"
                      className="w-full transition-all duration-200 focus:ring-2 focus:ring-blue-300"
                      {...field}
                      color={
                        errors.description && touched.description
                          ? "failure"
                          : undefined
                      }
                    />
                  )}
                </Field>
                <ErrorMessage
                  name="description"
                  component="div"
                  className="mt-1.5 text-sm text-red-500"
                />
              </div>
              <div>
                <Label
                  htmlFor="total_amount"
                  className="mb-1 block font-medium text-gray-700 dark:text-gray-200"
                >
                  Nominal
                </Label>
                <Field name="total_amount">
                  {({ field }: { field: FieldInputProps<number> }) => (
                    <TextInput
                      type="number"
                      id="total_amount"
                      placeholder="Masukkan nama platform"
                      className="w-full transition-all duration-200 focus:ring-2 focus:ring-blue-300"
                      {...field}
                      color={
                        errors.total_amount && touched.total_amount
                          ? "failure"
                          : undefined
                      }
                    />
                  )}
                </Field>
                <ErrorMessage
                  name="total_amount"
                  component="div"
                  className="mt-1.5 text-sm text-red-500"
                />
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center">
                  <Field
                    type="radio"
                    id="active"
                    name="is_active"
                    as={Radio}
                    checked={values.is_active === true}
                    onChange={() => setFieldValue("is_active", true)}
                  />
                  <Label htmlFor="active" className="ml-2">
                    Aktif
                  </Label>
                </div>

                <div className="flex items-center">
                  <Field
                    type="radio"
                    id="inactive"
                    name="is_active"
                    as={Radio}
                    checked={values.is_active === false}
                    onChange={() => setFieldValue("is_active", false)}
                  />
                  <Label htmlFor="inactive" className="ml-2">
                    Non Aktif
                  </Label>
                </div>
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
            disabled={isEdit ? false : false}
          >
            {isEdit ? "Update Platform" : "Tambah Platform"}
          </Button>
        </div>
      </ModalFooter>
    </Modal>
  );
};

export default InputBudgetModal;
