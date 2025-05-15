import axiosInstance from "@/components/providers/axios-instance";
import { API_URLS } from "@/lib/api-urls";

export const getDataDashboard = async () => {
  try {
    const response = await axiosInstance.get(
      `${API_URLS.BASE_URL}/secure/v1/budget/dashboard_analytics`,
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
