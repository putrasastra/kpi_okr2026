import axiosInstance from "@/components/providers/axios-instance";
import { API_URLS } from "@/lib/api-urls";

interface PlatformData {
  name: string;
  icon_url?: string;
  color_code?: string;
}

export const getAllPlatforms = async () => {
  try {
    const response = await axiosInstance.get(
      `${API_URLS.BASE_URL}/secure/v1/platform`,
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

export const createPlatforms = async (data: PlatformData) => {
  try {
    const response = await axiosInstance.post(
      `${API_URLS.BASE_URL}/secure/v1/platform/create`,
      data,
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

export const updatePlatforms = async (id: number, data: PlatformData) => {
  try {
    const response = await axiosInstance.put(
      `${API_URLS.BASE_URL}/secure/v1/platform/${id}`,
      data,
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

export const deletePlatforms = async (id: number) => {
  try {
    const response = await axiosInstance.delete(
      `${API_URLS.BASE_URL}/secure/v1/platform/${id}`,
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
