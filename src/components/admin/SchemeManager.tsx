import KpiBonusSchemaService, {
  KpiBonusSchemaRequest,
} from "@/services/bonusSchemaService";
import KpiIndicatorService, {
  KpiIndicatorRequest,
} from "@/services/indicatorService";
import { Edit, Trash2 } from "lucide-react";
import React, { useCallback, useContext, useEffect, useState } from "react";
import { AppContext } from "../../context/AppContext";
import { BonusScheme, KpiIndicator } from "../../types";
import {
  formatCurrency,
  formatToRupiah,
  getIndicatorColor,
  parseRupiah,
} from "../../utils/formatters";
import { logActivity } from "@/services/activityLog";
import { useSession } from "next-auth/react";

const SchemeManager: React.FC = () => {
  const { data: session } = useSession();
  // --- Context and Props ---
  const {
    setAppData,
    currentDivision,
    currentDivisionData,
    appData,
    isLoading,
    error,
    refreshData,
  } = useContext(AppContext);

  // Safe destructuring with fallbacks
  const {
    bonusCalculationMethod = "OMSET_BASED",
    bonusSchemes = [],
    kpiIndicators = [],
  } = currentDivisionData || {};

  const isPointsBased = bonusCalculationMethod === "POINTS_BASED";
  const isNonSales = bonusCalculationMethod === "NON_SALES";

  // Determine scheme type based on bonus calculation method
  const getSchemeType = () => {
    if (bonusCalculationMethod === "OMSET_BASED") {
      return "ADVERTISER";
    } else if (bonusCalculationMethod === "POINTS_BASED") {
      return "POINTS_BASED";
    }
    return "ADVERTISER"; // default fallback
  };

  // --- Services ---
  const kpiIndicatorService = new KpiIndicatorService();
  const kpiBonusSchemaService = new KpiBonusSchemaService();

  // --- Local State for Forms ---
  const [editingBonus, setEditingBonus] = useState<BonusScheme | null>(null);
  const [bonusForm, setBonusForm] = useState({
    name: "",
    threshold: "",
    multiplier: "",
  });
  const [showBonusModal, setShowBonusModal] = useState(false);
  const [showIndicatorModal, setShowIndicatorModal] = useState(false);
  const [editingIndicator, setEditingIndicator] = useState<KpiIndicator | null>(
    null,
  );
  const [indicatorForm, setIndicatorForm] = useState({
    name: "",
    threshold: "",
  });

  // --- Loading states for API calls ---
  const [savingBonus, setSavingBonus] = useState(false);
  const [deletingBonus, setDeletingBonus] = useState<number | null>(null);

  // --- useEffects to Populate Forms ---
  useEffect(() => {
    if (editingBonus) {
      setBonusForm({
        name: editingBonus.name,
        threshold: isPointsBased
          ? editingBonus.threshold.toString()
          : formatToRupiah(editingBonus.threshold.toString()),
        multiplier: editingBonus.multiplier.toString(),
      });
    } else {
      setBonusForm({ name: "", threshold: "", multiplier: "" });
    }
  }, [editingBonus, isPointsBased]);

  useEffect(() => {
    if (editingIndicator) {
      setIndicatorForm({
        name: editingIndicator.name,
        threshold: editingIndicator.threshold.toString(),
      });
    } else {
      setIndicatorForm({ name: "", threshold: "" });
    }
  }, [editingIndicator]);

  // --- Event Handlers for Bonus Schema ---

  const handleBonusSave = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (
        !bonusForm.name.trim() ||
        !bonusForm.threshold.trim() ||
        !bonusForm.multiplier.trim()
      ) {
        alert("Harap isi semua field.");
        return;
      }

      if (!appData || !appData[currentDivision]) {
        alert("Data tidak tersedia. Silakan refresh halaman.");
        return;
      }

      setSavingBonus(true);

      try {
        const thresholdValue = isPointsBased
          ? parseFloat(bonusForm.threshold)
          : parseFloat(parseRupiah(bonusForm.threshold));

        // Prepare API data
        const bonusSchemaData: KpiBonusSchemaRequest = {
          name: bonusForm.name,
          threshold: thresholdValue || 0,
          multiplier: parseFloat(bonusForm.multiplier) || 0,
          scheme_type: getSchemeType(),
          division_id: currentDivisionData.id,
        };

        let apiResponse;

        if (editingBonus) {
          // Update existing bonus schema
          console.log(
            "🔄 Updating bonus schema:",
            editingBonus.id,
            bonusSchemaData,
          );
          apiResponse = await kpiBonusSchemaService.update(
            editingBonus.id,
            bonusSchemaData,
          );
          console.log("✅ Bonus schema updated:", apiResponse);
        } else {
          // Create new bonus schema
          console.log("➕ Creating new bonus schema:", bonusSchemaData);
          apiResponse = await kpiBonusSchemaService.create(bonusSchemaData);
          console.log("✅ Bonus schema created:", apiResponse);
        }

        // Refresh data from API to get the latest state
        const updatedSchemas = await kpiBonusSchemaService.getByDivisionId(
          currentDivisionData.id,
        );

        // Transform API response to match frontend format
        const transformedSchemas = updatedSchemas.map((schema) => ({
          id: schema.id,
          name: schema.name,
          threshold: schema.threshold,
          multiplier: schema.multiplier,
        }));

        await refreshData();
        // Reset form
        setEditingBonus(null);
        setBonusForm({ name: "", threshold: "", multiplier: "" });

        // Show success message
        const action = editingBonus ? "diperbarui" : "ditambahkan";
        alert(`Skema bonus berhasil ${action}!`);
        const diff = editingBonus
          ? `threshold: ${editingBonus.threshold} -> ${thresholdValue}; multiplier: ${editingBonus.multiplier} -> ${parseFloat(
              bonusForm.multiplier,
            ) || 0}`
          : `threshold: ${thresholdValue}; multiplier: ${parseFloat(bonusForm.multiplier) || 0}`;
        logActivity({
          user: session?.user?.name || "Unknown",
          action: editingBonus ? "Update Bonus Scheme" : "Create Bonus Scheme",
          detail: `${bonusForm.name}; ${diff}`,
          route: "/admin",
          division: currentDivision,
        });
      } catch (error) {
        console.error("❌ Failed to save bonus schema:", error);
        const action = editingBonus ? "memperbarui" : "menambahkan";
        alert(
          `Gagal ${action} skema bonus. ${error instanceof Error ? error.message : "Silakan coba lagi."}`,
        );
      } finally {
        setSavingBonus(false);
      }
    },
    [
      bonusForm,
      editingBonus,
      isPointsBased,
      currentDivision,
      setAppData,
      appData,
      currentDivisionData,
      getSchemeType,
    ],
  );

  const handleBonusDelete = useCallback(
    async (id: number) => {
      if (!appData || !appData[currentDivision]) {
        alert("Data tidak tersedia. Silakan refresh halaman.");
        return;
      }

      if (!window.confirm("Hapus skema bonus ini?")) {
        return;
      }

      setDeletingBonus(id);

      try {
        console.log("🗑️ Deleting bonus schema:", id);

        // Call API to delete
        await kpiBonusSchemaService.delete(id);

        console.log("✅ Bonus schema deleted successfully");

        // Update local state
        await refreshData();

        alert("Skema bonus berhasil dihapus!");
        logActivity({
          user: session?.user?.name || "Unknown",
          action: "Delete Bonus Scheme",
          detail: `id=${id}`,
          route: "/admin",
          division: currentDivision,
        });
      } catch (error) {
        console.error("❌ Failed to delete bonus schema:", error);
        alert(
          `Gagal menghapus skema bonus. ${error instanceof Error ? error.message : "Silakan coba lagi."}`,
        );
      } finally {
        setDeletingBonus(null);
      }
    },
    [currentDivision, setAppData, appData],
  );

  // --- Event Handlers for KPI Indicators ---

  const handleIndicatorSave = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (!indicatorForm.name.trim() || !indicatorForm.threshold.trim()) {
        alert("Harap isi semua field.");
        return;
      }

      if (!appData || !appData[currentDivision]) {
        alert("Data tidak tersedia. Silakan refresh halaman.");
        return;
      }

      // Prepare API data
      const indicatorData: KpiIndicatorRequest = {
        name: indicatorForm.name,
        threshold: parseFloat(indicatorForm.threshold) || 0,
        color: editingIndicator
          ? editingIndicator.color
          : getNextAvailableColor(currentDivisionData?.kpiIndicators || []),
      };

      try {
        let apiResponse;

        if (editingIndicator) {
          // Update existing indicator
          console.log(
            "🔄 Updating indicator:",
            editingIndicator.id,
            indicatorData,
          );
          apiResponse = await kpiIndicatorService.update(
            editingIndicator.id,
            indicatorData,
          );
        } else {
          // Create new indicator
          console.log("➕ Creating new indicator:", indicatorData);
          apiResponse = await kpiIndicatorService.create(indicatorData);
        }

        console.log("✅ API Response:", apiResponse);

        // Update local state with API response
        await refreshData();

        // Reset form
        setEditingIndicator(null);
        setIndicatorForm({ name: "", threshold: "" });

        // Show success message
        const action = editingIndicator ? "diperbarui" : "ditambahkan";
        alert(`Indikator KPI berhasil ${action}!`);
        const diffInd = editingIndicator
          ? `threshold: ${editingIndicator.threshold} -> ${parseFloat(indicatorForm.threshold) || 0}`
          : `threshold: ${parseFloat(indicatorForm.threshold) || 0}`;
        logActivity({
          user: session?.user?.name || "Unknown",
          action: editingIndicator ? "Update Indicator" : "Create Indicator",
          detail: `${indicatorForm.name}; ${diffInd}`,
          route: "/admin",
          division: currentDivision,
        });
      } catch (error) {
        console.error("❌ Failed to save indicator:", error);
        const action = editingIndicator ? "memperbarui" : "menambahkan";
        alert(
          `Gagal ${action} indikator. ${error instanceof Error ? error.message : "Silakan coba lagi."}`,
        );
      }
    },
    [
      indicatorForm,
      editingIndicator,
      currentDivision,
      setAppData,
      appData,
      currentDivisionData,
    ],
  );

  const handleIndicatorDelete = useCallback(
    async (id: number) => {
      if (!appData || !appData[currentDivision]) {
        alert("Data tidak tersedia. Silakan refresh halaman.");
        return;
      }

      if (!window.confirm("Hapus indikator ini?")) {
        return;
      }

      try {
        console.log("🗑️ Deleting indicator:", id);

        // Call API to delete
        await kpiIndicatorService.delete(id);

        console.log("✅ Indicator deleted successfully");

        // Update local state
        await refreshData();
        alert("Indikator berhasil dihapus!");
        logActivity({
          user: session?.user?.name || "Unknown",
          action: "Delete Indicator",
          detail: `id=${id}`,
          route: "/admin",
          division: currentDivision,
        });
      } catch (error) {
        console.error("❌ Failed to delete indicator:", error);
        alert(
          `Gagal menghapus indikator. ${error instanceof Error ? error.message : "Silakan coba lagi."}`,
        );
      }
    },
    [currentDivision, setAppData, appData],
  );

  // Helper function to get next available color
  const getNextAvailableColor = (existingIndicators: any[]) => {
    const colors = [
      "bg-red-600",
      "bg-pink-500",
      "bg-yellow-500",
      "bg-blue-500",
      "bg-green-500",
    ];

    return colors[existingIndicators.length % colors.length];
  };

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <div className="mx-auto mb-4 h-6 w-6 animate-spin rounded-full border-b-2 border-blue-600"></div>
          <p className="text-gray-600">Memuat data skema...</p>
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

  // --- JSX Render ---
  return (
    <div
      className={`grid grid-cols-1 ${!isNonSales ? "lg:grid-cols-2" : ""} gap-8`}
    >
      {/* Bonus Scheme Section */}
      {!isNonSales && (
        <div>
          <div className="mb-4 flex justify-end">
            <button
              type="button"
              onClick={() => {
                setEditingBonus(null);
                setBonusForm({ name: "", threshold: "", multiplier: "" });
                setShowBonusModal(true);
              }}
              className="rounded-md bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
            >
              Tambah
            </button>
          </div>
          <h3 className="mb-4 text-xl font-semibold text-slate-800 dark:text-white">
            Skema Bonus (Multiplier)
            <span className="ml-2 text-sm text-slate-500 dark:text-slate-400">
              ({getSchemeType()})
            </span>
          </h3>
          <div className="mb-8 overflow-x-auto">
            <table className="min-w-full">
              <thead className="border-b-2 border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="px-4 pb-3 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                    Indikator
                  </th>
                  <th className="px-4 pb-3 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                    {isPointsBased ? "Batas Poin" : "Batas Omset"}
                  </th>
                  <th className="px-4 pb-3 text-right text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                    Pengali
                  </th>
                  <th className="px-4 pb-3 text-right text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {bonusSchemes.length > 0 ? (
                  bonusSchemes.map((scheme) => (
                    <tr
                      key={scheme.id}
                      className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50"
                    >
                      <td className="px-4 py-4 text-sm font-medium text-slate-900">
                        <span
                          className={`rounded-full px-2 py-1 text-xs text-white ${getIndicatorColor(scheme.name)}`}
                        >
                          {scheme.name}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-sm font-medium text-slate-800 dark:text-slate-200">
                        {isPointsBased
                          ? scheme.threshold
                          : formatCurrency(scheme.threshold)}
                      </td>
                      <td className="px-4 py-4 text-right text-sm text-slate-500 dark:text-slate-400">
                        {scheme.multiplier}
                      </td>
                      <td className="space-x-2 px-4 py-4 text-right text-sm font-medium">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingBonus(scheme);
                            setShowBonusModal(true);
                          }}
                          className="rounded-full p-1 transition hover:bg-blue-100 dark:hover:bg-blue-500/20"
                          title="Edit"
                          disabled={
                            !appData ||
                            !currentDivisionData ||
                            savingBonus ||
                            deletingBonus === scheme.id
                          }
                        >
                          <Edit className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleBonusDelete(scheme.id)}
                          className="rounded-full p-1 transition hover:bg-red-100 dark:hover:bg-red-500/20"
                          title="Hapus"
                          disabled={
                            !appData ||
                            !currentDivisionData ||
                            savingBonus ||
                            deletingBonus === scheme.id
                          }
                        >
                          {deletingBonus === scheme.id ? (
                            <div className="h-5 w-5 animate-spin rounded-full border-b-2 border-red-600"></div>
                          ) : (
                            <Trash2 className="h-5 w-5 text-red-600" />
                          )}
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-8 text-center text-slate-500 dark:text-slate-400"
                    >
                      Belum ada skema bonus.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          
          {showBonusModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
              <div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-lg dark:bg-slate-800">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                    Tambah Skema Bonus
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowBonusModal(false)}
                    className="rounded-full p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                  >
                    ✕
                  </button>
                </div>
                <form
                  onSubmit={(e) => {
                    handleBonusSave(e);
                    if (!savingBonus) setShowBonusModal(false);
                  }}
                  className="grid grid-cols-1 items-end gap-4 md:grid-cols-2"
                >
                  <div className="md:col-span-2">
                    <label
                      htmlFor="bonus-name"
                      className="block cursor-pointer text-sm font-medium text-slate-600 dark:text-slate-300"
                    >
                      Nama Indikator
                    </label>
                    <input
                      id="bonus-name"
                      type="text"
                      value={bonusForm.name}
                      onChange={(e) =>
                        setBonusForm((prev) => ({ ...prev, name: e.target.value }))
                      }
                      disabled={!appData || !currentDivisionData || savingBonus}
                      required
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-slate-800 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="bonus-threshold"
                      className="block cursor-pointer text-sm font-medium text-slate-600 dark:text-slate-300"
                    >
                      {isPointsBased ? "Batas Poin" : "Batas Omset"}
                    </label>
                    <input
                      id="bonus-threshold"
                      type={isPointsBased ? "number" : "text"}
                      value={bonusForm.threshold}
                      onChange={(e) =>
                        setBonusForm((prev) => ({
                          ...prev,
                          threshold: isPointsBased
                            ? e.target.value
                            : formatToRupiah(e.target.value),
                        }))
                      }
                      disabled={!appData || !currentDivisionData || savingBonus}
                      required
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-slate-800 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="bonus-multiplier"
                      className="block cursor-pointer text-sm font-medium text-slate-600 dark:text-slate-300"
                    >
                      Pengali
                    </label>
                    <input
                      id="bonus-multiplier"
                      type="number"
                      value={bonusForm.multiplier}
                      onChange={(e) =>
                        setBonusForm((prev) => ({
                          ...prev,
                          multiplier: e.target.value,
                        }))
                      }
                      disabled={!appData || !currentDivisionData || savingBonus}
                      required
                      step="any"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-slate-800 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                    />
                  </div>
                  <div className="flex items-end space-x-2 md:col-span-2">
                    <button
                      type="submit"
                      className="flex items-center space-x-2 rounded-md bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                      disabled={!appData || !currentDivisionData || savingBonus}
                    >
                      {savingBonus && (
                        <div className="h-4 w-4 animate-spin rounded-full border-b-2 border-white"></div>
                      )}
                      <span>{editingBonus ? "Update" : "Simpan"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowBonusModal(false)}
                      className="rounded-md bg-slate-200 px-4 py-2 font-semibold text-slate-800 hover:bg-slate-300 dark:bg-slate-600 dark:text-slate-200 dark:hover:bg-slate-500"
                    >
                      Batal
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* KPI Indicator Section */}
      <div>
        <div className="mb-4 flex justify-end">
          <button
            type="button"
            onClick={() => {
              setEditingIndicator(null);
              setIndicatorForm({ name: "", threshold: "" });
              setShowIndicatorModal(true);
            }}
            className="rounded-md bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
          >
            Tambah
          </button>
        </div>
        <h3 className="mb-4 text-xl font-semibold text-slate-800 dark:text-white">
          Indikator KPI
        </h3>
        <div className="mb-8 overflow-x-auto">
          <table className="min-w-full">
            <thead className="border-b-2 border-slate-200 dark:border-slate-700">
              <tr>
                <th className="px-4 pb-3 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                  Nama Indikator
                </th>
                <th className="px-4 pb-3 text-right text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                  Batas Poin Min.
                </th>
                <th className="px-4 pb-3 text-right text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {kpiIndicators.map((indicator, index) => (
                <tr
                  key={`indicator-${indicator.id || indicator.uuid || index}`}
                  className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50"
                >
                  <td className="px-4 py-4 text-sm font-medium text-slate-900">
                    <span
                      className={`rounded-full px-2 py-1 text-xs text-white ${indicator.color}`}
                    >
                      {indicator.name}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-right text-sm text-slate-500 dark:text-slate-400">
                    {indicator.threshold}
                  </td>
                  <td className="space-x-2 px-4 py-4 text-right text-sm font-medium">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingIndicator(indicator);
                        setShowIndicatorModal(true);
                      }}
                      className="rounded-full p-1 transition hover:bg-blue-100 dark:hover:bg-blue-500/20"
                      title="Edit"
                      disabled={!appData || !currentDivisionData}
                    >
                      <Edit className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleIndicatorDelete(indicator.id)}
                      className="rounded-full p-1 transition hover:bg-red-100 dark:hover:bg-red-500/20"
                      title="Hapus"
                      disabled={!appData || !currentDivisionData}
                    >
                      <Trash2 className="h-5 w-5 text-red-600" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {showIndicatorModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-lg dark:bg-slate-800">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                  Tambah Indikator
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIndicatorModal(false)}
                  className="rounded-full p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                >
                  ✕
                </button>
              </div>
              <form
                onSubmit={(e) => {
                  handleIndicatorSave(e);
                  setShowIndicatorModal(false);
                }}
                className="grid grid-cols-1 items-end gap-4 md:grid-cols-3"
              >
                <div className="md:col-span-2">
                  <label
                    htmlFor="indicator-name"
                    className="block cursor-pointer text-sm font-medium text-slate-600 dark:text-slate-300"
                  >
                    Nama indikator
                  </label>
                  <input
                    id="indicator-name"
                    type="text"
                    value={indicatorForm.name}
                    onChange={(e) =>
                      setIndicatorForm((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    disabled={!appData || !currentDivisionData}
                    required
                    step="any"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-slate-800 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700"
                  />
                </div>
                <div>
                  <label
                    htmlFor="indicator-threshold"
                    className="block cursor-pointer text-sm font-medium text-slate-600 dark:text-slate-300"
                  >
                    Batas Poin Min.
                  </label>
                  <input
                    id="indicator-threshold"
                    type="number"
                    value={indicatorForm.threshold}
                    onChange={(e) =>
                      setIndicatorForm((prev) => ({
                        ...prev,
                        threshold: e.target.value,
                      }))
                    }
                    disabled={!appData || !currentDivisionData}
                    required
                    step="any"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2 text-slate-800 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700"
                  />
                </div>
                <div className="flex items-end space-x-2 md:col-span-3">
                  <button
                    type="submit"
                    className="rounded-md bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={!appData || !currentDivisionData}
                  >
                    Simpan
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowIndicatorModal(false)}
                    className="rounded-md bg-slate-200 px-4 py-2 font-semibold text-slate-800 hover:bg-slate-300 dark:bg-slate-600 dark:text-slate-200 dark:hover:bg-slate-500"
                  >
                    Batal
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SchemeManager;
