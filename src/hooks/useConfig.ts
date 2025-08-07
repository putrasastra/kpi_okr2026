import type { Config } from "@/types/types";
import { useCallback, useEffect, useState } from "react";

interface ApiResponse {
  data: Config;
  error: string | null;
}

// Constants
const CONFIG_STORAGE_KEY = "kpi_config";
const API_BASE_URL = "https://api.ext.sastro.id/api/open-api/v1";

// Fallback default config (used only if API fails)
const FALLBACK_DEFAULT_CONFIG: Config = {
  gajiPokok: "6000000",
  persenBonus: "40",
  targetPendapatan: "300000000",
  targetRoas: "4",
  targetAnggaran: "50000000",
  weights: {
    roas: 50,
    revenue: 30,
    budget: 20,
  },
  roasConfig: {
    maxScore: 130,
    boosterPointsPer10Percent: 5,
    boosterMaxPoints: 20,
  },
  revenueTiers: [
    { threshold: 120, score: 120 },
    { threshold: 101, score: 100 },
    { threshold: 90, score: 80 },
    { threshold: 0, score: 0 },
  ],
  budgetTiers: [
    { threshold: 80, score: 120 },
    { threshold: 95, score: 100 },
    { threshold: 100, score: 80 },
    { threshold: 101, score: 0 },
  ],
  performanceTiers: [
    { threshold: 105, name: "Luar Biasa", multiplier: 1.25 },
    { threshold: 90, name: "Melebihi Target", multiplier: 1.0 },
    { threshold: 80, name: "Target Tercapai", multiplier: 0.75 },
    { threshold: 50, name: "Perlu Peningkatan", multiplier: 0.25 },
    { threshold: 0, name: "Tidak Dapat Bonus", multiplier: 0 },
  ],
};

// API service
class ConfigService {
  private static async fetchConfig(): Promise<Config> {
    const response = await fetch(`${API_BASE_URL}/kpi/get`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result: ApiResponse = await response.json();

    if (result.error) {
      throw new Error(result.error);
    }

    if (!result.data) {
      throw new Error("No data received from API");
    }

    return result.data;
  }

  private static async updateConfig(config: Config): Promise<Config> {
    const response = await fetch(`${API_BASE_URL}/kpi/update`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(config),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result: ApiResponse = await response.json();

    if (result.error) {
      throw new Error(result.error);
    }

    if (!result.data) {
      throw new Error("No data received from update API");
    }

    return result.data;
  }

  static async getConfig(): Promise<Config> {
    try {
      // Try to get config from API first
      return await this.fetchConfig();
    } catch (error) {
      console.warn(
        "Failed to load config from API, trying localStorage:",
        error,
      );

      try {
        // Fallback to localStorage
        const savedConfig = localStorage.getItem(CONFIG_STORAGE_KEY);
        if (savedConfig) {
          const parsedConfig = JSON.parse(savedConfig);
          return { ...FALLBACK_DEFAULT_CONFIG, ...parsedConfig };
        }
      } catch (storageError) {
        console.error("Failed to load config from localStorage:", storageError);
      }

      // Final fallback to hardcoded default
      return FALLBACK_DEFAULT_CONFIG;
    }
  }

  static async saveConfig(config: Config) {
    try {
      // Save to API first
      const updatedConfig = await this.updateConfig(config);

      // Cache in localStorage as backup
      // localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(updatedConfig));

      // return updatedConfig;
    } catch (error) {
      console.error(
        "Failed to save config to API, saving to localStorage only:",
        error,
      );

      // Fallback to localStorage only
      // localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
      // return config;
    }
  }
}

// Enhanced useConfig hook
export const useConfig = () => {
  const [config, setConfig] = useState<Config>(FALLBACK_DEFAULT_CONFIG);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadConfig = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const loadedConfig = await ConfigService.getConfig();
      setConfig(loadedConfig);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";
      setError(errorMessage);
      console.error("Failed to load config:", error);

      // Use fallback config
      setConfig(FALLBACK_DEFAULT_CONFIG);
    } finally {
      setIsLoaded(true);
      setIsLoading(false);
    }
  }, []);

  const saveConfig = useCallback(async (newConfig: Config) => {
    setIsLoading(true);
    setError(null);

    try {
      await ConfigService.saveConfig(newConfig);
      await loadConfig();
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to save config";
      setError(errorMessage);
      console.error("Failed to save config:", error);

      // Still update local state even if save failed
      // setConfig(newConfig);
      throw error; // Re-throw so caller can handle
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshConfig = useCallback(async () => {
    await loadConfig();
  }, [loadConfig]);

  const resetToDefault = useCallback(async () => {
    try {
      await saveConfig(FALLBACK_DEFAULT_CONFIG);
    } catch (error) {
      console.error("Failed to reset config:", error);
    }
  }, [saveConfig]);

  // Load config on mount
  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  return {
    config,
    saveConfig,
    loadConfig,
    refreshConfig,
    resetToDefault,
    isLoaded,
    isLoading,
    error,
    clearError: () => setError(null),
  };
};

// Optional: Hook for config validation
export const useConfigValidator = (config: Config) => {
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const validateConfig = useCallback((configToValidate: Config): boolean => {
    const errors: string[] = [];

    // Add your validation rules here
    if (
      !configToValidate.gajiPokok ||
      parseInt(configToValidate.gajiPokok) <= 0
    ) {
      errors.push("Gaji Pokok must be a positive number");
    }

    if (
      !configToValidate.persenBonus ||
      parseInt(configToValidate.persenBonus) < 0
    ) {
      errors.push("Persen Bonus must be a non-negative number");
    }

    if (
      !configToValidate.targetPendapatan ||
      parseInt(configToValidate.targetPendapatan) <= 0
    ) {
      errors.push("Target Pendapatan must be a positive number");
    }

    if (
      !configToValidate.targetRoas ||
      parseFloat(configToValidate.targetRoas) <= 0
    ) {
      errors.push("Target ROAS must be a positive number");
    }

    // Validate weights sum to 100
    const totalWeight = Object.values(configToValidate.weights).reduce(
      (sum, weight) => sum + weight,
      0,
    );
    if (totalWeight !== 100) {
      errors.push("Weights must sum to 100%");
    }

    setValidationErrors(errors);
    return errors.length === 0;
  }, []);

  useEffect(() => {
    validateConfig(config);
  }, [config, validateConfig]);

  return {
    isValid: validationErrors.length === 0,
    validationErrors,
    validateConfig,
  };
};
