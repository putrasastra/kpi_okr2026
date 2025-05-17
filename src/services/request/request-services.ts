import axiosInstance from "@/components/providers/axios-instance";
import { API_URLS } from "@/lib/api-urls";
import { CreateBudgetRequest, RequestData, UpdateStatusRequest } from "./types";

export const getRequestSummary = async (params: {
  platform?: string;
  start_date?: string;
  end_date?: string;
}) => {
  const { platform, start_date, end_date } = params;
  const response = await axiosInstance.get(
    `${API_URLS.BASE_URL}/secure/v1/request_budget/summary`,
    {
      params: { platform, start_date, end_date },
    },
  );
  return response.data;
};

export const getDataRequest = async (data: RequestData) => {
  try {
    const response = await axiosInstance.get(
      `${API_URLS.BASE_URL}/secure/v1/request_budget?page=${data.page}&limit=${data.page_size}&start_date=${data.start_date || ""}&end_date=${data.end_date || ""}&status=${data.status || ""}&platform=${data.platform || ""}`,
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

export const getDataRequestById = async (id: number) => {
  try {
    const response = await axiosInstance.get(
      `${API_URLS.BASE_URL}/secure/v1/request_budget/get-by-id/${id}`,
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

export const updateRequest = async (id: number, data: CreateBudgetRequest) => {
  try {
    const response = await axiosInstance.put(
      `${API_URLS.BASE_URL}/secure/v1/request_budget/${id}`,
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
