import axiosInstance from "@/components/providers/axios-instance";
import { KpiIndicator } from "@/types";

// Types for KPI Indicator API
export interface KpiIndicatorRequest {
  name: string;
  threshold: number;
  color: string;
}

export interface KpiIndicatorResponse {
  id: number;
  uuid: string;
  name: string;
  threshold: number;
  color: string;
  created_at: string;
  updated_at: string;
}

interface ApiResponse<T> {
  data: T;
  error: string | null;
}

interface ApiError {
  message: string;
  status?: number;
}

// API Configuration
const KPI_INDICATOR_API = {
  BASE_URL: "http://localhost:8083",
  ENDPOINTS: {
    CREATE: "/api/secure/v1/kpi_indicator/create",
    UPDATE: "/api/secure/v1/kpi_indicator/update",
    DELETE: "/api/secure/v1/kpi_indicator/delete",
    GET: "/api/secure/v1/kpi_indicator/get",
    GET_ALL: "/api/secure/v1/kpi_indicator/get_all",
  },
};

class KpiIndicatorService {
  // Create KPI Indicator
  async create(
    indicatorData: KpiIndicatorRequest,
  ): Promise<KpiIndicatorResponse> {
    console.log("📝 Creating KPI Indicator:", indicatorData);

    const response = await axiosInstance.post<KpiIndicatorResponse>(
      KPI_INDICATOR_API.ENDPOINTS.CREATE,
      indicatorData,
    );

    return response.data;
  }

  // Update KPI Indicator
  async update(
    id: number,
    indicatorData: KpiIndicatorRequest,
  ): Promise<KpiIndicatorResponse> {
    console.log(`📝 Updating KPI Indicator ${id}:`, indicatorData);

    const response = await axiosInstance.put<KpiIndicatorResponse>(
      `${KPI_INDICATOR_API.ENDPOINTS.UPDATE}/${id}`,
      indicatorData,
    );

    return response.data;
  }

  // Delete KPI Indicator
  async delete(id: number): Promise<boolean> {
    console.log(`🗑️ Deleting KPI Indicator ${id}`);
    const response = await axiosInstance.delete<any>(
      `${KPI_INDICATOR_API.ENDPOINTS.DELETE}/${id}`,
    );

    return true;
  }

  // Utility method to transform API response to frontend format
  transformToFrontend(apiIndicator: KpiIndicatorResponse): KpiIndicator {
    return {
      id: apiIndicator.id,
      uuid: apiIndicator.uuid,
      name: apiIndicator.name,
      threshold: apiIndicator.threshold,
      color: apiIndicator.color,
    };
  }

  // Utility method to transform frontend data to API format
  transformToApi(
    frontendIndicator: Partial<KpiIndicator>,
  ): KpiIndicatorRequest {
    return {
      name: frontendIndicator.name || "",
      threshold: frontendIndicator.threshold || 0,
      color: frontendIndicator.color || "bg-gray-500",
    };
  }
}

export default KpiIndicatorService;
