import axiosInstance from "@/components/providers/axios-instance";
import { KpiConfig } from "@/types";

// Types for KPI Config API
interface KpiConfigRequest {
  division_id: number;
  platform: string;
  name: string;
  bobot: number;
  target: number;
  min_target?: number | null;
  type: "higher_is_better" | "lower_is_better";
  is_currency: boolean;
  is_percentage: boolean;
  special_calc?: string | null;
  point_capping: "capped" | "uncapped";
  description?: string;
}

interface KpiConfigResponse {
  id: number;
  uuid: string;
  platform: string;
  name: string;
  bobot: number;
  target: number;
  min_target?: number | null;
  type: "higher_is_better" | "lower_is_better";
  is_currency: boolean;
  is_percentage: boolean;
  special_calc?: string | null;
  point_capping: "capped" | "uncapped";
  created_at: string;
  updated_at: string;
  description?: string;
}

interface ApiResponse<T> {
  data: T;
  error: string | null;
}

interface Error {
  message: string;
  status?: number;
}

// API Configuration
const KPI_CONFIG_API = {
  ENDPOINTS: {
    GET_ALL_DIVISION: "/secure/v1/kpi_config/get_all_division",
    GET_BY_ID: "/secure/v1/kpi_config/get",
    CREATE: "/secure/v1/kpi_config/create",
    UPDATE: "/secure/v1/kpi_config/update",
    DELETE: "/secure/v1/kpi_config/delete",
    GET_BY_DIVISION: "/secure/v1/kpi_config/get_by_division_id", // Assumed endpoint
    GET_ALL: "/secure/v1/kpi_config/get_all", // Assumed endpoint
  },
};

export default class KpiConfigService {
  // Get KPI Config by ID
  async getById(id: number): Promise<KpiConfigResponse> {
    console.log(`📖 Getting KPI Config ${id}`);

    const response = await axiosInstance.get<ApiResponse<KpiConfigResponse>>(
      `${KPI_CONFIG_API.ENDPOINTS.GET_BY_ID}/${id}`,
    );

    return response.data.data;
  }

  async getAllDivision(): Promise<KpiConfigResponse[]> {
    const response = await axiosInstance.get<ApiResponse<KpiConfigResponse[]>>(
      `${KPI_CONFIG_API.ENDPOINTS.GET_ALL_DIVISION}`,
    );

    return response.data.data;
  }

  // Create KPI Config
  async create(configData: KpiConfigRequest): Promise<string> {
    console.log("📝 Creating KPI Config:", configData);

    const response = await axiosInstance.post<string>(
      KPI_CONFIG_API.ENDPOINTS.CREATE,
      configData,
    );

    return response.data; // Returns "ok"
  }

  // Update KPI Config
  async update(id: number, configData: KpiConfigRequest): Promise<string> {
    console.log(`📝 Updating KPI Config ${id}:`, configData);

    const response = await axiosInstance.put<string>(
      `${KPI_CONFIG_API.ENDPOINTS.UPDATE}/${id}`,
      configData,
    );

    return response.data; // Returns "ok"
  }

  // Delete KPI Config
  async delete(id: number): Promise<boolean> {
    console.log(`🗑️ Deleting KPI Config ${id}`);

    const response = await axiosInstance.delete<any>(
      `${KPI_CONFIG_API.ENDPOINTS.DELETE}/${id}`,
    );

    return true;
  }

  // Get all KPI Configs by Division (assumed endpoint)
  async getByDivision(divisionId: number): Promise<KpiConfigResponse[]> {
    console.log(`📖 Getting KPI Configs for division ${divisionId}`);

    const response = await axiosInstance.get<ApiResponse<KpiConfigResponse[]>>(
      `${KPI_CONFIG_API.ENDPOINTS.GET_BY_DIVISION}?division_id=${divisionId}`,
    );

    return response.data.data;
  }

  // Get all KPI Configs (assumed endpoint)
  async getAll(): Promise<KpiConfigResponse[]> {
    console.log("📖 Getting all KPI Configs");

    const response = await axiosInstance.get<ApiResponse<KpiConfigResponse[]>>(
      KPI_CONFIG_API.ENDPOINTS.GET_ALL,
    );

    return response.data.data;
  }

