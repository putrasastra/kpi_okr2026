import axiosInstance from "@/components/providers/axios-instance";

export const uploadFile = async (file: File, options?: UploadOptions) => {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const response = await axiosInstance.post(
      `/open-api/v1/s3/upload?folder=temp`,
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

export const deleteFile = async (file_name: string) => {
  try {
    const response = await axiosInstance.delete(
      `/open-api/v1/s3/delete?file_name=${file_name}`,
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

export const getFileUrlS3 = (file_name: string) => {
  return `https://assets.sastro.id/${file_name}`;
};

export interface UploadOptions {
  onUploadProgress?: (progressEvent: any) => void;
}
