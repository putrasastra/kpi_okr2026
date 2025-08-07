import { useConfig } from "@/hooks/useConfig"; // Import the API-integrated hook
import type {
  Config,
  KpiWeights,
  PerformanceCategory,
  ScoreTier,
} from "@/types/types";
import React, { useEffect, useState } from "react";
import AdminGuide from "./AdminGuide";

interface AdminPanelProps {
  // Remove these props since we'll use the hook directly
  // initialConfig: Config;
  // saveConfig: (config: Config) => void;
  // loadConfig: () => void;
}

const Toast = ({
  message,
  show,
  type = "success",
}: {
  message: string;
  show: boolean;
  type?: "success" | "error" | "info";
}) => {
  const bgColors = {
    success: "bg-green-600",
    error: "bg-red-600",
    info: "bg-blue-600",
  };

  return (
    <div
      className={`fixed top-5 right-5 rounded-lg ${bgColors[type]} z-50 px-6 py-3 text-white shadow-xl transition-opacity duration-300 ${
        show ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      {message}
    </div>
  );
};

const LoadingSpinner = () => (
  <div className="flex items-center justify-center">
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
  </div>
);

const AdminSection = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div className="mb-8">
    <h2 className="mb-4 border-b-2 border-slate-200 p-3 text-left text-lg font-semibold text-slate-800">
      {title}
    </h2>
    <div className="space-y-4 px-3">{children}</div>
  </div>
);

const basicSettings = [
  { id: "gajiPokok", label: "Gaji Pokok", unit: "Rp" },
  { id: "persenBonus", label: "Persentase Bonus Maksimal", unit: "%" },
  { id: "targetPendapatan", label: "Target Pendapatan", unit: "Rp" },
  { id: "targetRoas", label: "Target ROAS", unit: "x" },
  { id: "targetAnggaran", label: "Anggaran Iklan (Maksimal)", unit: "Rp" },
] as const;

const AdminPanel: React.FC<AdminPanelProps> = () => {
  // Use the API-integrated hook
  const {
    config: apiConfig,
    saveConfig: apiSaveConfig,
    refreshConfig,
    isLoaded,
    isLoading,
    error: apiError,
    clearError,
  } = useConfig();

  const [localConfig, setLocalConfig] = useState<Config>(apiConfig);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "error" | "info">(
    "success",
  );
  const [isGuideVisible, setIsGuideVisible] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Update local config when API config changes
  useEffect(() => {
    setLocalConfig(apiConfig);
    setHasUnsavedChanges(false);
  }, [apiConfig]);

  // Track changes to show unsaved indicator
  useEffect(() => {
    const hasChanges =
      JSON.stringify(localConfig) !== JSON.stringify(apiConfig);
    setHasUnsavedChanges(hasChanges);
  }, [localConfig, apiConfig]);

  const handleSimpleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setLocalConfig((prev) => ({ ...prev, [id]: value }));
  };

  const handleNestedChange = <T extends "weights" | "roasConfig">(
    section: T,
    field: keyof Config[T],
    value: string,
  ) => {
    setLocalConfig((prev) => {
      // Ensure the section exists
      const currentSection = prev[section] || {};

      return {
        ...prev,
        [section]: {
          ...currentSection,
          [field]: Number(value) || 0,
        },
      };
    });
  };

  const handleTierChange = (
    listName: "revenueTiers" | "budgetTiers" | "performanceTiers",
    index: number,
    field: keyof ScoreTier | keyof PerformanceCategory,
    value: string,
  ) => {
    setLocalConfig((prev) => {
      // Ensure the array exists
      const currentList = prev[listName] || [];

      const updatedTiers = [...currentList].map((tier, i) => {
        if (i !== index) return tier;

        // Ensure tier exists
        const newTier = { ...tier };
        if (field === "name") {
          (newTier as PerformanceCategory).name = value;
        } else {
          (newTier as any)[field] = Number(value) || 0;
        }
        return newTier;
      });

      return { ...prev, [listName]: updatedTiers as any };
    });
  };

  const addTier = (
    listName: "revenueTiers" | "budgetTiers" | "performanceTiers",
  ) => {
    let newTier: ScoreTier | PerformanceCategory;
    if (listName === "performanceTiers") {
      newTier = { threshold: 0, name: "New Tier", multiplier: 0 };
    } else {
      newTier = { threshold: 0, score: 0 };
    }
    setLocalConfig((prev) => ({
      ...prev,
      [listName]: [...prev[listName], newTier],
    }));
  };

  const removeTier = (
    listName: "revenueTiers" | "budgetTiers" | "performanceTiers",
    index: number,
  ) => {
    const updatedTiers = [...localConfig[listName]];
    updatedTiers.splice(index, 1);
    setLocalConfig((prev) => ({ ...prev, [listName]: updatedTiers }));
  };

  const triggerToast = (
    message: string,
    type: "success" | "error" | "info" = "success",
  ) => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 4000);
  };

  const handleSave = async () => {
    try {
      console.log("Attempting to save config:", localConfig);

      // Additional validation before save
      if (!localConfig || typeof localConfig !== "object") {
        throw new Error("Invalid configuration object");
      }

      await apiSaveConfig(localConfig);
      console.log(localConfig, "saved");

      triggerToast("Pengaturan berhasil disimpan ke server!", "success");
    } catch (error) {
      console.error("Failed to save config:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";
      triggerToast(`Gagal menyimpan: ${errorMessage}`, "error");
    }
  };

  const handleLoad = async () => {
    try {
      await refreshConfig();
      triggerToast("Pengaturan berhasil dimuat dari server.", "info");
    } catch (error) {
      console.error("Failed to load config:", error);
      triggerToast("Gagal memuat dari server. Coba lagi.", "error");
    }
  };

  const handleDiscardChanges = () => {
    setLocalConfig(apiConfig);
    triggerToast("Perubahan dibatalkan.", "info");
  };

  const inputClass =
    "input-cell bg-yellow-50 font-medium w-full p-2 rounded border border-slate-300 focus:ring-2 focus:ring-blue-400 focus:outline-none disabled:bg-gray-100 disabled:cursor-not-allowed";

  // Show loading state
  if (!isLoaded) {
    return (
      <div className="mx-auto max-w-4xl">
        <div className="rounded-xl bg-white p-6 shadow-lg">
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner />
            <span className="ml-3 text-slate-600">Memuat konfigurasi...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="rounded-xl bg-white p-6 shadow-lg">
        <Toast message={toastMessage} show={showToast} type={toastType} />

        {/* Error Banner */}
        {apiError && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="text-red-800">
                  <strong>Error:</strong> {apiError}
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleLoad}
                  className="text-sm text-red-600 underline hover:text-red-800"
                >
                  Coba Lagi
                </button>
                <button
                  onClick={clearError}
                  className="text-red-400 hover:text-red-600"
                >
                  ×
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mb-6 flex items-center justify-between border-b pb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Admin Panel: Pengaturan Bonus
            </h1>
            <p className="mt-1 text-slate-600">
              Atur semua parameter, lalu klik "Simpan Pengaturan".
            </p>
            {hasUnsavedChanges && (
              <p className="mt-1 text-sm font-medium text-orange-600">
                ⚠️ Ada perubahan yang belum disimpan
              </p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsGuideVisible(!isGuideVisible)}
              className="rounded-lg bg-blue-100 px-4 py-2 font-semibold text-blue-700 transition-colors hover:bg-blue-200"
              aria-controls="admin-guide"
              aria-expanded={isGuideVisible}
            >
              {isGuideVisible ? "Sembunyikan Panduan" : "Lihat Panduan"}
            </button>

            {hasUnsavedChanges && (
              <button
                onClick={handleDiscardChanges}
                className="rounded-lg bg-gray-500 px-4 py-2 font-semibold text-white transition-colors hover:bg-gray-600"
              >
                Batal
              </button>
            )}

            <button
              onClick={handleLoad}
              disabled={isLoading}
              className="rounded-lg bg-slate-600 px-4 py-2 font-semibold text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {isLoading ? <LoadingSpinner /> : "Muat Ulang"}
            </button>

            <button
              onClick={handleSave}
              disabled={isLoading || !hasUnsavedChanges}
              className="rounded-lg bg-green-600 px-4 py-2 font-semibold text-white transition-colors hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-green-400"
            >
              {isLoading ? <LoadingSpinner /> : "Simpan Pengaturan"}
            </button>
          </div>
        </div>

        {/* Connection Status */}
        <div className="mb-4 flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <div
              className={`h-2 w-2 rounded-full ${apiError ? "bg-red-500" : "bg-green-500"}`}
            ></div>
            <span className="text-slate-600">
              {apiError ? "Tidak terhubung ke server" : "Terhubung ke server"}
            </span>
          </div>
          <div className="text-slate-500">
            ID: {localConfig.id} | Terakhir diperbarui:{" "}
            {new Date(localConfig.updatedAt || "").toLocaleString("id-ID")}
          </div>
        </div>

        <AdminSection title="Pengaturan Dasar">
          <table className="w-full text-sm">
            <tbody className="divide-y divide-slate-200">
              {basicSettings.map(({ id, label, unit }) => (
                <tr key={id}>
                  <th className="w-1/3 p-3 text-left font-medium text-slate-600">
                    {label}
                  </th>
                  <td className="p-3">
                    <div className="flex items-center">
                      <span className="mr-2 text-slate-500">{unit}</span>
                      <input
                        type="text"
                        id={id}
                        value={localConfig[id]}
                        onChange={handleSimpleChange}
                        disabled={isLoading}
                        className={inputClass}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </AdminSection>

        <AdminSection title="Konfigurasi KPI & Skor">
          {/* KPI Weights */}
          <h3 className="text-md mb-2 font-semibold text-slate-700">
            Bobot KPI
          </h3>
          <div className="mb-6 grid grid-cols-3 gap-4">
            {Object.keys(localConfig.weights || {}).map((key) => (
              <div key={key}>
                <label className="mb-1 block text-sm font-medium text-slate-600 capitalize">
                  {key}
                </label>
                <div className="flex items-center">
                  <input
                    type="number"
                    value={localConfig.weights[key as keyof KpiWeights]}
                    onChange={(e) =>
                      handleNestedChange(
                        "weights",
                        key as keyof KpiWeights,
                        e.target.value,
                      )
                    }
                    disabled={isLoading}
                    className={inputClass}
                  />
                  <span className="ml-2 text-slate-500">%</span>
                </div>
              </div>
            ))}
          </div>

          {/* ROAS Scoring */}
          <h3 className="text-md mb-2 font-semibold text-slate-700">
            KPI 1: Aturan Skor ROAS
          </h3>
          <div className="mb-6 grid grid-cols-3 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-600">
                Skor Maksimal
              </label>
              <input
                type="number"
                value={localConfig.roasConfig.maxScore}
                onChange={(e) =>
                  handleNestedChange("roasConfig", "maxScore", e.target.value)
                }
                disabled={isLoading}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-600">
                Poin Booster / 10% Omset
              </label>
              <input
                type="number"
                value={localConfig.roasConfig.boosterPointsPer10Percent}
                onChange={(e) =>
                  handleNestedChange(
                    "roasConfig",
                    "boosterPointsPer10Percent",
                    e.target.value,
                  )
                }
                disabled={isLoading}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-600">
                Poin Booster Maksimal
              </label>
              <input
                type="number"
                value={localConfig.roasConfig.boosterMaxPoints}
                onChange={(e) =>
                  handleNestedChange(
                    "roasConfig",
                    "boosterMaxPoints",
                    e.target.value,
                  )
                }
                disabled={isLoading}
                className={inputClass}
              />
            </div>
          </div>

          {/* Revenue Tiers */}
          <div className="mb-6 grid grid-cols-1 gap-8 md:grid-cols-2">
            <div>
              <h3 className="text-md mb-2 font-semibold text-slate-700">
                KPI 2: Jenjang Skor Pendapatan
              </h3>
              {localConfig.revenueTiers
                .sort((a, b) => b.threshold - a.threshold)
                .map((tier, i) => (
                  <div key={i} className="mb-2 flex items-center gap-2">
                    <span className="text-sm">Jika pencapaian &gt;=</span>
                    <input
                      type="number"
                      value={tier.threshold}
                      onChange={(e) =>
                        handleTierChange(
                          "revenueTiers",
                          i,
                          "threshold",
                          e.target.value,
                        )
                      }
                      disabled={isLoading}
                      className={inputClass + " w-20"}
                    />
                    <span>% maka skor</span>
                    <input
                      type="number"
                      value={tier.score}
                      onChange={(e) =>
                        handleTierChange(
                          "revenueTiers",
                          i,
                          "score",
                          e.target.value,
                        )
                      }
                      disabled={isLoading}
                      className={inputClass + " w-20"}
                    />
                    <button
                      onClick={() => removeTier("revenueTiers", i)}
                      disabled={isLoading}
                      className="text-red-500 hover:text-red-700 disabled:text-red-300"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              <button
                onClick={() => addTier("revenueTiers")}
                disabled={isLoading}
                className="mt-2 text-sm font-semibold text-blue-600 hover:text-blue-800 disabled:text-blue-300"
              >
                + Tambah Jenjang
              </button>
            </div>

            {/* Budget Tiers */}
            <div>
              <h3 className="text-md mb-2 font-semibold text-slate-700">
                KPI 3: Jenjang Skor Anggaran
              </h3>
              {localConfig.budgetTiers
                .sort((a, b) => a.threshold - b.threshold)
                .map((tier, i) => (
                  <div key={i} className="mb-2 flex items-center gap-2">
                    <span className="text-sm">Jika penggunaan &lt;=</span>
                    <input
                      type="number"
                      value={tier.threshold}
                      onChange={(e) =>
                        handleTierChange(
                          "budgetTiers",
                          i,
                          "threshold",
                          e.target.value,
                        )
                      }
                      disabled={isLoading}
                      className={inputClass + " w-20"}
                    />
                    <span>% maka skor</span>
                    <input
                      type="number"
                      value={tier.score}
                      onChange={(e) =>
                        handleTierChange(
                          "budgetTiers",
                          i,
                          "score",
                          e.target.value,
                        )
                      }
                      disabled={isLoading}
                      className={inputClass + " w-20"}
                    />
                    <button
                      onClick={() => removeTier("budgetTiers", i)}
                      disabled={isLoading}
                      className="text-red-500 hover:text-red-700 disabled:text-red-300"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              <button
                onClick={() => addTier("budgetTiers")}
                disabled={isLoading}
                className="mt-2 text-sm font-semibold text-blue-600 hover:text-blue-800 disabled:text-blue-300"
              >
                + Tambah Jenjang
              </button>
            </div>
          </div>

          {/* Performance Tiers */}
          <div>
            <h3 className="text-md mb-2 font-semibold text-slate-700">
              Kategori Kinerja & Pengali Bonus
            </h3>
            {localConfig.performanceTiers
              .sort((a, b) => b.threshold - a.threshold)
              .map((tier, i) => (
                <div
                  key={i}
                  className="mb-2 grid grid-cols-4 items-center gap-2"
                >
                  <span className="text-sm">Jika total skor &gt;=</span>
                  <input
                    type="number"
                    value={tier.threshold}
                    onChange={(e) =>
                      handleTierChange(
                        "performanceTiers",
                        i,
                        "threshold",
                        e.target.value,
                      )
                    }
                    disabled={isLoading}
                    className={inputClass}
                  />
                  <input
                    type="text"
                    value={tier.name}
                    placeholder="Nama Kategori"
                    onChange={(e) =>
                      handleTierChange(
                        "performanceTiers",
                        i,
                        "name",
                        e.target.value,
                      )
                    }
                    disabled={isLoading}
                    className={inputClass}
                  />
                  <div className="flex items-center">
                    <input
                      type="number"
                      step="0.01"
                      value={tier.multiplier}
                      onChange={(e) =>
                        handleTierChange(
                          "performanceTiers",
                          i,
                          "multiplier",
                          e.target.value,
                        )
                      }
                      disabled={isLoading}
                      className={inputClass}
                    />
                    <span className="ml-2">x</span>
                    <button
                      onClick={() => removeTier("performanceTiers", i)}
                      disabled={isLoading}
                      className="ml-4 text-red-500 hover:text-red-700 disabled:text-red-300"
                    >
                      &times;
                    </button>
                  </div>
                </div>
              ))}
            <button
              onClick={() => addTier("performanceTiers")}
              disabled={isLoading}
              className="mt-2 text-sm font-semibold text-blue-600 hover:text-blue-800 disabled:text-blue-300"
            >
              + Tambah Kategori
            </button>
          </div>
        </AdminSection>
      </div>

      {isGuideVisible && <AdminGuide />}
    </div>
  );
};

export default AdminPanel;
