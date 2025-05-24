import axiosInstance from "@/components/providers/axios-instance";
import { API_URLS } from "@/lib/api-urls";
import { BudgetRequest, ParamsBudget } from "./types";

export const getAllBudgets = async (data: ParamsBudget) => {
  try {
    const response = await axiosInstance.get(
      `${API_URLS.BASE_URL}/secure/v1/budget?page=${data.page_number}&limit=${data.page_size}`,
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

export const createBudgets = async (data: BudgetRequest) => {
  try {
    const response = await axiosInstance.post(
      `${API_URLS.BASE_URL}/secure/v1/budget/create`,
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

export const updateBudgets = async (data: BudgetRequest) => {
  try {
    const response = await axiosInstance.post(
      `${API_URLS.BASE_URL}/secure/v1/budget/update`,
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
