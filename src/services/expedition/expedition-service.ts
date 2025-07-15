import axiosInstance from "@/components/providers/axios-instance";
import { API_URLS } from "@/lib/api-urls";
import { ExpeditionListResponse } from "./types";

export async function getExpeditionList(): Promise<ExpeditionListResponse> {
  const response = await axiosInstance.get(
    `${API_URLS.BASE_URL}/open-api/v1/list_expedition`,
  );
  return response.data;
}
