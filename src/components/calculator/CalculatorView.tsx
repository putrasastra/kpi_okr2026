import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AppContext } from "../../context/AppContext";

import { uploadFile, UploadOptions } from "@/services/file-services";
import KpiHistoryService, {
  KpiHistoryDetail,
  KpiHistoryRequest,
} from "@/services/historyService";
import { useSession } from "next-auth/react";
import { CalculationResult, HistoryEntry, RealisasiInput } from "../../types";
import { calculateBonus } from "../../utils/calculations";
import {
  exportToExcel,
  exportToPDF,
  generatePdfDataUri,
} from "../../utils/export";
import KpiTable from "./KpiTable";
import ResultsSection from "./ResultsSection";
import { logActivity } from "@/services/activityLog";

const CalculatorView: React.FC = () => {
  const { data: session } = useSession();
  const role = session?.user?.role;
  const { setAppData, currentDivision, currentDivisionData, isLoading, error } =
    useContext(AppContext);

  // Initialize History service
  const historyService = useMemo(() => new KpiHistoryService(), []);

  // Local state for API operations
  const [isApiLoading, setIsApiLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [kpiDate, setKpiDate] = useState<string>(
    new Date().toISOString().split("T")[0],
  );

  // Safe destructuring with fallbacks
  const {
    kpiConfigs = [],
    bonusSchemes = [],
    kpiIndicators = [],
    employees = [],
    bonusCalculationMethod = "OMSET_BASED",
  } = currentDivisionData || {};

  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("");
  const [realisasiInputs, setRealisasiInputs] = useState<RealisasiInput>({});
  const [results, setResults] = useState<CalculationResult | null>(null);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [tempKpiMonth, setTempKpiMonth] = useState<string>(
    (new Date().toISOString().split("T")[0]).substring(0, 7),
  );

  // Ref to track if we've initialized the employee
  const hasInitializedEmployee = useRef(false);

  // Get division and user IDs
  const divisionId = currentDivisionData?.id;
  const selectedEmployee = employees.find(
    (e) => e.id.toString() === selectedEmployeeId,
  );

  // Initialize selectedEmployeeId when employees data loads
  useEffect(() => {
    if (
      employees.length > 0 &&
      !selectedEmployeeId &&
      !hasInitializedEmployee.current
    ) {
      setSelectedEmployeeId(employees[0].id.toString());
      hasInitializedEmployee.current = true;
    } else if (employees.length === 0) {
      setSelectedEmployeeId("");
      hasInitializedEmployee.current = false;
    }
  }, [employees.length, selectedEmployeeId]);

  // Reset state when division changes
  useEffect(() => {
    setSelectedEmployeeId(
      employees.length > 0 ? employees[0].id.toString() : "",
    );
    setRealisasiInputs({});
    setResults(null);
    setApiError(null);
    setUploadProgress(0);
    hasInitializedEmployee.current = employees.length > 0;
  }, [currentDivision]);

  // Temporary storage helpers
  const getDraftKey = () => {
    const div = currentDivisionData?.id;
    const emp = selectedEmployeeId || "none";
    const month = tempKpiMonth || (new Date().toISOString().split("T")[0]).substring(0, 7);
    return div ? `realisasiDraft:${div}:${emp}:${month}` : null;
  };
  const saveDraft = (draft?: RealisasiInput) => {
    const key = getDraftKey();
    if (!key) return;
    try {
      const data = draft ?? realisasiInputs;
      localStorage.setItem(key, JSON.stringify(data));
    } catch {}
  };
  const loadDraft = (): RealisasiInput | null => {
    const key = getDraftKey();
    if (!key) return null;
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as RealisasiInput) : null;
    } catch {
      return null;
    }
  };
  const clearDraft = () => {
    const key = getDraftKey();
    if (!key) return;
    try {
      localStorage.removeItem(key);
    } catch {}
  };

  // Load draft when division/employee/month changes
  useEffect(() => {
    const draft = loadDraft();
    if (draft && Object.keys(draft).length > 0) {
      setRealisasiInputs(draft);
    } else {
      setRealisasiInputs({});
    }
  }, [currentDivisionData?.id, selectedEmployeeId, tempKpiMonth]);

  // Auto-save draft on inputs change
  useEffect(() => {
    if (Object.keys(realisasiInputs).length > 0) {
      saveDraft();
    }
  }, [realisasiInputs]);

  // Save on tab change/blur and on page unload
  useEffect(() => {
    const onVisibility = () => saveDraft();
    const onBeforeUnload = () => saveDraft();
    window.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", onVisibility);
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      window.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onVisibility);
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, []);

  // Memoized calculate function with stable dependencies
  const handleCalculate = useCallback(() => {
    if (kpiConfigs.length === 0) {
      alert("Tidak ada konfigurasi KPI yang tersedia.");
      return;
    }

    const calculatedResults = calculateBonus(
      kpiConfigs,
      bonusSchemes,
      kpiIndicators,
      realisasiInputs,
      bonusCalculationMethod,
    );
    setResults(calculatedResults);
  }, [
    kpiConfigs,
    bonusSchemes,
    kpiIndicators,
    realisasiInputs,
    bonusCalculationMethod,
  ]);

  // Auto-calculate with stable dependencies
  useEffect(() => {
    const hasInputs = Object.keys(realisasiInputs).length > 0;
    const hasConfigs = kpiConfigs.length > 0;

    if (hasInputs && hasConfigs) {
      const timeoutId = setTimeout(() => {
        const calculatedResults = calculateBonus(
          kpiConfigs,
          bonusSchemes,
          kpiIndicators,
          realisasiInputs,
          bonusCalculationMethod,
        );
        setResults(calculatedResults);
      }, 100);

      return () => clearTimeout(timeoutId);
    }
  }, [
    realisasiInputs,
    kpiConfigs,
    bonusSchemes,
    kpiIndicators,
    bonusCalculationMethod,
  ]);

  // Helper function to determine performance level based on total points
  const getPerformanceLevel = (totalPoints: number): string => {
    if (!kpiIndicators || kpiIndicators.length === 0) {
      return "No Indicators";
    }

    // Sort indicators by threshold (ascending)
    const sortedIndicators = [...kpiIndicators].sort(
      (a, b) => a.threshold - b.threshold,
    );

    // Find the highest threshold that the total points meet or exceed
    for (let i = sortedIndicators.length - 1; i >= 0; i--) {
      if (totalPoints >= sortedIndicators[i].threshold) {
        return sortedIndicators[i].name;
      }
    }

    // If no threshold is met, return the lowest level or a default
    return sortedIndicators.length > 0
      ? "Below " + sortedIndicators[0].name
      : "Unrated";
  };

  // Helper function to create KPI details for API
  const createKpiDetails = (results: CalculationResult): KpiHistoryDetail[] => {
    const details: KpiHistoryDetail[] = [];

    // Extract details from results
    if (results.details) {
      Object.values(results.details).forEach((platformData) => {
        if (platformData.id) {
          const kpiConfig = kpiConfigs.find((k) => k.id === platformData.id);
          if (kpiConfig) {
            details.push({
              actual_value: platformData.realisasi || 0,
              point_earned: platformData.poin || 0,
              kpi_config_id: kpiConfig.id,
            });
          }
        }
      });
    }

    return details;
  };

  // Helper function to convert data URI to Blob
  const dataURItoBlob = (dataURI: string): Blob => {
    const byteString = atob(dataURI.split(",")[1]);
    const mimeString = dataURI.split(",")[0].split(":")[1].split(";")[0];
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    return new Blob([ab], { type: mimeString });
  };

  // Helper function to create File from Blob
  const createPdfFile = (pdfDataUri: string, fileName: string): File => {
    const blob = dataURItoBlob(pdfDataUri);
    return new File([blob], fileName, { type: "application/pdf" });
  };

  const handleSaveResult = async (selectedDate?: string) => {
    if (!selectedEmployeeId || !results) {
      alert("Silakan pilih staff dan hitung bonus terlebih dahulu.");
      return;
    }

    if (!selectedEmployee) {
      alert("Staff tidak ditemukan.");
      return;
    }

    if (!divisionId) {
      alert("Division ID tidak tersedia. Silakan refresh halaman.");
      return;
    }

    setIsApiLoading(true);
    setApiError(null);
    setUploadProgress(0);

    try {
      // Step 1: Generate PDF
      console.log("📄 Generating PDF...");
      const pdfDataUri = await generatePdfDataUri(
        currentDivisionData,
        results,
        selectedEmployee.name,
        currentDivision,
      );

      // Step 2: Convert PDF to File and upload
      const currentDate = new Date().toISOString().split("T")[0];
      const sanitizedEmployeeName = selectedEmployee.name.replace(
        /[^a-zA-Z0-9]/g,
        "_",
      );
      const fileName = `KPI_Report_${currentDivision}_${sanitizedEmployeeName}_${currentDate}.pdf`;

      console.log("📤 Uploading PDF to S3...");
      const pdfFile = createPdfFile(pdfDataUri, fileName);

      const uploadOptions: UploadOptions = {
        onUploadProgress: (progressEvent: any) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total,
          );
          setUploadProgress(percentCompleted);
          console.log(`Upload progress: ${percentCompleted}%`);
        },
      };

      const uploadResponse = await uploadFile(pdfFile, uploadOptions);
      const uploadedFileName =
        uploadResponse.data?.filename || uploadResponse.filename;

      console.log("✅ PDF uploaded successfully:", uploadedFileName);

      const performanceLevel = getPerformanceLevel(results.grandTotalPoin);
      const kpiDetails = createKpiDetails(results);
      const effectiveHistoryDate = selectedDate ?? kpiDate;
      const d = new Date(effectiveHistoryDate);
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const yyyy = String(d.getFullYear());
      const kpiMonthYear = `${mm}-${yyyy}`;

      const requestPayload: KpiHistoryRequest = {
        user_id: selectedEmployee.id,
        division_id: divisionId!,
        total_points: results.grandTotalPoin,
        total_omset: results.totalOmsetRealisasi || 0,
        bonus_amount: results.finalBonus,
        performance_level: performanceLevel,
        pdf_url: uploadedFileName,
        details: kpiDetails,
        history_date: effectiveHistoryDate,
      };

      const approvalEntry = {
        id: Date.now(),
        employeeId: selectedEmployee.id,
        employeeName: selectedEmployee.name,
        kpiMonthYear,
        pdfUrl: uploadedFileName,
        createdAt: new Date().toISOString(),
        requestPayload,
      };

      setAppData((prevData) => {
        if (!prevData) {
          return {
            [currentDivision]: {
              ...currentDivisionData,
              pendingApprovals: [approvalEntry],
            },
          };
        }
        const divisionData =
          prevData[currentDivision] || { ...currentDivisionData };
        return {
          ...prevData,
          [currentDivision]: {
            ...divisionData,
            pendingApprovals: [
              ...(divisionData.pendingApprovals || []),
              approvalEntry,
            ],
          },
        };
      });

      setUploadProgress(100);
      alert(
        `✅ Hasil untuk ${selectedEmployee.name} berhasil dibuat dan menunggu Approval. Lihat menu "Approval KPI".`,
      );
      logActivity({
        user: session?.user?.name || "Unknown",
        action: "Save Calculation Result",
        detail: `${selectedEmployee.name} ${effectiveHistoryDate}`,
        route: "/calculator",
        division: currentDivision,
      });

      // Optional: Clear results after successful save
      // setResults(null);
      // setRealisasiInputs({});
      clearDraft();
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to save history";
      setApiError(errorMessage);
      console.error("❌ Error saving result:", error);

      if (error instanceof Error && error.message.includes("upload")) {
        alert("Gagal mengupload PDF ke cloud storage. Silakan coba lagi.");
      } else {
        alert("Gagal menyimpan hasil ke database. Silakan coba lagi.");
      }
    } finally {
      setIsApiLoading(false);
      setUploadProgress(0);
    }
  };

  const handleExport = (format: "excel" | "pdf") => {
    if (!selectedEmployee) {
      alert("Pilih staff untuk export.");
      return;
    }

    try {
      if (format === "excel") {
        exportToExcel(
          currentDivisionData,
          results,
          selectedEmployee.name,
          currentDivision,
        );
      } else {
        exportToPDF(
          currentDivisionData,
          results,
          selectedEmployee.name,
          currentDivision,
        );
      }
    } catch (error) {
      console.error("Error exporting:", error);
      alert(`Gagal mengekspor ${format}. Silakan coba lagi.`);
    }
  };

  // Manual calculate button handler
  const handleManualCalculate = () => {
    if (kpiConfigs.length === 0) {
      alert("Tidak ada konfigurasi KPI yang tersedia.");
      return;
    }

    const calculatedResults = calculateBonus(
      kpiConfigs,
      bonusSchemes,
      kpiIndicators,
      realisasiInputs,
      bonusCalculationMethod,
    );
    setResults(calculatedResults);
    logActivity({
      user: session?.user?.name || "Unknown",
      action: "Manual Calculate",
      detail: `${selectedEmployee?.name || "-"}`,
      route: "/calculator",
      division: currentDivision,
    });
  };

  // Combined loading state
  const isLoadingCombined = isLoading || isApiLoading;

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
          <p className="text-gray-600">Memuat data calculator...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <div className="text-center">
          <div className="mb-4 text-xl text-red-600">⚠️ Error</div>
          <p className="mb-4 text-gray-700">{error}</p>
        </div>
      </div>
    );
  }

  // Show no employees state
  if (employees.length === 0) {
    return (
      <div className="rounded-lg bg-white p-8 shadow-sm dark:bg-slate-800">
        <div className="text-center">
          <div className="mb-4 text-2xl text-yellow-600">👥</div>
          <h3 className="mb-2 text-lg font-semibold text-slate-700 dark:text-slate-300">
            Tidak Ada Karyawan
          </h3>
          <p className="mb-4 text-slate-600 dark:text-slate-400">
            Divisi {currentDivision} belum memiliki karyawan. Tambahkan karyawan
            terlebih dahulu untuk menggunakan calculator.
          </p>
        </div>
      </div>
    );
  }

  // Show no KPI configs state
  if (kpiConfigs.length === 0) {
    return (
      <div className="rounded-lg bg-white p-8 shadow-sm dark:bg-slate-800">
        <div className="text-center">
          <div className="mb-4 text-2xl text-yellow-600">📊</div>
          <h3 className="mb-2 text-lg font-semibold text-slate-700 dark:text-slate-300">
            Tidak Ada Konfigurasi KPI
          </h3>
          <p className="mb-4 text-slate-600 dark:text-slate-400">
            Divisi {currentDivision} belum memiliki konfigurasi KPI. Tambahkan
            KPI terlebih dahulu untuk menggunakan calculator.
          </p>
        </div>
      </div>
    );
  }

  const platforms = [...new Set(kpiConfigs.map((k) => k.platform))];

  return (
    <div id="calculator-view">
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

      {/* Upload Progress Display */}
      {isApiLoading && uploadProgress > 0 && (
        <div className="mb-4 rounded-lg bg-blue-50 p-4 dark:bg-blue-900/20">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-blue-700 dark:text-blue-300">
              {uploadProgress < 100 ? "Mengupload PDF..." : "Upload selesai!"}
            </p>
            <span className="font-medium text-blue-600">{uploadProgress}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-blue-200 dark:bg-blue-800">
            <div
              className="h-2 rounded-full bg-blue-600 transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
        </div>
      )}

      <div className="mb-8 flex max-w-md gap-x-5">
        <div className="rounded-lg bg-white p-4 shadow-sm dark:bg-slate-800">
          <label
            htmlFor="employee-selector"
            className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            Pilih Staff untuk Dinilai:
          </label>
          <select
            id="employee-selector"
            className="w-full rounded-lg border-none bg-slate-100 p-3 text-slate-700 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:bg-slate-700 dark:text-slate-200"
            value={selectedEmployeeId}
            onChange={(e) => setSelectedEmployeeId(e.target.value)}
            disabled={employees.length === 0 || isApiLoading}
          >
            {employees.length === 0 ? (
              <option value="">Tidak ada karyawan</option>
            ) : (
              employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name}
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      <div id="calculator-tables-container" className="space-y-8">
        {platforms.length === 0 ? (
          <div className="rounded-lg bg-white p-6 text-center shadow-sm dark:bg-slate-800">
            <p className="text-slate-600 dark:text-slate-400">
              Tidak ada platform KPI yang tersedia.
            </p>
          </div>
        ) : (
          platforms.map((platform) => (
            <KpiTable
              key={platform}
              platform={platform}
              kpis={kpiConfigs.filter((k) => k.platform === platform)}
              realisasiInputs={realisasiInputs}
              setRealisasiInputs={setRealisasiInputs}
              results={results}
            />
          ))
        )}
      </div>

      <div className="mt-8 rounded-xl bg-white p-6 shadow-md sm:p-8 dark:bg-slate-800">
        <div className="mb-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <button
            onClick={handleManualCalculate}
            disabled={
              kpiConfigs.length === 0 || employees.length === 0 || isApiLoading
            }
            className="transform rounded-lg bg-blue-600 px-10 py-3 font-semibold text-white shadow-lg transition-all duration-200 hover:scale-105 hover:bg-blue-700 hover:shadow-blue-500/50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 dark:ring-offset-slate-800"
          >
            Hitung Ulang
          </button>

          {session &&
            (role === "ROLE_ADMIN" ||
              role === "ROLE_DISTRIBUTOR" ||
              role === "ROLE_HRD") && (
              <button
                onClick={() => setShowSaveModal(true)}
                disabled={
                  !results ||
                  !selectedEmployeeId ||
                  employees.length === 0 ||
                  isApiLoading ||
                  !divisionId
                }
                className="flex transform items-center gap-2 rounded-lg bg-green-600 px-10 py-3 font-semibold text-white shadow-lg transition-all duration-200 hover:scale-105 hover:bg-green-700 hover:shadow-green-500/50 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 dark:ring-offset-slate-800"
              >
                {isApiLoading ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-b-2 border-white"></div>
                    {uploadProgress > 0
                      ? `Uploading ${uploadProgress}%`
                      : "Menyimpan..."}
                  </>
                ) : (
                  <>
                    <i className="bx bx-save text-xl"></i>
                    Simpan Hasil
                  </>
                )}
              </button>
            )}
        </div>

        {showSaveModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="w-full max-w-md rounded-lg bg-white p-4 shadow-lg dark:bg-slate-800">
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                  Simpan Hasil
                </h3>
              </div>
              <div className="mb-6">
                <label
                  htmlFor="kpi-date-modal"
                  className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300"
                >
                  Bulan Tahun KPI:
                </label>
                <input
                  type="month"
                  id="kpi-date-modal"
                  className="w-full rounded-lg border-none bg-slate-100 p-3 text-slate-700 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:bg-slate-700 dark:text-slate-200"
                  value={tempKpiMonth}
                  onChange={(e) => setTempKpiMonth(e.target.value)}
                  disabled={isApiLoading}
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowSaveModal(false)}
                  className="rounded-lg bg-slate-200 px-6 py-2 text-slate-700 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
                >
                  Batal
                </button>
                <button
                  onClick={() => {
                    const chosenDate = `${tempKpiMonth}-01`;
                    setKpiDate(chosenDate);
                    setShowSaveModal(false);
                    handleSaveResult(chosenDate);
                  }}
                  className="rounded-lg bg-green-600 px-6 py-2 font-semibold text-white hover:bg-green-700"
                >
                  Simpan
                </button>
              </div>
            </div>
          </div>
        )}

        {results && (
          <ResultsSection
            results={results}
            onExport={handleExport}
            bonusCalculationMethod={bonusCalculationMethod}
          />
        )}

        {!results && kpiConfigs.length > 0 && employees.length > 0 && (
          <div className="text-center text-slate-500 dark:text-slate-400">
            <p>
              Masukkan nilai realisasi dan klik "Hitung Ulang" untuk melihat
              hasil.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CalculatorView;
