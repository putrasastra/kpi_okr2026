import axiosInstance from "@/components/providers/axios-instance";

// Types for KPI History API
interface KpiHistoryDetail {
  actual_value: number;
  point_earned: number;
  kpi_config_id: number;
}

interface KpiHistoryDetailResponse extends KpiHistoryDetail {
  id: number;
  kpi_history_id: number;
  created_at: string;
  updated_at: string;
  // Additional fields that might be included
  kpi_config?: {
    id: number;
    name: string;
    platform: string;
    target: number;
    bobot: number;
    type: "higher_is_better" | "lower_is_better";
    is_currency: boolean;
    is_percentage: boolean;
  };
}

// Dashboard specific types
interface DashboardSummaryResponse {
  total_staff: number;
  highest_points: number;
  total_bonus: number;
  bar_chart_new_point: Array<{
    staff_name: string;
    username: string;
    total_points: number;
  }>;
}

export interface HistoryTableEntry {
  id: number;
  kpi_month_year: string;
  staff_name: string;
  username: string;
  total_points: number;
  bonus_amount: number;
  performance_level: string;
  pdf_url: string;
  created_at: string;
}

interface TrendDataPoint {
  date: string;
  total_points: number;
  bonus_amount: number;
  performance_level: string;
}

interface KpiHistoryRequest {
  user_id: number;
  division_id: number;
  total_points: number;
  total_omset: number;
  bonus_amount: number;
  performance_level: string;
  pdf_url: string;
  history_date: string;
  details: KpiHistoryDetail[];
}

interface KpiHistoryResponse {
  id: number;
  user_id: number;
  division_id: number;
  total_points: number;
  total_omset: number;
  bonus_amount: number;
  performance_level: string;
  created_at: string;
  updated_at: string;
  details?: KpiHistoryDetailResponse[];
  // Additional fields that might be included
  user?: {
    id: number;
    name: string;
    username: string;
  };
  division?: {
    id: number;
    name: string;
  };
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
const KPI_HISTORY_API = {
  ENDPOINTS: {
    CREATE: "/secure/v1/kpi_history/create",
    GET_BY_ID: "/secure/v1/kpi_history/get", // Assumed endpoint
    UPDATE: "/secure/v1/kpi_history/update", // Assumed endpoint
    DELETE: "/secure/v1/kpi_history/delete",
    GET_BY_USER: "/secure/v1/kpi_history/get_by_user", // Assumed endpoint
    GET_BY_DIVISION: "/secure/v1/kpi_history/get_by_division", // Assumed endpoint
    GET_BY_DATE_RANGE: "/secure/v1/kpi_history/get_by_date_range", // Assumed endpoint
    GET_ALL: "/secure/v1/kpi_history/get_all", // Assumed endpoint
    // New dashboard endpoints
    SUMMARY: "/secure/v1/kpi_history/summary",
    HISTORY: "/secure/v1/kpi_history/get_by_division",
    SUMMARY_TREND: "/secure/v1/kpi_history/summary_trend",
  },
};

class KpiHistoryService {
  // Create KPI History
  async create(historyData: KpiHistoryRequest): Promise<string> {
    console.log("📝 Creating KPI History:", historyData);

    const response = await axiosInstance.post<ApiResponse<string>>(
      KPI_HISTORY_API.ENDPOINTS.CREATE,
      historyData,
    );

    return response.data.data; // Returns "ok" or similar
  }

  // Get KPI History by ID (assumed endpoint)
  async getById(id: number): Promise<KpiHistoryResponse> {
    console.log(`📖 Getting KPI History ${id}`);

    const response = await axiosInstance.get<ApiResponse<KpiHistoryResponse>>(
      `${KPI_HISTORY_API.ENDPOINTS.GET_BY_ID}/${id}`,
    );

    return response.data.data;
  }

  // Update KPI History (assumed endpoint)
  async update(id: number, historyData: KpiHistoryRequest): Promise<string> {
    console.log(`📝 Updating KPI History ${id}:`, historyData);

    const response = await axiosInstance.put<ApiResponse<string>>(
      `${KPI_HISTORY_API.ENDPOINTS.UPDATE}/${id}`,
      historyData,
    );

    return response.data.data;
  }

  // Delete KPI History
  async delete(id: number): Promise<boolean> {
    console.log(`🗑️ Deleting KPI History ${id}`);

    const response = await axiosInstance.delete<string>(
      `${KPI_HISTORY_API.ENDPOINTS.DELETE}/${id}`,
    );

    return response.data === "ok" || response.data === "deleted successfully";
  }

  // Get KPI History by User (assumed endpoint)
  async getByUser(
    userId: number,
    limit?: number,
  ): Promise<KpiHistoryResponse[]> {
    console.log(`📖 Getting KPI History for user ${userId}`);

    const queryParams = limit ? `?limit=${limit}` : "";
    const response = await axiosInstance.get<ApiResponse<KpiHistoryResponse[]>>(
      `${KPI_HISTORY_API.ENDPOINTS.GET_BY_USER}/${userId}${queryParams}`,
    );

    return response.data.data;
  }

  // Get KPI History by Division (assumed endpoint)
  async getSummaryHistory(
    divisionId: number,
  ): Promise<DashboardSummaryResponse> {
    const response = await axiosInstance.get<
      ApiResponse<DashboardSummaryResponse>
    >(`${KPI_HISTORY_API.ENDPOINTS.SUMMARY}?division_id=${divisionId}`);

    return response.data.data;
  }

  // Get KPI History by Division (assumed endpoint)
  async getByDivision(
    divisionId: number,
    limit?: number,
  ): Promise<HistoryTableEntry[]> {
    console.log(`📖 Getting KPI History for division ${divisionId}`);
    // const queryParams = limit ? `?limit=${limit}` : "";
    const response = await axiosInstance.get<ApiResponse<HistoryTableEntry[]>>(
      `${KPI_HISTORY_API.ENDPOINTS.GET_BY_DIVISION}?division_id=${divisionId}`,
    );

    return response.data.data;
  }
  // Get KPI History by Division (assumed endpoint)
  async getSummaryTrendHistory(
    divisionId: number,
    userId: number,
  ): Promise<TrendDataPoint[]> {
    const response = await axiosInstance.get<ApiResponse<TrendDataPoint[]>>(
      `${KPI_HISTORY_API.ENDPOINTS.SUMMARY_TREND}?division_id=${divisionId}&user_id=${userId}`,
    );

    return response.data.data;
  }
}

export default KpiHistoryService;
export type {
  KpiHistoryDetail,
  KpiHistoryDetailResponse,
  KpiHistoryRequest,
  KpiHistoryResponse,
};
