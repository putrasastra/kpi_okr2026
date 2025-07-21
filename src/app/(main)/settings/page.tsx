"use client";

import AdminPanel from "@/components/AdminPanel";
import { useConfig } from "@/hooks/useConfig";
export default function Home() {
  const { config, saveConfig, loadConfig, isLoaded } = useConfig();
  return (
    <AdminPanel
      initialConfig={config}
      saveConfig={saveConfig}
      loadConfig={loadConfig}
    />
  );
}
