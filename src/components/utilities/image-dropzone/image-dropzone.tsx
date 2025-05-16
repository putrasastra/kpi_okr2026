"use client";

import { useRef, useState, useCallback } from "react";
import { HiX } from "react-icons/hi";
import { ImageDropzoneProps } from "./types";
import { IoCloudUploadOutline } from "react-icons/io5";
import {
  uploadImage,
  deleteImage,
  getImageUrl,
} from "@/services/file-services/file-services";
import { useMutation } from "@tanstack/react-query";
import { AxiosProgressEvent } from "axios";
import Image from "next/image";

const ImageDropzone: React.FC<ImageDropzoneProps> = ({
  field,
  form,
  error,
  touched,
  maxSizeMB = 2,
  acceptedFileTypes = "image/*",
  dropzoneText = "Klik untuk upload atau drag & drop",
  dropzoneSubText = "SVG, PNG, atau JPG (maks. 2MB)",
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [preview, setPreview] = useState(field.value || "");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const uploadMutation = useMutation({
    mutationFn: (file: File) => {
      return uploadImage(file, {
        onUploadProgress: (progressEvent: AxiosProgressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / (progressEvent.total || 100),
          );
          setUploadProgress(percentCompleted);
        },
      });
    },
    onSuccess: (response) => {
      const fileName = response?.message || "";
      setPreview(fileName);
      form.setFieldValue(field.name, fileName);
      setUploadProgress(0);
    },
    onError: () => {
      form.setFieldError(
        field.name,
        "Gagal mengupload gambar. Silakan coba lagi.",
      );
      setUploadProgress(0);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (fileName: string) => {
      const filename = fileName.split("/").pop() || fileName;
      return deleteImage(filename);
    },
    onSuccess: () => {
      console.log("Berhasil menghapus gambar");
    },
    onError: (error) => {
      console.error("Gagal menghapus gambar:", error);
    },
  });

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const processFile = useCallback(
    (file: File) => {
      if (!file.type.match(acceptedFileTypes.replace("*", ""))) {
        form.setFieldError(field.name, "File harus berupa gambar");
        return;
      }

      if (file.size > maxSizeMB * 1024 * 1024) {
        form.setFieldError(field.name, `Ukuran file maksimal ${maxSizeMB}MB`);
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setPreview(result);

        uploadMutation.mutate(file);
      };
      reader.readAsDataURL(file);
    },
    [field.name, form, acceptedFileTypes, maxSizeMB, uploadMutation],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        processFile(e.dataTransfer.files[0]);
      }
    },
    [processFile],
  );

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
        processFile(e.target.files[0]);
      }
    },
    [processFile],
  );

  const removeImage = useCallback(() => {
    if (uploadMutation.isPending) {
      uploadMutation.reset();
    }

    deleteMutation.mutate(field.value);

    setPreview("");
    form.setFieldValue(field.name, "");
    if (fileInputRef.current) fileInputRef.current.value = "";
    setUploadProgress(0);
  }, [field.name, field.value, form, uploadMutation, deleteMutation]);

  const isUploading = uploadMutation.isPending;

  return (
    <div>
      {!preview ? (
        <div
          className={`cursor-pointer rounded-lg border-2 border-dashed p-6 text-center transition-colors duration-200 ${
            isDragging
              ? "border-primary-500 bg-blue-50 dark:bg-gray-700"
              : error && touched
                ? "border-red-500 bg-red-50 dark:bg-gray-700"
                : "border-gray-300 hover:border-gray-400 dark:border-gray-600 dark:hover:border-gray-500"
          }`}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="flex flex-col items-center justify-center">
            <IoCloudUploadOutline className="mb-3 h-10 w-10 text-gray-400 dark:text-gray-300" />
            <p className="mb-2 text-sm text-gray-500 dark:text-gray-300">
              <span className="font-medium">{dropzoneText}</span>
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {dropzoneSubText}
            </p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept={acceptedFileTypes}
            onChange={handleFileChange}
          />
        </div>
      ) : (
        <div className="relative">
          <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
            <Image
              src={getImageUrl(preview, "original")}
              alt="Preview"
              className="mx-auto h-40 w-auto object-contain p-2"
              width={100}
              height={100}
            />

            {isUploading && (
              <div className="bg-opacity-60 absolute inset-0 flex flex-col items-center justify-center rounded-lg bg-black">
                <div className="mb-2 w-4/5">
                  <div className="h-2 w-full rounded-full bg-gray-300">
                    <div
                      className="bg-primary-500 h-full rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                </div>
                <p className="font-medium text-white">
                  {uploadProgress}% Uploaded
                </p>
              </div>
            )}
          </div>

          {!isUploading && (
            <button
              type="button"
              onClick={removeImage}
              className="absolute -top-2 -right-2 rounded-full bg-red-500 p-1 text-white shadow-md transition-colors hover:bg-red-600"
            >
              <HiX className="h-4 w-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default ImageDropzone;
