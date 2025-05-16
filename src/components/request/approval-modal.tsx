"use client";

import {
  Button,
  Label,
  Modal,
  ModalBody,
  ModalFooter,
  Radio,
  Textarea,
} from "flowbite-react";
import { Formik, Form, Field, ErrorMessage, FieldInputProps } from "formik";
import { ApprovalModalProps } from "./types";
import { ApprovalSchema } from "./schema";

const ApprovalModal: React.FC<ApprovalModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  isLoading,
  initialValues = { status: "APPROVED", rejection_reason: "" },
}) => {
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
          Update Status Request
        </h3>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-300">
          Pilih status untuk request ini
        </p>
      </div>

      <ModalBody className="bg-white dark:bg-gray-800">
        <Formik
          initialValues={initialValues}
          validationSchema={ApprovalSchema}
          onSubmit={(values, { setSubmitting }) => {
            onSubmit({
              status: values.status as "APPROVED" | "REJECT",
              rejectionReason: values.rejection_reason,
            });
            setSubmitting(false);
          }}
        >
          {({ values }) => (
            <Form id="approval-form" className="space-y-5">
              <div className="flex items-center gap-4">
                <div className="flex items-center">
                  <Field
                    type="radio"
                    id="status-approve"
                    name="status"
                    value="APPROVED"
                    as={Radio}
                  />
                  <Label htmlFor="status-approve" className="ml-2">
                    Approve
                  </Label>
                </div>

                <div className="flex items-center">
                  <Field
                    type="radio"
                    id="status-reject"
                    name="status"
                    value="REJECT"
                    as={Radio}
                  />
                  <Label htmlFor="status-reject" className="ml-2">
                    Reject
                  </Label>
                </div>
              </div>

              {/* Conditionally show rejection reason */}
              {values.status === "REJECT" && (
                <div className="mt-4">
                  <Label
                    htmlFor="rejection_reason"
                    className="mb-1 block font-medium text-gray-700 dark:text-gray-200"
                  >
                    Alasan Penolakan
                  </Label>
                  <Field name="rejection_reason">
                    {({ field }: { field: FieldInputProps<string> }) => (
                      <Textarea
                        id="rejection_reason"
                        placeholder="Masukkan alasan penolakan"
                        rows={4}
                        className="focus:ring-primary-300 w-full transition-all duration-200 focus:ring-2 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        {...field}
                      />
                    )}
                  </Field>
                  <ErrorMessage
                    name="rejection_reason"
                    component="div"
                    className="mt-1.5 text-sm text-red-500 dark:text-red-400"
                  />
                </div>
              )}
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
            form="approval-form"
            className="bg-primary-500 hover:bg-primary-600 dark:bg-primary-600 dark:hover:bg-primary-700 cursor-pointer px-4 font-medium text-white transition-all duration-200 hover:shadow-md"
            disabled={isLoading}
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                <span>Processing...</span>
              </div>
            ) : (
              "Update Status"
            )}
          </Button>
        </div>
      </ModalFooter>
    </Modal>
  );
};

export default ApprovalModal;
