import axiosInstance from "@/components/providers/axios-instance";

// Types for KPI Bonus Schema API
interface KpiBonusSchema {
  id: number;
  created_at: string;
  updated_at: string;
  deleted_at: string;
  uuid: string;
  name: string;
  threshold: number;
  multiplier: number;
  scheme_type: string;
  division_id?: number;
}

interface KpiBonusSchemaRequest {
  name: string;
  threshold: number;
  multiplier: number;
  scheme_type: string;
  division_id: number;
}

interface KpiBonusSchemaUpdateRequest {
  name: string;
  threshold: number;
  multiplier: number;
  scheme_type: string;
  division_id: number;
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
const KPI_BONUS_SCHEMA_API = {
  ENDPOINTS: {
    GET_BY_DIVISION_ID: "/secure/v1/kpi_bonus_schema/get_by_division_id",
    CREATE: "/secure/v1/kpi_bonus_schema/create",
    UPDATE: "/secure/v1/kpi_bonus_schema/update",
    DELETE: "/secure/v1/kpi_bonus_schema/delete",
    GET_ALL: "/secure/v1/kpi_bonus_schema/get_all", // Assumed endpoint
  },
};

class KpiBonusSchemaService {
  // Get bonus schemas by division ID
  async getByDivisionId(divisionId: number): Promise<KpiBonusSchema[]> {
    console.log(`📖 Getting KPI bonus schemas for division ${divisionId}`);

    if (!divisionId || divisionId <= 0) {
      throw new Error("Division ID is required and must be positive");
    }

    const response = await axiosInstance.get<ApiResponse<KpiBonusSchema[]>>(
      `${KPI_BONUS_SCHEMA_API.ENDPOINTS.GET_BY_DIVISION_ID}?division_id=${divisionId}`,
    );

    return response.data.data;
  }

  // Create KPI Bonus Schema
  async create(schemaData: KpiBonusSchemaRequest): Promise<string> {
    console.log("📝 Creating KPI Bonus Schema:", schemaData);

    // Validate data before sending
    const validationErrors = this.validateSchemaData(schemaData);
    if (validationErrors.length > 0) {
      throw new Error(`Validation failed: ${validationErrors.join(", ")}`);
    }

    const response = await axiosInstance.post<ApiResponse<string>>(
      KPI_BONUS_SCHEMA_API.ENDPOINTS.CREATE,
      schemaData,
    );

    return response.data.data; // Returns "ok"
  }

  // Update KPI Bonus Schema
  async update(
    id: number,
    schemaData: KpiBonusSchemaUpdateRequest,
  ): Promise<string> {
    console.log(`✏️ Updating KPI Bonus Schema ${id}:`, schemaData);

    if (!id || id <= 0) {
      throw new Error("Schema ID is required and must be positive");
    }

    // Validate data before sending
    const validationErrors = this.validateSchemaData(schemaData);
    if (validationErrors.length > 0) {
      throw new Error(`Validation failed: ${validationErrors.join(", ")}`);
    }

    const response = await axiosInstance.put<ApiResponse<string>>(
      `${KPI_BONUS_SCHEMA_API.ENDPOINTS.UPDATE}/${id}`,
      schemaData,
    );

    return response.data.data; // Returns "ok"
  }

  // Delete KPI Bonus Schema
  async delete(id: number): Promise<boolean> {
    console.log(`🗑️ Deleting KPI Bonus Schema ${id}`);

    if (!id || id <= 0) {
      throw new Error("Schema ID is required and must be positive");
    }

    const response = await axiosInstance.delete<ApiResponse<string>>(
      `${KPI_BONUS_SCHEMA_API.ENDPOINTS.DELETE}/${id}`,
    );

    return response.data.data === "ok";
  }

  // Get all KPI bonus schemas (assumed endpoint)
  async getAll(): Promise<KpiBonusSchema[]> {
    console.log("📖 Getting all KPI bonus schemas");

    const response = await axiosInstance.get<ApiResponse<KpiBonusSchema[]>>(
      KPI_BONUS_SCHEMA_API.ENDPOINTS.GET_ALL,
    );

    return response.data.data;
  }

