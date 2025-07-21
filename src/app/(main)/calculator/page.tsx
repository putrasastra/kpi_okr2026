"use client";

import Calculator from "@/components/Calculator";
import { useConfig } from "@/hooks/useConfig";
export default function Home() {
  const { config, saveConfig, loadConfig, isLoaded } = useConfig();
  return <Calculator config={config} />;
}
