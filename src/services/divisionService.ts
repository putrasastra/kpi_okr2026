import axiosInstance from "@/components/providers/axios-instance";
import { DivisionData } from "@/types";

// Types for KPI Division API
export interface KpiDivisionRequest {
  name: string;
  bonus_calculation_method: "OMSET_BASED" | "POINTS_BASED" | "NON_SALES";
}

export interface KpiDivisionResponse {
  id: number;
  uuid: string;
  name: string;
  bonus_calculation_method: "OMSET_BASED" | "POINTS_BASED" | "NON_SALES";
  created_at: string;
  updated_at: string;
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
const KPI_DIVISION_API = {
  BASE_URL: "http://localhost:8083",
  ENDPOINTS: {
    GET_ALL: "/secure/v1/kpi_division/get",
    CREATE: "/secure/v1/kpi_division/create",
    GET_BY_ID: "/secure/v1/kpi_division/get",
    UPDATE: "/secure/v1/kpi_division/update",
    DELETE: "/secure/v1/kpi_division/delete",
  },
};

export default class KpiDivisionService {
  // Get all divisions
  async getAll(): Promise<KpiDivisionResponse[]> {
    console.log("📖 Getting all KPI Divisions");

    const response = await axiosInstance.get<KpiDivisionResponse[]>(
      KPI_DIVISION_API.ENDPOINTS.GET_ALL,
    );

    return response.data;
  }

  // Create division
  async create(divisionData: KpiDivisionRequest): Promise<KpiDivisionResponse> {
    console.log("📝 Creating KPI Division:", divisionData);

    const response = await axiosInstance.post<KpiDivisionResponse>(
      KPI_DIVISION_API.ENDPOINTS.CREATE,
      divisionData,
    );

    return response.data;
  }

  // Get division by ID
  async getById(id: number): Promise<KpiDivisionResponse> {
    console.log(`📖 Getting KPI Division ${id}`);

    const response = await axiosInstance.get<KpiDivisionResponse>(
      `${KPI_DIVISION_API.ENDPOINTS.GET_BY_ID}/${id}`,
    );

    return response.data;
  }

  // Update division
  async update(
    id: number,
    divisionData: KpiDivisionRequest,
  ): Promise<KpiDivisionResponse> {
    console.log(`📝 Updating KPI Division ${id}:`, divisionData);

    const response = await axiosInstance.put<KpiDivisionResponse>(
      `${KPI_DIVISION_API.ENDPOINTS.UPDATE}/${id}`,
      divisionData,
    );

    return response.data;
  }

  // Delete division
  async delete(
    id: number,
    divisionData?: KpiDivisionRequest,
  ): Promise<boolean> {
    console.log(`🗑️ Deleting KPI Division ${id}`);

    const response = await axiosInstance.delete<any>(
      `${KPI_DIVISION_API.ENDPOINTS.DELETE}/${id}`,
    );

    return true;
  }

  // Utility method to transform API response to frontend format
  transformToFrontend(apiDivision: KpiDivisionResponse): DivisionData {
    return {
      id: apiDivision.id,
      name: apiDivision.name,
      bonusCalculationMethod: apiDivision.bonus_calculation_method,
      employees: [],
      history: [],
      kpiConfigs: [],
      bonusSchemes: [],
      kpiIndicators: [],
    };
  }

  // Utility method to transform frontend data to API format
  transformToApi(
    frontendDivision: Partial<KpiDivisionResponse>,
  ): KpiDivisionRequest {
    return {
      name: frontendDivision.name || "",
      bonus_calculation_method:
        frontendDivision.bonus_calculation_method || "OMSET_BASED",
    };
  }
  // Validation helpers
  validateDivisionData(data: Partial<KpiDivisionRequest>): string[] {
    const errors: string[] = [];

    if (!data.name || data.name.trim().length === 0) {
      errors.push("Division name is required");
    }

    if (data.name && data.name.trim().length < 2) {
      errors.push("Division name must be at least 2 characters long");
    }

    if (!data.bonus_calculation_method) {
      errors.push("Bonus calculation method is required");
    }

    const validMethods = ["OMSET_BASED", "POINTS_BASED", "NON_SALES"];
    if (
      data.bonus_calculation_method &&
      !validMethods.includes(data.bonus_calculation_method)
    ) {
      errors.push("Invalid bonus calculation method");
    }

    return errors;
  }
}
