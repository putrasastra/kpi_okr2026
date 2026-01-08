import KpiConfigService from "@/services/configService";
import { logActivity } from "@/services/activityLog";
import { useSession } from "next-auth/react";
import KpiDivisionService from "@/services/divisionService";
import { Edit, Trash2, SquarePen } from "lucide-react";
import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AppContext } from "../../context/AppContext";
import { KpiConfig } from "../../types";
import {
  formatCurrency,
  formatToRupiah,
  parseRupiah,
} from "../../utils/formatters";

type KpiFormState = Omit<
  Partial<KpiConfig>,
  "bobot" | "target" | "minTarget"
> & {
  bobot?: string | number;
  target?: string | number;
  minTarget?: string | number | null;
  unit?: string | null;
};

const initialFormState: KpiFormState = {
  name: "",
  platform: "",
  bobot: "",
  target: "",
  minTarget: "",
  type: "higher_is_better",
  isCurrency: true,
  isPercentage: false,
  specialCalc: null,
  pointCapping: "uncapped",
  unit: null,
};

const KpiManager: React.FC = () => {
  const { data: session } = useSession();
  const {
    setAppData,
    currentDivision,
    currentDivisionData,
    appData,
    divisions,
    isLoading: contextLoading,
    error: contextError,
    refreshData,
  } = useContext(AppContext);

  // Initialize KPI service
  const kpiService = useMemo(() => new KpiConfigService(), []);

  // Local state for API operations
  const [isApiLoading, setIsApiLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [kpiConfigs, setKpiConfigs] = useState<KpiConfig[]>([]);
  const hasLoadedRef = useRef(false);
  const currentDivisionRef = useRef(currentDivision);

  // Safe destructuring with fallbacks
  const { bonusCalculationMethod = "OMSET_BASED" } = currentDivisionData || {};

  const [isEditing, setIsEditing] = useState<KpiConfig | null>(null);
  const [isKpiModalOpen, setIsKpiModalOpen] = useState(false);
  const [formState, setFormState] = useState<KpiFormState>(initialFormState);
  const [searchTerm, setSearchTerm] = useState("");
  const [platformOptions, setPlatformOptions] = useState<string[]>([
    "Administrasi",
    "Dukungan",
    "Marketplace",
    "Advertiser",
    "CRM",
    "Kreatif",
    "Produksi",
  ]);
  const [showAddPlatformModal, setShowAddPlatformModal] = useState(false);
  const [showEditPlatformModal, setShowEditPlatformModal] = useState(false);
  const [tempPlatformName, setTempPlatformName] = useState("");

  // Get division ID
  const divisionId = useMemo(() => {
    return currentDivisionData?.id;
  }, [currentDivisionData]);

  // Load KPI configs from API
  const loadKpiConfigs = useCallback(async () => {
    if (!divisionId) return;

    setIsApiLoading(true);
    setApiError(null);

    try {
      const apiConfigs = await kpiService.getByDivision(divisionId);
      const transformedConfigs = apiConfigs.map((config) =>
        kpiService.transformToFrontend(config),
      );
      const descKey = `kpiDescriptions:${divisionId}`;
      let descMap: Record<number, string> = {};
      try {
        const raw = localStorage.getItem(descKey);
        descMap = raw ? JSON.parse(raw) : {};
      } catch {
        descMap = {};
      }
      const mergedConfigs = transformedConfigs.map((c) => ({
        ...c,
        description: c.description ?? descMap[c.id],
      }));
      setKpiConfigs(mergedConfigs);

      // Update the context if needed with proper typing
      if (setAppData && currentDivision) {
        setAppData((prev) => {
          if (!prev) {
            return {
              [currentDivision]: {
                id: currentDivisionData.id,
                name: currentDivisionData.name,
                kpiConfigs: transformedConfigs,
                employees: [],
                history: [],
                bonusSchemes: [],
                kpiIndicators: [],
                bonusCalculationMethod: "OMSET_BASED",
              },
            };
          }

          const existingDivisionData = prev[currentDivision];
          return {
            ...prev,
            [currentDivision]: {
              ...existingDivisionData,
              kpiConfigs: mergedConfigs,
            },
          };
        });
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to load KPI configs";
      setApiError(errorMessage);
      console.error("Failed to load KPI configs:", error);
    } finally {
      setIsApiLoading(false);
    }
  }, [divisionId, kpiService, currentDivision, currentDivisionData]);

  // Load data on component mount and when division changes
  useEffect(() => {
    // Reset loaded flag when division changes
    if (currentDivisionRef.current !== currentDivision) {
      hasLoadedRef.current = false;
      currentDivisionRef.current = currentDivision;
    }

    // Only load if we haven't loaded for this division or if explicitly requested
    if (divisionId && !hasLoadedRef.current) {
      hasLoadedRef.current = true;
      loadKpiConfigs();
    }
    // Load platform options from localStorage and union with existing KPIs
    if (divisionId) {
      try {
        const key = `platformOptions:${divisionId}`;
        const raw = localStorage.getItem(key);
        const saved: string[] = raw ? JSON.parse(raw) : [];
        const fromConfigs = Array.from(
          new Set((currentDivisionData?.kpiConfigs || []).map((k) => k.platform)),
        );
        const union = Array.from(new Set([...platformOptions, ...saved, ...fromConfigs])).filter(
          (p) => p && p.trim().length > 0,
        );
        setPlatformOptions(union);
      } catch {}
    }
  }, [divisionId, currentDivision, loadKpiConfigs]);

  const filteredKpis = useMemo(() => {
    return kpiConfigs.filter(
      (kpi) =>
        kpi.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        kpi.platform.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [kpiConfigs, searchTerm]);

  useEffect(() => {
    if (isEditing) {
      setFormState({
        ...isEditing,
        target: isEditing.isCurrency
          ? formatToRupiah(String(isEditing.target))
          : String(isEditing.target),
        bobot: String(isEditing.bobot),
        minTarget:
          isEditing.minTarget != null ? String(isEditing.minTarget) : "",
      });
      setIsKpiModalOpen(true);
    } else {
      setFormState(initialFormState);
    }
  }, [isEditing]);

  const handleMethodChange = useCallback(
    async (newMethod: "OMSET_BASED" | "POINTS_BASED" | "NON_SALES") => {
      if (newMethod === bonusCalculationMethod) return;

      if (!appData || !appData[currentDivision]) {
        alert("Data tidak tersedia. Silakan refresh halaman.");
        return;
      }

      const confirmationMessage =
        newMethod === "NON_SALES"
          ? `Mengubah ke "Non Sales" akan tetap menyimpan skema bonus yang ada jika Anda ingin kembali, tetapi perhitungan bonus tidak akan dilakukan. Lanjutkan?`
          : `Mengubah metode ini akan MENGHAPUS semua skema bonus yang ada untuk divisi ini. Anda harus membuat ulang skema bonus yang sesuai (berbasis poin atau omset). Lanjutkan?`;

      if (window.confirm(confirmationMessage)) {
        let divisionService = new KpiDivisionService();

        await divisionService.update(divisionId, {
          name: currentDivisionData.name,
          bonus_calculation_method: newMethod,
        });

        setAppData((prev) => {
          if (!prev || !prev[currentDivision]) {
            return prev || {};
          }

          const existingDivisionData = prev[currentDivision];

          return {
            ...prev,
            [currentDivision]: {
              ...existingDivisionData,
              bonusCalculationMethod: newMethod,
              bonusSchemes:
                newMethod !== "NON_SALES" &&
                bonusCalculationMethod !== "NON_SALES"
                  ? []
                  : existingDivisionData.bonusSchemes,
            },
          };
        });

        refreshData();
      }
    },
    [bonusCalculationMethod, currentDivision, setAppData, appData],
  );

  // Optimized input change handlers using useCallback
  const handleInputChange = useCallback(
    (field: keyof KpiFormState, value: any) => {
      setFormState((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const persistPlatformOptions = (opts: string[]) => {
    if (!divisionId) return;
    try {
      const key = `platformOptions:${divisionId}`;
      localStorage.setItem(key, JSON.stringify(opts));
    } catch {}
  };

  const handleAddPlatform = () => {
    const name = tempPlatformName.trim();
    if (!name) return;
    const next = Array.from(new Set([...platformOptions, name]));
    setPlatformOptions(next);
    persistPlatformOptions(next);
    setFormState((prev) => ({ ...prev, platform: name }));
    setShowAddPlatformModal(false);
    setTempPlatformName("");
  };

  const handleEditPlatform = () => {
    const current = formState.platform || "";
    const nextName = tempPlatformName.trim();
    if (!current || !nextName) return;
    const next = platformOptions.map((p) => (p === current ? nextName : p));
    setPlatformOptions(next);
    persistPlatformOptions(next);
    setFormState((prev) => ({ ...prev, platform: nextName }));
    setShowEditPlatformModal(false);
    setTempPlatformName("");
  };

  const handleTargetTypeChange = useCallback(
    (type: "currency" | "percentage" | "number") => {
      setFormState((prev) => ({
        ...prev,
        target: "", // Reset target when type changes
        isCurrency: type === "currency",
        isPercentage: type === "percentage",
      }));
    },
    [],
  );

  const handleSave = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (!appData || !appData[currentDivision]) {
        alert("Data tidak tersedia. Silakan refresh halaman.");
        return;
      }

      setIsApiLoading(true);
      setApiError(null);

      try {
        // Prepare the KPI data
        const kpiData: Partial<KpiConfig> = {
          name: formState.name || "",
          platform: formState.platform || "",
          bobot: Number(formState.bobot) || 0,
          target:
            Number(
              formState.isCurrency
                ? parseRupiah(String(formState.target || ""))
                : formState.target,
            ) || 0,
          type: formState.type || "higher_is_better",
          isCurrency: formState.isCurrency || false,
          isPercentage: formState.isPercentage || false,
          minTarget: formState.name?.toLowerCase().includes("roas")
            ? Number(formState.minTarget) || null
            : null,
          specialCalc: formState.name?.toLowerCase().includes("roas")
            ? "ROAS"
            : null,
          pointCapping: formState.pointCapping || "uncapped",
          description: (formState as any).description || "",
        };

        // Validate the data
        const apiData = kpiService.transformToApi(kpiData, divisionId);
        const validationErrors = kpiService.validateConfigData(apiData);

        if (validationErrors.length > 0) {
          setApiError(`Validation errors: ${validationErrors.join(", ")}`);
          return;
        }

        if (isEditing) {
          // Update existing KPI
          await kpiService.update(isEditing.id, apiData);
        } else {
          // Create new KPI
          await kpiService.create(apiData);
        }

        // Reload the data from API
        await loadKpiConfigs();

        const diffParts: string[] = [];
        if (isEditing) {
          if (isEditing.bobot !== (kpiData.bobot || 0))
            diffParts.push(`Bobot: ${isEditing.bobot} -> ${kpiData.bobot}`);
          if (isEditing.target !== (kpiData.target || 0))
            diffParts.push(`Target: ${isEditing.target} -> ${kpiData.target}`);
          if ((isEditing.minTarget ?? null) !== (kpiData.minTarget ?? null))
            diffParts.push(`MinTarget: ${isEditing.minTarget ?? "-"} -> ${kpiData.minTarget ?? "-"}`);
          if (isEditing.type !== (kpiData.type || isEditing.type))
            diffParts.push(`Tipe: ${isEditing.type} -> ${kpiData.type}`);
          if (isEditing.pointCapping !== (kpiData.pointCapping || isEditing.pointCapping))
            diffParts.push(`Capping: ${isEditing.pointCapping} -> ${kpiData.pointCapping}`);
          if (isEditing.platform !== (kpiData.platform || isEditing.platform))
            diffParts.push(`Platform: ${isEditing.platform} -> ${kpiData.platform}`);
        } else {
          diffParts.push(
            `Bobot: ${kpiData.bobot}, Target: ${kpiData.target}, Platform: ${kpiData.platform}, Tipe: ${kpiData.type}, Capping: ${kpiData.pointCapping}`,
          );
        }

        logActivity({
          user: session?.user?.name || "Unknown",
          action: isEditing ? "Update KPI" : "Create KPI",
          detail: `${kpiData.name} (${kpiData.platform}) ${diffParts.join("; ")}`,
          route: "/admin",
          division: currentDivision,
        });

        // Persist description locally if backend doesn't support it
        try {
          const latest = await kpiService.getByDivision(divisionId);
          const transformed = latest.map((config) =>
            kpiService.transformToFrontend(config),
          );
          const match = transformed.find(
            (c) => c.name === (kpiData.name || "") && c.platform === (kpiData.platform || ""),
          );
          if (match) {
            const descKey = `kpiDescriptions:${divisionId}`;
            let descMap: Record<number, string> = {};
            try {
              const raw = localStorage.getItem(descKey);
              descMap = raw ? JSON.parse(raw) : {};
            } catch {
              descMap = {};
            }
            if (kpiData.description) {
              descMap[match.id] = kpiData.description;
              localStorage.setItem(descKey, JSON.stringify(descMap));
            }
          }
        } catch {}

        // Reset form
        setIsEditing(null);
        setFormState(initialFormState);
        setIsKpiModalOpen(false);
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Failed to save KPI config";
        setApiError(errorMessage);
        console.error("Failed to save KPI config:", error);
      } finally {
        setIsApiLoading(false);
      }
    },
    [
      currentDivision,
      isEditing,
      formState,
      appData,
      divisionId,
      kpiService,
      loadKpiConfigs,
    ],
  );

  const handleDelete = useCallback(
    async (id: number) => {
      if (!appData || !appData[currentDivision]) {
        alert("Data tidak tersedia. Silakan refresh halaman.");
        return;
      }

      if (window.confirm("Hapus KPI ini?")) {
        setIsApiLoading(true);
        setApiError(null);

        try {
          await kpiService.delete(id);
          await loadKpiConfigs(); // Reload data after deletion
          logActivity({
            user: session?.user?.name || "Unknown",
            action: "Delete KPI",
            detail: `id=${id}`,
            route: "/admin",
            division: currentDivision,
          });
        } catch (error) {
          const errorMessage =
            error instanceof Error
              ? error.message
              : "Failed to delete KPI config";
          setApiError(errorMessage);
          console.error("Failed to delete KPI config:", error);
        } finally {
          setIsApiLoading(false);
        }
      }
    },
    [currentDivision, appData, kpiService, loadKpiConfigs],
  );

  // Combined loading state
  const isLoading = contextLoading || isApiLoading;

  // Combined error state
  const error = contextError || apiError;

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <div className="mx-auto mb-4 h-6 w-6 animate-spin rounded-full border-b-2 border-blue-600"></div>
          <p className="text-gray-600">Memuat data KPI...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="rounded-lg bg-red-50 p-6 dark:bg-red-900/20">
        <div className="text-center">
          <div className="mb-2 text-red-600 dark:text-red-400">⚠️ Error</div>
          <p className="text-red-700 dark:text-red-300">{error}</p>
          <button
            onClick={loadKpiConfigs}
            className="mt-4 rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Show no data state
  if (!appData || !currentDivisionData) {
    return (
      <div className="rounded-lg bg-yellow-50 p-6 dark:bg-yellow-900/20">
        <div className="text-center">
          <div className="mb-2 text-yellow-600 dark:text-yellow-400">📋</div>
          <p className="text-yellow-700 dark:text-yellow-300">
            Data divisi tidak tersedia.
          </p>
        </div>
      </div>
    );
  }

  const totalBobot = kpiConfigs.reduce((sum, kpi) => sum + (kpi.bobot || 0), 0);

  const MethodRadio: React.FC<{
    value: string;
    label: string;
    description: string;
  }> = ({ value, label, description }) => (
    <div className="flex items-start">
      <input
        type="radio"
        id={`method-${value}`}
        name="bonusMethod"
        value={value}
        checked={bonusCalculationMethod === value}
        onChange={() => handleMethodChange(value as any)}
        className="mt-1 h-4 w-4 border-slate-300 text-blue-600 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-700"
        disabled={!appData || !currentDivisionData || isApiLoading}
      />
      <label htmlFor={`method-${value}`} className="ml-3 cursor-pointer">
        <span className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          {label}
        </span>
        <span className="block text-xs text-slate-500 dark:text-slate-400">
          {description}
        </span>
      </label>
    </div>
  );

  return (
    <>
      {/* API Error Display */}
      {apiError && (
        <div className="mb-4 rounded-lg bg-red-50 p-4 dark:bg-red-900/20">
          <div className="flex items-center justify-between">
            <p className="text-red-700 dark:text-red-300">{apiError}</p>
            <button
              onClick={() => setApiError(null)}
              className="text-red-500 hover:text-red-700"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div className="mb-8 rounded-lg bg-slate-100 p-6 ring-1 ring-slate-200 dark:bg-slate-800/50 dark:ring-slate-700">
        <h3 className="mb-3 text-lg font-semibold text-slate-800 dark:text-slate-200">
          Metode Kalkulasi KPI
        </h3>
        <div className="flex flex-col space-y-4 sm:flex-row sm:space-y-0 sm:space-x-6">
          <MethodRadio
            value="OMSET_BASED"
            label="Berbasis Omset"
            description="Bonus dihitung dari total omset yang tercapai."
          />
          <MethodRadio
            value="POINTS_BASED"
            label="Berbasis Poin"
            description="Bonus dihitung dari total poin KPI yang tercapai."
          />
          <MethodRadio
            value="NON_SALES"
            label="Non Sales"
            description="Hanya melacak performa, tanpa perhitungan bonus insentif."
          />
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between">
        <input
          type="text"
          placeholder="Cari KPI berdasarkan nama atau platform..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full max-w-sm rounded-lg border-none bg-slate-100 p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:bg-slate-700"
        />
        <button
          onClick={() => {
            hasLoadedRef.current = false; // Reset flag to allow reload
            loadKpiConfigs();
          }}
          className="ml-4 rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
          disabled={isApiLoading}
        >
          {isApiLoading ? "Loading..." : "Refresh"}
        </button>
        <button
          onClick={() => {
            setIsEditing(null);
            setFormState(initialFormState);
            setIsKpiModalOpen(true);
          }}
          className="ml-4 rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
          disabled={isApiLoading}
        >
          Tambah KPI
        </button>
      </div>

      <div className="mb-8 overflow-x-auto">
        <table className="min-w-full">
          <thead className="border-b-2 border-slate-200 dark:border-slate-700">
            <tr>
              <th className="px-4 pb-3 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Platform/Grup
              </th>
              <th className="w-1/3 px-4 pb-3 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Nama KPI
              </th>
              <th className="px-4 pb-3 text-right text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Bobot (%)
              </th>
              <th className="px-4 pb-3 text-right text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Target
              </th>
              <th className="px-4 pb-3 text-right text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {filteredKpis.length > 0 ? (
              filteredKpis.map((kpi) => (
                <tr
                  key={kpi.id}
                  className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50"
                >
                  <td className="px-4 py-4 text-sm font-medium text-slate-800 dark:text-slate-200">
                    {kpi.platform}
                  </td>
                  <td className="px-4 py-4 text-sm font-medium text-slate-800 dark:text-slate-200">
                    {kpi.name}
                  </td>
                  <td className="px-4 py-4 text-right text-sm text-slate-500 dark:text-slate-400">
                    {kpi.bobot}%
                  </td>
                  <td className="px-4 py-4 text-right text-sm text-slate-500 dark:text-slate-400">
                    {kpi.isCurrency
                      ? formatCurrency(kpi.target)
                      : kpi.isPercentage
                        ? `${kpi.target}%`
                        : kpi.target}
                    {kpi.specialCalc === "ROAS" && kpi.minTarget && (
                      <span className="block text-xs text-slate-400">
                        (Min: {kpi.minTarget})
                      </span>
                    )}
                  </td>
                  <td className="space-x-2 px-4 py-4 text-right text-sm font-medium">
                    <button
                      type="button"
                      onClick={() => setIsEditing(kpi)}
                      className="rounded-full p-1 transition hover:bg-blue-100 disabled:opacity-50 dark:hover:bg-blue-500/20"
                      title="Edit"
                      disabled={isApiLoading}
                    >
                      <Edit className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(kpi.id)}
                      className="rounded-full p-1 transition hover:bg-red-100 disabled:opacity-50 dark:hover:bg-red-500/20"
                      title="Hapus"
                      disabled={isApiLoading}
                    >
                      <Trash2 className="h-5 w-5 text-red-600" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-500">
                  {searchTerm ? "KPI tidak ditemukan." : "Belum ada KPI."}
                </td>
              </tr>
            )}
          </tbody>
          <tfoot className="border-t-2 border-slate-200 dark:border-slate-700">
            <tr className="bg-slate-100 font-bold text-slate-700 dark:bg-slate-700/50 dark:text-slate-200">
              <td colSpan={2} className="px-4 py-3 text-right">
                Total Bobot
              </td>
              <td
                className={`px-4 py-3 text-right text-lg ${totalBobot !== 100 ? "text-red-500" : ""}`}
              >
                {totalBobot}%
              </td>
              <td colSpan={2}></td>
            </tr>
          </tfoot>
        </table>
      </div>

      {isKpiModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="mx-4 w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
                {isEditing ? "Edit KPI" : "Tambah KPI Baru"}
              </h3>
              <button
                onClick={() => {
                  setIsKpiModalOpen(false);
                  setIsEditing(null);
                  setFormState(initialFormState);
                }}
                className="rounded-full p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              >
                ✕
              </button>
            </div>
            <form
              onSubmit={handleSave}
              className="grid grid-cols-1 items-end gap-4 md:grid-cols-2 lg:grid-cols-3"
            >
          <div className="md:col-span-2 lg:col-span-3">
            <label
              htmlFor="kpi-name"
              className="block cursor-pointer text-sm font-medium text-slate-600 dark:text-slate-300"
            >
              Nama KPI
            </label>
            <input
              id="kpi-name"
              type="text"
              value={formState.name || ""}
              onChange={(e) => handleInputChange("name", e.target.value)}
              disabled={!appData || !currentDivisionData || isApiLoading}
              required
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-slate-800 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
            />
          </div>

          <div className="md:col-span-2 lg:col-span-3">
            <label
              htmlFor="kpi-platform"
              className="block cursor-pointer text-sm font-medium text-slate-600 dark:text-slate-300"
            >
              Platform/Grup
            </label>
            <div className="flex items-center gap-2">
              <select
                id="kpi-platform"
                value={formState.platform || ""}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "__ADD_PLATFORM__") {
                    setTempPlatformName("");
                    setShowAddPlatformModal(true);
                  } else {
                    handleInputChange("platform", val);
                  }
                }}
                disabled={!appData || !currentDivisionData || isApiLoading}
                required
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-slate-800 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
              >
                <option value="">Pilih Platform/Grup</option>
                {platformOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
                <option value="__ADD_PLATFORM__">Tambah Platform/Grup…</option>
              </select>
              <button
                type="button"
                onClick={() => {
                  setTempPlatformName(String(formState.platform || ""));
                  setShowEditPlatformModal(true);
                }}
                title="Edit nama platform/grup"
                className="mt-1 inline-flex items-center rounded-md border border-slate-300 bg-white p-2 text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                disabled={!formState.platform}
              >
                <SquarePen className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="md:col-span-2 lg:col-span-3">
            <label
              htmlFor="kpi-bobot"
              className="block cursor-pointer text-sm font-medium text-slate-600 dark:text-slate-300"
            >
              Bobot (%)
            </label>
            <input
              id="kpi-bobot"
              type="number"
              value={formState.bobot || ""}
              onChange={(e) => handleInputChange("bobot", e.target.value)}
              disabled={!appData || !currentDivisionData || isApiLoading}
              required
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-slate-800 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
            />
          </div>

          <div className="md:col-span-2 lg:col-span-3">
            <label
              htmlFor="kpi-target"
              className="block cursor-pointer text-sm font-medium text-slate-600 dark:text-slate-300"
            >
              Target
            </label>
            <div className="flex items-end space-x-2">
              <input
                id="kpi-target"
                type="text"
                value={formState.target || ""}
                onChange={(e) =>
                  handleInputChange(
                    "target",
                    formState.isCurrency
                      ? formatToRupiah(e.target.value)
                      : e.target.value,
                  )
                }
                disabled={!appData || !currentDivisionData || isApiLoading}
                required
                className="mt-1 w-full flex-grow rounded-lg border border-slate-300 bg-white p-2 text-slate-800 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
              />
              <select
                value={
                  formState.isCurrency
                    ? "currency"
                    : formState.isPercentage
                      ? "percentage"
                      : "number"
                }
                onChange={(e) => handleTargetTypeChange(e.target.value as any)}
                className="h-10 w-24 flex-shrink-0 rounded-lg border border-slate-300 bg-white text-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:opacity-50 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                disabled={!appData || !currentDivisionData || isApiLoading}
              >
                <option value="currency">Rp</option>
                <option value="percentage">%</option>
                <option value="number">Angka</option>
              </select>
              <select
                value={formState.unit || ""}
                onChange={(e) => handleInputChange("unit", e.target.value)}
                className="h-10 w-24 flex-shrink-0 rounded-lg border border-slate-300 bg-white text-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:opacity-50 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                disabled={!appData || !currentDivisionData || isApiLoading}
                title="Satuan"
              >
                <option value="">Satuan</option>
                <option value="jam">Jam</option>
                <option value="hari">Hari</option>
                <option value="qty">Qty</option>
                <option value="jumlah">Jumlah</option>
              </select>
            </div>
          </div>

          {formState.name?.toLowerCase().includes("roas") && (
            <div>
              <label
                htmlFor="kpi-min-target"
                className="block cursor-pointer text-sm font-medium text-slate-600 dark:text-slate-300"
              >
                Target Min.
              </label>
              <input
                id="kpi-min-target"
                type="text"
                value={formState.minTarget || ""}
                onChange={(e) => handleInputChange("minTarget", e.target.value)}
                disabled={!appData || !currentDivisionData || isApiLoading}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-slate-800 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
              />
            </div>
          )}

          <div className="md:col-span-2 lg:col-span-3">
            <label
              htmlFor="kpi-type"
              className="block cursor-pointer text-sm font-medium text-slate-600 dark:text-slate-300"
            >
              Tipe Kalkulasi
            </label>
            <select
              id="kpi-type"
              value={formState.type}
              onChange={(e) => handleInputChange("type", e.target.value)}
              disabled={!appData || !currentDivisionData || isApiLoading}
              required
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-slate-800 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
            >
              <option value="higher_is_better">Makin Tinggi, Makin Baik</option>
              <option value="lower_is_better">Makin Rendah, Makin Baik</option>
            </select>
          </div>

          <div className="md:col-span-2 lg:col-span-3">
            <label
              htmlFor="kpi-capping"
              className="block cursor-pointer text-sm font-medium text-slate-600 dark:text-slate-300"
            >
              Batas Poin
            </label>
            <select
              id="kpi-capping"
              value={formState.pointCapping}
              onChange={(e) =>
                handleInputChange("pointCapping", e.target.value)
              }
              disabled={!appData || !currentDivisionData || isApiLoading}
              required
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-slate-800 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
            >
              <option value="uncapped">Tanpa Batas</option>
              <option value="capped">Poin Maksimal</option>
            </select>
          </div>

          <div className="md:col-span-2 lg:col-span-3">
            <label
              htmlFor="kpi-description"
              className="block cursor-pointer text-sm font-medium text-slate-600 dark:text-slate-300"
            >
              Keterangan (tooltip)
            </label>
            <textarea
              id="kpi-description"
              value={(formState as any).description || ""}
              onChange={(e) => handleInputChange("description" as any, e.target.value)}
              placeholder="Contoh: KPI dihitung per minggu, target kumulatif bulanan."
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-slate-800 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
              rows={3}
            />
          </div>

          <div className="flex items-end justify-end space-x-2 md:col-start-3">
            <button
              type="button"
              onClick={() => {
                setIsEditing(null);
                setFormState(initialFormState);
                setIsKpiModalOpen(false);
              }}
              className="rounded-md bg-slate-200 px-4 py-2 font-semibold text-slate-800 hover:bg-slate-300 disabled:opacity-50 dark:bg-slate-600 dark:text-slate-200 dark:hover:bg-slate-500"
              disabled={isApiLoading}
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-md bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!appData || !currentDivisionData || isApiLoading}
            >
              {isApiLoading
                ? isEditing
                  ? "Updating..."
                  : "Saving..."
                : isEditing
                  ? "Update"
                  : "Simpan"}
            </button>
          </div>
            </form>
          </div>
        </div>
      )}
      {showAddPlatformModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="mx-4 w-full max-w-md rounded-xl bg-white p-6 shadow-xl ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
                Tambah Platform/Grup
              </h3>
              <button
                onClick={() => {
                  setShowAddPlatformModal(false);
                  setTempPlatformName("");
                }}
                className="rounded-full p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              >
                ✕
              </button>
            </div>
            <div>
              <label
                htmlFor="new-platform-name"
                className="block cursor-pointer text-sm font-medium text-slate-600 dark:text-slate-300"
              >
                Nama Platform/Grup
              </label>
              <input
                id="new-platform-name"
                type="text"
                value={tempPlatformName}
                onChange={(e) => setTempPlatformName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-slate-800 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
              />
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowAddPlatformModal(false);
                  setTempPlatformName("");
                }}
                className="rounded-md bg-slate-200 px-4 py-2 font-semibold text-slate-800 hover:bg-slate-300 dark:bg-slate-600 dark:text-slate-200 dark:hover:bg-slate-500"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleAddPlatform}
                className="rounded-md bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
                disabled={!tempPlatformName.trim()}
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}
      {showEditPlatformModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="mx-4 w-full max-w-md rounded-xl bg-white p-6 shadow-xl ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
                Edit Platform/Grup
              </h3>
              <button
                onClick={() => {
                  setShowEditPlatformModal(false);
                  setTempPlatformName("");
                }}
                className="rounded-full p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              >
                ✕
              </button>
            </div>
            <div>
              <label
                htmlFor="edit-platform-name"
                className="block cursor-pointer text-sm font-medium text-slate-600 dark:text-slate-300"
              >
                Nama Platform/Grup
              </label>
              <input
                id="edit-platform-name"
                type="text"
                value={tempPlatformName}
                onChange={(e) => setTempPlatformName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-slate-800 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
              />
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowEditPlatformModal(false);
                  setTempPlatformName("");
                }}
                className="rounded-md bg-slate-200 px-4 py-2 font-semibold text-slate-800 hover:bg-slate-300 dark:bg-slate-600 dark:text-slate-200 dark:hover:bg-slate-500"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleEditPlatform}
                className="rounded-md bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
                disabled={!tempPlatformName.trim()}
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default KpiManager;
