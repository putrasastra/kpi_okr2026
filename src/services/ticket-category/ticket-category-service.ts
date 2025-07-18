import axiosInstance from "@/components/providers/axios-instance";
import { API_URLS } from "@/lib/api-urls";
import { PayloadTicketCategoryPagination, TicketCategoryData } from "./types";

export const getAllTicketCategories = async () => {
  try {
    const response = await axiosInstance.get(
      `${API_URLS.BASE_URL}/open-api/v1/ticket_category/get-all`,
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

export const getDataTicketCategoryPagination = async (
  data: PayloadTicketCategoryPagination,
) => {
  try {
    const response = await axiosInstance.get(
      `${API_URLS.BASE_URL}/secure/v1/ticket_category/get-paginated?page=${data.page}&limit=${data.page_size}&search=${data.search || ""}`,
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

export const createTicketCategories = async (data: TicketCategoryData) => {
  try {
    const response = await axiosInstance.post(
      `${API_URLS.BASE_URL}/secure/v1/ticket_category/create`,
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

export const updateTicketCategories = async (
  id: number,
  data: TicketCategoryData,
) => {
  try {
    const response = await axiosInstance.put(
      `${API_URLS.BASE_URL}/secure/v1/ticket_category/${id}`,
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

export const deleteTicketCategories = async (id: number) => {
  try {
    const response = await axiosInstance.delete(
      `${API_URLS.BASE_URL}/secure/v1/ticket_category/${id}`,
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
