import axiosInstance from "@/components/providers/axios-instance";
import { API_URLS } from "@/lib/api-urls";

interface CampaignData {
  name: string;
}

export const getAllCampaigns = async () => {
  try {
    const response = await axiosInstance.get(
      `${API_URLS.BASE_URL}/secure/v1/campaign`,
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

export const createCampaigns = async (data: CampaignData) => {
  try {
    const response = await axiosInstance.post(
      `${API_URLS.BASE_URL}/secure/v1/campaign/create`,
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

export const updateCampaigns = async (id: number , data: CampaignData) => {
  try {
    const response = await axiosInstance.put(
      `${API_URLS.BASE_URL}/secure/v1/campaign/${id}`,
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

export const deleteCampaigns = async (id: number) => {
  try {
    const response = await axiosInstance.delete(
      `${API_URLS.BASE_URL}/secure/v1/campaign/${id}`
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
