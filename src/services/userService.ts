import axiosInstance from "@/components/providers/axios-instance";

// Types for KPI Employee API
interface Employee {
  id: number;
  name: string;
  username: string;
}

interface KpiEmployeeRequest {
  division_id: number;
  user_id: number;
}

interface KpiEmployeeResponse {
  id: number;
  division_id: number;
  user_id: number;
  created_at: string;
  updated_at: string;
  // Additional fields that might be included
  employee?: Employee;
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
const KPI_EMPLOYEE_API = {
  BASE_URL: "http://localhost:8083",
  ENDPOINTS: {
    SEARCH_BY_USERNAME: "/secure/v1/kpi_employee/search_by_username",
    CREATE: "/secure/v1/kpi_employee/create",
    DELETE: "/secure/v1/kpi_employee/delete",
    GET_BY_DIVISION: "/secure/v1/kpi_employee/get_by_division", // Assumed endpoint
    GET_ALL: "/secure/v1/kpi_employee/get_all", // Assumed endpoint
  },
};

class KpiEmployeeService {
  // Search employees by username
  async searchByUsername(username: string): Promise<Employee[]> {
    console.log(`🔍 Searching employees with username: ${username}`);

    if (!username.trim()) {
      return [];
    }

    const response = await axiosInstance.get<ApiResponse<Employee[]>>(
      `${KPI_EMPLOYEE_API.ENDPOINTS.SEARCH_BY_USERNAME}?username=${encodeURIComponent(username)}`,
    );

    return response.data.data;
  }

  // Create KPI Employee assignment
  async create(employeeData: KpiEmployeeRequest): Promise<string> {
    console.log("📝 Creating KPI Employee assignment:", employeeData);

    const response = await axiosInstance.post<ApiResponse<string>>(
      KPI_EMPLOYEE_API.ENDPOINTS.CREATE,
      employeeData,
    );

    return response.data.data; // Returns "ok"
  }

  // Delete KPI Employee assignment
  async delete(id: number): Promise<boolean> {
    console.log(`🗑️ Deleting KPI Employee assignment ${id}`);

    const response = await axiosInstance.delete<ApiResponse<string>>(
      `${KPI_EMPLOYEE_API.ENDPOINTS.DELETE}/${id}`,
    );

    return response.data.data === "ok";
  }

  // Get employees by division (assumed endpoint)
  async getByDivision(divisionId: number): Promise<KpiEmployeeResponse[]> {
    console.log(`📖 Getting KPI employees for division ${divisionId}`);

    const response = await axiosInstance.get<
      ApiResponse<KpiEmployeeResponse[]>
    >(`${KPI_EMPLOYEE_API.ENDPOINTS.GET_BY_DIVISION}/${divisionId}`);

    return response.data.data;
  }

  // Get all KPI employee assignments (assumed endpoint)
  async getAll(): Promise<KpiEmployeeResponse[]> {
    console.log("📖 Getting all KPI employee assignments");

    const response = await axiosInstance.get<
      ApiResponse<KpiEmployeeResponse[]>
    >(KPI_EMPLOYEE_API.ENDPOINTS.GET_ALL);

    return response.data.data;
  }

  // Validation helpers
  validateEmployeeData(data: Partial<KpiEmployeeRequest>): string[] {
    const errors: string[] = [];

    if (!data.division_id || data.division_id <= 0) {
      errors.push("Division ID is required and must be positive");
    }

    if (!data.user_id || data.user_id <= 0) {
      errors.push("User ID is required and must be positive");
    }

    return errors;
  }

  // Utility methods
  async checkIfEmployeeExists(
    divisionId: number,
    userId: number,
  ): Promise<boolean> {
    try {
      const employees = await this.getByDivision(divisionId);
      return employees.some((emp) => emp.user_id === userId);
    } catch (error) {
      console.error("Failed to check employee existence:", error);
      return false;
    }
  }

  // Helper to search employees with debouncing (for use in components)
  debounceSearch(
    searchFn: (username: string) => Promise<Employee[]>,
    delay: number = 300,
  ) {
    let timeoutId: NodeJS.Timeout;

    return (username: string): Promise<Employee[]> => {
      return new Promise((resolve, reject) => {
        clearTimeout(timeoutId);

        timeoutId = setTimeout(async () => {
          try {
            const results = await searchFn(username);
            resolve(results);
          } catch (error) {
            reject(error);
          }
        }, delay);
      });
    };
  }

  // Create debounced search method
  getDebouncedSearch() {
    return this.debounceSearch(this.searchByUsername.bind(this));
  }
}

export default KpiEmployeeService;
export type { Employee, KpiEmployeeRequest, KpiEmployeeResponse };
