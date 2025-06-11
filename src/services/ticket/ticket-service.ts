import axiosInstance from "@/components/providers/axios-instance";
import { API_URLS } from "@/lib/api-urls";
import { TicketData } from "@/services/ticket/types";
import { PayloadTicketPagination } from "./types";

export const getAllTickets = async () => {
  try {
    const response = await axiosInstance.get(
      `${API_URLS.BASE_URL}/secure/v1/ticket`,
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

export const exportTicketing = async (data: PayloadTicketPagination) => {
  try {
    const response = await axiosInstance.post(
      `${API_URLS.BASE_URL}/secure/v1/ticketing/export`,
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

export const getDataTicketPagination = async (
  data: PayloadTicketPagination,
  user_id: string,
) => {
  try {
    const response = await axiosInstance.post(
      `${API_URLS.BASE_URL}/secure/v1/ticketing/paginated?user_id=${user_id}`,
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

export const createTicket = async (data: TicketData) => {
  try {
    const response = await axiosInstance.post(
      `${API_URLS.BASE_URL}/secure/v1/ticket/create`,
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

export const updateTicket = async (id: number, data: TicketData) => {
  try {
    const response = await axiosInstance.put(
      `${API_URLS.BASE_URL}/secure/v1/ticket/${id}`,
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

export const deleteTicket = async (id: number) => {
  try {
    const response = await axiosInstance.delete(
      `${API_URLS.BASE_URL}/secure/v1/ticket/${id}`,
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
