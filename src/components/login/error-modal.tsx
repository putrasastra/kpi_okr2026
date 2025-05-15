"use client";

import { Button, Modal, ModalBody, ModalHeader } from "flowbite-react";
import { useState } from "react";
import { HiOutlineExclamationCircle } from "react-icons/hi";

interface ErrorModalProps {
  openModal: boolean;
  message: string;
  setOpenModal: (open: boolean) => void;
}

const ErrorModal = ({ openModal, message, setOpenModal }: ErrorModalProps) => {
  return (
    <>
      <Modal
        show={openModal}
        size="md"
        onClose={() => setOpenModal(false)}
        popup
      >
        <ModalHeader />
        <ModalBody>
          <div className="text-center">
            <HiOutlineExclamationCircle className="mx-auto mb-4 h-14 w-14 text-gray-400 dark:text-gray-200" />
            <h3 className="mb-3 text-lg font-normal text-gray-800 dark:text-gray-400">
              Gagal Login!
            </h3>
            <h6 className="mb-5 text-sm text-gray-500">{message}</h6>
            <div className="flex justify-center gap-4">
              <Button color="red" onClick={() => setOpenModal(false)}>
                Tutup
              </Button>
            </div>
          </div>
        </ModalBody>
      </Modal>
    </>
  );
};

export default ErrorModal;
