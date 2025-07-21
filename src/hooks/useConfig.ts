import { CONFIG_STORAGE_KEY, DEFAULT_CONFIG } from "@/types/constants";
import type { Config } from "@/types/types";
import { useCallback, useEffect, useState } from "react";

export const useConfig = () => {
  const [config, setConfig] = useState<Config>(DEFAULT_CONFIG);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  const loadConfig = useCallback(() => {
    try {
      const savedConfig = localStorage.getItem(CONFIG_STORAGE_KEY);
      if (savedConfig) {
        const parsedConfig = JSON.parse(savedConfig);
        // Ensure all keys from default config are present
        const fullConfig = { ...DEFAULT_CONFIG, ...parsedConfig };
        setConfig(fullConfig);
      } else {
        setConfig(DEFAULT_CONFIG);
      }
    } catch (error) {
      console.error("Failed to load or parse config from localStorage", error);
      setConfig(DEFAULT_CONFIG);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  const saveConfig = useCallback((newConfig: Config) => {
    try {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(newConfig));
      setConfig(newConfig);
    } catch (error) {
      console.error("Failed to save config to localStorage", error);
    }
  }, []);

  return { config, saveConfig, loadConfig, isLoaded };
};
