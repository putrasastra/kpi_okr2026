import type {
  Config,
  KpiWeights,
  PerformanceCategory,
  ScoreTier,
} from "@/types/types";
import React, { useEffect, useState } from "react";
import AdminGuide from "./AdminGuide";

interface AdminPanelProps {
  initialConfig: Config;
  saveConfig: (config: Config) => void;
  loadConfig: () => void;
}

const Toast = ({ message, show }: { message: string; show: boolean }) => (
  <div
    className={`fixed top-5 right-5 rounded-lg bg-green-600 px-6 py-3 text-white shadow-xl transition-opacity duration-300 ${show ? "opacity-100" : "pointer-events-none opacity-0"}`}
  >
    {message}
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

const AdminPanel: React.FC<AdminPanelProps> = ({
  initialConfig,
  saveConfig,
  loadConfig,
}) => {
  const [config, setConfig] = useState<Config>(initialConfig);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [isGuideVisible, setIsGuideVisible] = useState(false);

  useEffect(() => {
    setConfig(initialConfig);
  }, [initialConfig]);

  const handleSimpleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setConfig((prev) => ({ ...prev, [id]: value }));
  };

  const handleNestedChange = <T extends "weights" | "roasConfig">(
    section: T,
    field: keyof Config[T],
    value: string,
  ) => {
    setConfig((prev) => ({
      ...prev,
      [section]: {
        ...(prev[section] as object),
        [field]: Number(value) || 0,
      },
    }));
  };

  const handleTierChange = (
    listName: "revenueTiers" | "budgetTiers" | "performanceTiers",
    index: number,
    field: keyof ScoreTier | keyof PerformanceCategory,
    value: string,
  ) => {
    const updatedTiers = [...config[listName]].map((tier, i) => {
      if (i !== index) return tier;

      const newTier = { ...tier };
      if (field === "name") {
        (newTier as PerformanceCategory).name = value;
      } else {
        // This works for 'threshold', 'score', and 'multiplier'
        (newTier as any)[field] = Number(value) || 0;
      }
      return newTier;
    });

    setConfig((prev) => ({ ...prev, [listName]: updatedTiers as any }));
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
    setConfig((prev) => ({
      ...prev,
      [listName]: [...prev[listName], newTier],
    }));
  };

  const removeTier = (
    listName: "revenueTiers" | "budgetTiers" | "performanceTiers",
    index: number,
  ) => {
    const updatedTiers = [...config[listName]];
    updatedTiers.splice(index, 1);
    setConfig((prev) => ({ ...prev, [listName]: updatedTiers }));
  };

  const triggerToast = (message: string) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleSave = () => {
    saveConfig(config);
    triggerToast("Pengaturan berhasil disimpan!");
  };

  const handleLoad = () => {
    loadConfig();
    triggerToast("Pengaturan terakhir berhasil dimuat.");
  };

  const inputClass =
    "input-cell bg-yellow-50 font-medium w-full p-2 rounded border border-slate-300 focus:ring-2 focus:ring-blue-400 focus:outline-none";

  return (
    <div className="mx-auto max-w-4xl">
      <div className="rounded-xl bg-white p-6 shadow-lg">
        <Toast message={toastMessage} show={showToast} />
        <div className="mb-6 flex items-center justify-between border-b pb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Admin Panel: Pengaturan Bonus
            </h1>
            <p className="mt-1 text-slate-600">
              Atur semua parameter, lalu klik "Simpan Pengaturan".
            </p>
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
            <button
              onClick={handleLoad}
              className="rounded-lg bg-slate-600 px-4 py-2 font-semibold text-white transition-colors hover:bg-slate-700"
            >
              Muat
            </button>
            <button
              onClick={handleSave}
              className="rounded-lg bg-green-600 px-4 py-2 font-semibold text-white transition-colors hover:bg-green-700"
            >
              Simpan Pengaturan
            </button>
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
                        value={config[id]}
                        onChange={handleSimpleChange}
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
            {Object.keys(config.weights).map((key) => (
              <div key={key}>
                <label className="mb-1 block text-sm font-medium text-slate-600 capitalize">
                  {key}
                </label>
                <div className="flex items-center">
                  <input
                    type="number"
                    value={config.weights[key as keyof KpiWeights]}
                    onChange={(e) =>
                      handleNestedChange(
                        "weights",
                        key as keyof KpiWeights,
                        e.target.value,
                      )
                    }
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
                value={config.roasConfig.maxScore}
                onChange={(e) =>
                  handleNestedChange("roasConfig", "maxScore", e.target.value)
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-600">
                Poin Booster / 10% Omset
              </label>
              <input
                type="number"
                value={config.roasConfig.boosterPointsPer10Percent}
                onChange={(e) =>
                  handleNestedChange(
                    "roasConfig",
                    "boosterPointsPer10Percent",
                    e.target.value,
                  )
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-600">
                Poin Booster Maksimal
              </label>
              <input
                type="number"
                value={config.roasConfig.boosterMaxPoints}
                onChange={(e) =>
                  handleNestedChange(
                    "roasConfig",
                    "boosterMaxPoints",
                    e.target.value,
                  )
                }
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
              {config.revenueTiers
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
                      className={inputClass + " w-20"}
                    />
                    <button
                      onClick={() => removeTier("revenueTiers", i)}
                      className="text-red-500 hover:text-red-700"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              <button
                onClick={() => addTier("revenueTiers")}
                className="mt-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
              >
                + Tambah Jenjang
              </button>
            </div>
            {/* Budget Tiers */}
            <div>
              <h3 className="text-md mb-2 font-semibold text-slate-700">
                KPI 3: Jenjang Skor Anggaran
              </h3>
              {config.budgetTiers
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
                      className={inputClass + " w-20"}
                    />
                    <button
                      onClick={() => removeTier("budgetTiers", i)}
                      className="text-red-500 hover:text-red-700"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              <button
                onClick={() => addTier("budgetTiers")}
                className="mt-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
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
            {config.performanceTiers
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
                      className={inputClass}
                    />
                    <span className="ml-2">x</span>
                    <button
                      onClick={() => removeTier("performanceTiers", i)}
                      className="ml-4 text-red-500 hover:text-red-700"
                    >
                      &times;
                    </button>
                  </div>
                </div>
              ))}
            <button
              onClick={() => addTier("performanceTiers")}
              className="mt-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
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
