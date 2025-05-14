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

interface InputCampaignModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: CampaignFormValues) => void;
  initialValues?: CampaignFormValues;
  isEdit?: boolean;
}

export interface CampaignFormValues {
  name: string;
}

const CampaignSchema = Yup.object().shape({
  name: Yup.string()
    .min(3, "Nama campaign minimal 3 karakter")
    .max(50, "Nama campaign tidak boleh lebih dari 50 karakter")
    .required("Nama campaign tidak boleh kosong"),
});

const InputCampaignModal: React.FC<InputCampaignModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialValues = { name: "" },
  isEdit = false,
}) => {
  const nameInputRef = useRef<HTMLInputElement>(null);

  return (
    <Modal
      show={isOpen}
      size="md"
      onClose={onClose}
      dismissible
      position="center"
    >
      {/* Header with dark mode support */}
      <div className="from-primary-50 rounded-t-lg border-b border-gray-100 bg-gradient-to-r to-indigo-50 p-6 dark:border-gray-700 dark:from-gray-800 dark:to-gray-700">
        <h3 className="text-2xl font-semibold text-gray-800 dark:text-white">
          {isEdit ? "Edit Campaign" : "Tambah Campaign"}
        </h3>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-300">
          {isEdit
            ? "Ubah nama campaign yang sudah ada"
            : "Buat pilihan campaign baru"}
        </p>
      </div>

      <ModalBody className="bg-white dark:bg-gray-800">
        <Formik
          initialValues={initialValues}
          validationSchema={CampaignSchema}
          onSubmit={(values, { setSubmitting }) => {
            onSubmit(values);
            setSubmitting(false);
          }}
        >
          {({ isSubmitting, errors, touched }) => (
            <Form id="campaign-form" className="space-y-5">
              <div>
                <Label
                  htmlFor="name"
                  className="mb-1 block font-medium text-gray-700 dark:text-gray-200"
                >
                  Nama Campaign
                </Label>
                <Field name="name">
                  {({ field }: any) => (
                    <TextInput
                      id="name"
                      placeholder="Masukkan nama campaign"
                      className="focus:ring-primary-300 w-full transition-all duration-200 focus:ring-2 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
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
                  className="mt-1.5 text-sm text-red-500 dark:text-red-400"
                />
              </div>

              <div className="text-primary-700 dark:text-primary-300 mt-2 flex items-center gap-2 text-sm">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                >
                  <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16zm.93-9.412-1 4.705c-.07.34.029.533.304.533.194 0 .487-.07.686-.246l-.088.416c-.287.346-.92.598-1.465.598-.703 0-1.002-.422-.808-1.319l.738-3.468c.064-.293.006-.399-.287-.47l-.451-.081.082-.381 2.29-.287zM8 5.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2z" />
                </svg>
                <span>Nama campaign harus jelas dan deskriptif</span>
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
            form="campaign-form"
            className="bg-primary-500 hover:bg-primary-600 dark:bg-primary-600 dark:hover:bg-primary-700 cursor-pointer px-4 font-medium text-white transition-all duration-200 hover:shadow-md"
            disabled={isEdit ? false : false}
          >
            {isEdit ? "Update Campaign" : "Tambah Campaign"}
          </Button>
        </div>
      </ModalFooter>
    </Modal>
  );
};

export default InputCampaignModal;
