import axiosInstance from "@/components/providers/axios-instance";
import { API_URLS } from "@/lib/api-urls";

interface RequestData {
  platform_id: number | null;
  start_date: string;
  end_date: string;
}

export const getDataTracking = async (data: RequestData) => {
  try {
    const response = await axiosInstance.post(
      `${API_URLS.BASE_URL}/secure/v1/budget/tracking`,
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

export const getTopSpending = async (data: RequestData) => {
  try {
    const response = await axiosInstance.post(
      `${API_URLS.BASE_URL}/secure/v1/budget/tracking_top_spending`,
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