  // Validation helpers
  validateSchemaData(data: Partial<KpiBonusSchemaRequest>): string[] {
    const errors: string[] = [];

    if (!data.name || data.name.trim().length === 0) {
      errors.push("Name is required and cannot be empty");
    }

    if (
      data.threshold === undefined ||
      data.threshold === null ||
      data.threshold < 0
    ) {
      errors.push("Threshold is required and must be non-negative");
    }

    if (
      data.multiplier === undefined ||
      data.multiplier === null ||
      data.multiplier <= 0
    ) {
      errors.push("Multiplier is required and must be positive");
    }

    if (!data.scheme_type || data.scheme_type.trim().length === 0) {
      errors.push("Scheme type is required and cannot be empty");
    }

    // Validate scheme_type against known values
    const validSchemeTypes = [
      "ADVERTISER",
      "PUBLISHER",
      "AGENCY",
      "POINTS_BASED",
    ]; // Add more as needed
    if (
      data.scheme_type &&
      !validSchemeTypes.includes(data.scheme_type.toUpperCase())
    ) {
      errors.push(`Scheme type must be one of: ${validSchemeTypes.join(", ")}`);
    }

    if (!data.division_id || data.division_id <= 0) {
      errors.push("Division ID is required and must be positive");
    }

    return errors;
  }

  // Utility methods
  async checkIfSchemaExists(
    divisionId: number,
    name: string,
  ): Promise<boolean> {
    try {
      const schemas = await this.getByDivisionId(divisionId);
      return schemas.some(
        (schema) => schema.name.toLowerCase() === name.toLowerCase(),
      );
    } catch (error) {
      console.error("Failed to check schema existence:", error);
      return false;
    }
  }

  // Get schema by ID (helper method)
  async getById(
    divisionId: number,
    schemaId: number,
  ): Promise<KpiBonusSchema | null> {
    try {
      const schemas = await this.getByDivisionId(divisionId);
      return schemas.find((schema) => schema.id === schemaId) || null;
    } catch (error) {
      console.error("Failed to get schema by ID:", error);
      return null;
    }
  }

  // Get schemas by scheme type
  async getBySchemeType(
    divisionId: number,
    schemeType: string,
  ): Promise<KpiBonusSchema[]> {
    try {
      const schemas = await this.getByDivisionId(divisionId);
      return schemas.filter(
        (schema) =>
          schema.scheme_type.toLowerCase() === schemeType.toLowerCase(),
      );
    } catch (error) {
      console.error("Failed to get schemas by scheme type:", error);
      return [];
    }
  }

  // Sort schemas by threshold (ascending)
  sortByThreshold(schemas: KpiBonusSchema[]): KpiBonusSchema[] {
    return [...schemas].sort((a, b) => a.threshold - b.threshold);
  }

  // Sort schemas by multiplier (descending)
  sortByMultiplier(schemas: KpiBonusSchema[]): KpiBonusSchema[] {
    return [...schemas].sort((a, b) => b.multiplier - a.multiplier);
  }

  // Calculate bonus amount based on performance and schemas
  calculateBonus(
    performanceValue: number,
    schemas: KpiBonusSchema[],
  ): { schema: KpiBonusSchema | null; bonusAmount: number } {
    // Sort schemas by threshold in descending order to find the highest applicable tier
    const sortedSchemas = [...schemas].sort(
      (a, b) => b.threshold - a.threshold,
    );

    // Find the first schema where performance meets or exceeds the threshold
    const applicableSchema = sortedSchemas.find(
      (schema) => performanceValue >= schema.threshold,
    );

    if (!applicableSchema) {
      return { schema: null, bonusAmount: 0 };
    }

    const bonusAmount = performanceValue * applicableSchema.multiplier;
    return { schema: applicableSchema, bonusAmount };
  }

  // Format currency (helper method)
  formatCurrency(amount: number, currency: string = "IDR"): string {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: currency,
    }).format(amount);
  }
}

export default KpiBonusSchemaService;
export type {
  KpiBonusSchema,
  KpiBonusSchemaRequest,
  KpiBonusSchemaUpdateRequest,
};