  // Utility method to transform API response to frontend format
  transformToFrontend(apiConfig: KpiConfigResponse): KpiConfig {
    return {
      id: apiConfig.id,
      platform: apiConfig.platform,
      name: apiConfig.name,
      bobot: apiConfig.bobot,
      target: apiConfig.target,
      minTarget: apiConfig.min_target || undefined,
      type: apiConfig.type,
      isCurrency: apiConfig.is_currency,
      isPercentage: apiConfig.is_percentage,
      specialCalc: apiConfig.special_calc || undefined,
      pointCapping: apiConfig.point_capping,
      description: apiConfig.description,
    };
  }

  // Utility method to transform frontend data to API format
  transformToApi(
    frontendConfig: Partial<KpiConfig>,
    divisionId: number,
  ): KpiConfigRequest {
    return {
      division_id: divisionId,
      platform: frontendConfig.platform || "",
      name: frontendConfig.name || "",
      bobot: frontendConfig.bobot || 0,
      target: frontendConfig.target || 0,
      min_target: frontendConfig.minTarget || null,
      type: frontendConfig.type || "higher_is_better",
      is_currency: frontendConfig.isCurrency || false,
      is_percentage: frontendConfig.isPercentage || false,
      special_calc: frontendConfig.specialCalc || null,
      point_capping: frontendConfig.pointCapping || "uncapped",
      description: frontendConfig.description,
    };
  }

  // Batch operations
  async createMultiple(configs: KpiConfigRequest[]): Promise<string[]> {
    const results: string[] = [];

    for (const config of configs) {
      try {
        const result = await this.create(config);
        results.push(result);
      } catch (error) {
        console.error(`Failed to create config ${config.name}:`, error);
        throw error;
      }
    }

    return results;
  }

  async updateMultiple(
    updates: Array<{ id: number; data: KpiConfigRequest }>,
  ): Promise<string[]> {
    const results: string[] = [];

    for (const update of updates) {
      try {
        const result = await this.update(update.id, update.data);
        results.push(result);
      } catch (error) {
        console.error(`Failed to update config ${update.id}:`, error);
        throw error;
      }
    }

    return results;
  }

  async deleteMultiple(ids: number[]): Promise<boolean[]> {
    const results: boolean[] = [];

    for (const id of ids) {
      try {
        const result = await this.delete(id);
        results.push(result);
      } catch (error) {
        console.error(`Failed to delete config ${id}:`, error);
        throw error;
      }
    }

    return results;
  }

  // Validation helpers
  validateConfigData(data: Partial<KpiConfigRequest>): string[] {
    const errors: string[] = [];

    if (!data.division_id || data.division_id <= 0) {
      errors.push("Division ID is required and must be positive");
    }

    if (!data.platform || data.platform.trim().length === 0) {
      errors.push("Platform is required");
    }

    if (!data.name || data.name.trim().length === 0) {
      errors.push("KPI name is required");
    }

    if (!data.bobot || data.bobot <= 0 || data.bobot > 100) {
      errors.push("Bobot must be between 1 and 100");
    }

    if (data.target === undefined || data.target === null) {
      errors.push("Target is required");
    }

    if (data.target !== undefined && data.target < 0) {
      errors.push("Target cannot be negative");
    }

    const validTypes = ["higher_is_better", "lower_is_better"];
    if (data.type && !validTypes.includes(data.type)) {
      errors.push("Invalid KPI type");
    }

    const validCapping = ["capped", "uncapped"];
    if (data.point_capping && !validCapping.includes(data.point_capping)) {
      errors.push("Invalid point capping value");
    }

    // Special validation for ROAS
    if (
      data.special_calc === "ROAS" &&
      (!data.min_target || data.min_target <= 0)
    ) {
      errors.push("ROAS KPIs must have a positive minimum target");
    }

    return errors;
  }

  // Helper to calculate total bobot for a division
  async getTotalBobot(divisionId: number): Promise<number> {
    try {
      const configs = await this.getByDivision(divisionId);
      return configs.reduce((sum, config) => sum + config.bobot, 0);
    } catch (error) {
      console.error("Failed to calculate total bobot:", error);
      return 0;
    }
  }
}
