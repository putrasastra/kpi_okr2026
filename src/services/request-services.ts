import axiosInstance from "@/components/providers/axios-instance";
import { API_URLS } from "@/lib/api-urls";

interface RequestData {
  page: number;
  page_size: number;
}

interface CreateBudgetRequest {
  title: string;
  description: string;
  campaign_id: number;
  amount: number;
  platform_id: number;
  campaign_start_date: string;
  campaign_end_date: string;
  target_audience: string;
  urgent_flag: boolean;
}

interface UpdateStatusRequest {
  id: number;
  status: string;
  rejection_reason?: string | null;
}

export const getDataRequest = async (data: RequestData) => {
  try {
    const response = await axiosInstance.get(
      `${API_URLS.BASE_URL}/secure/v1/request_budget?page=${data.page}&limit=${data.page_size}`,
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

export const createRequest = async (data: CreateBudgetRequest) => {
  try {
    const response = await axiosInstance.post(
      `${API_URLS.BASE_URL}/secure/v1/request_budget/create`,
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

export const updateStatusRequest = async (data: UpdateStatusRequest) => {
  try {
    const response = await axiosInstance.post(
      `${API_URLS.BASE_URL}/secure/v1/request_budget/update_status`,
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
