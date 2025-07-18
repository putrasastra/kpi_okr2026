import axiosInstance from "@/components/providers/axios-instance";
import { API_URLS } from "@/lib/api-urls";
import { UploadOptions } from "./types";

export const uploadImage = async (file: File, options?: UploadOptions) => {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const response = await axiosInstance.post(
      `${API_URLS.SELLIN_URL}/storage/upload_image`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        onUploadProgress: options?.onUploadProgress,
      },
    );

    return response.data;
  } catch (error: any) {
    if (error.response?.data) {
      throw new Error(
        error.response.data.error?.message || "Terjadi kesalahan",
      );
    }
    throw error;
  }
};

export const deleteImage = async (file_name: string) => {
  try {
    const response = await axiosInstance.delete(
      `${API_URLS.SELLIN_URL}/storage/deleteimage/${file_name}`,
    );

    return response.data;
  } catch (error: any) {
    if (error.response?.data) {
      throw new Error(
        error.response.data.error?.message || "Terjadi kesalahan",
      );
    }
    throw error;
  }
};

export const getImageUrl = (
  file_name: string,
  type: "original" | "medium" | "high",
) => {
  let url;

  if (type === "original") {
    url = "files_image_ori";
  } else if (type === "medium") {
    url = "files_image_medium";
  } else if (type === "high") {
    url = "files_image_high";
  }

  return `${API_URLS.SELLIN_URL}/storage/${url}/${file_name}`;
};

export const getImageUrlS3 = (file_name: string) => {
  return `https://assets.sastro.id/${file_name}`;
};
