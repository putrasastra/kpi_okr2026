"use client";

import {
  Button,
  Label,
  Modal,
  ModalBody,
  ModalFooter,
  TextInput,
} from "flowbite-react";
import { useRef } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";

interface InputPlatformModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: PlatformFormValues) => void;
  initialValues?: PlatformFormValues;
  isEdit?: boolean;
}

export interface PlatformFormValues {
  name: string;
  icon_url?: string;
  color_code?: string;
}

const PlatformSchema = Yup.object().shape({
  name: Yup.string()
    .min(3, "Nama platform minimal 3 karakter")
    .max(50, "Nama platform tidak boleh lebih dari 50 karakter")
    .required("Nama platform tidak boleh kosong"),
});

const InputPlatformModal: React.FC<InputPlatformModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialValues = { name: "", icon_url: "", color_code: "" },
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
          validationSchema={PlatformSchema}
          onSubmit={(values, { setSubmitting }) => {
            onSubmit(values);
            setSubmitting(false);
          }}
        >
          {({ isSubmitting, errors, touched }) => (
            <Form id="platform-form" className="space-y-5">
              <div>
                <Label
                  htmlFor="name"
                  className="mb-1 block font-medium text-gray-700 dark:text-gray-200"
                >
                  Nama Platform
                </Label>
                <Field name="name">
                  {({ field }: any) => (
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
              <div>
                <Label
                  htmlFor="icon_url"
                  className="mb-1 block font-medium text-gray-700 dark:text-gray-200"
                >
                  Icon URL
                </Label>
                <Field name="icon_url">
                  {({ field }: any) => (
                    <TextInput
                      id="icon_url"
                      placeholder="Masukkan nama platform"
                      className="w-full transition-all duration-200 focus:ring-2 focus:ring-blue-300"
                      {...field}
                      color={
                        errors.icon_url && touched.icon_url
                          ? "failure"
                          : undefined
                      }
                    />
                  )}
                </Field>
                <ErrorMessage
                  name="icon_url"
                  component="div"
                  className="mt-1.5 text-sm text-red-500"
                />
              </div>
              <div>
                <Label
                  htmlFor="color_code"
                  className="mb-1 block font-medium text-gray-700 dark:text-gray-200"
                >
                  Kode Warna
                </Label>
                <Field name="color_code">
                  {({ field }: any) => (
                    <TextInput
                      id="color_code"
                      placeholder="Masukkan nama platform"
                      className="w-full transition-all duration-200 focus:ring-2 focus:ring-blue-300"
                      {...field}
                      color={
                        errors.color_code && touched.color_code
                          ? "failure"
                          : undefined
                      }
                    />
                  )}
                </Field>
                <ErrorMessage
                  name="color_code"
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
            disabled={isEdit ? false : false}
          >
            {isEdit ? "Update Platform" : "Tambah Platform"}
          </Button>
        </div>
      </ModalFooter>
    </Modal>
  );
};

export default InputPlatformModal;
