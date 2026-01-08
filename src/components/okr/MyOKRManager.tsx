"use client";

import MyOKRList, { Objective, Status } from "@/components/okr/MyOKRList";
import { useAppContext } from "@/context/AppContext";
import { logActivity } from "@/services/activityLog";
import { Plus, Trash2, X } from "lucide-react";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { v4 as uuidv4 } from "uuid";

// Mock Data
const INITIAL_OBJECTIVES: Objective[] = [
  {
    id: "obj-1",
    title: "Meningkatkan Brand Awareness di Q1",
    department: "Marketing (Creative)",
    progress: 65,
    status: "ON_TRACK",
    keyResults: [
      {
        id: "kr-1",
        title: "Mencapai 10,000 followers baru di Instagram",
        currentValue: 6500,
        targetValue: 10000,
        unit: "Followers",
      },
      {
        id: "kr-2",
        title: "Meningkatkan engagement rate menjadi 5%",
        currentValue: 3.5,
        targetValue: 5,
        unit: "%",
      },
    ],
  },
  {
    id: "obj-2",
    title: "Optimasi Konversi Website",
    department: "Admin Support",
    progress: 30,
    status: "AT_RISK",
    keyResults: [
      {
        id: "kr-3",
        title: "Menurunkan Bounce Rate ke 40%",
        currentValue: 15,
        targetValue: 40,
        unit: "% reduction",
      },
      {
        id: "kr-4",
        title: "Meningkatkan Organic Traffic ke 50k/bulan",
        currentValue: 20000,
        targetValue: 50000,
        unit: "Visits",
      },
    ],
  },
  {
    id: "obj-3",
    title: "Peluncuran Kampanye Iklan Q2",
    department: "Advertiser",
    progress: 10,
    status: "BEHIND",
    keyResults: [
      {
        id: "kr-5",
        title: "Setup kampanye Google Ads baru",
        currentValue: 20,
        targetValue: 100,
        unit: "% Selesai",
      },
    ],
  },
];

const MyOKRManager: React.FC = () => {
  const { currentDivision } = useAppContext();
  const { data: session } = useSession();
  const [objectives, setObjectives] = useState<Objective[]>(INITIAL_OBJECTIVES);
  const [filteredObjectives, setFilteredObjectives] = useState<Objective[]>([]);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newObjectiveTitle, setNewObjectiveTitle] = useState("");
  const [newObjectiveNote, setNewObjectiveNote] = useState("");
  const [newKeyResults, setNewKeyResults] = useState<
    { title: string; targetValue: string; unit: string }[]
  >([{ title: "", targetValue: "", unit: "" }]);

  // Filter objectives when currentDivision or objectives change
  useEffect(() => {
    if (!currentDivision) {
      setFilteredObjectives(objectives);
      return;
    }
    const filtered = objectives.filter(
      (obj) => obj.department === currentDivision || obj.department === "General"
    );
    setFilteredObjectives(filtered);
  }, [currentDivision, objectives]);

  const handleUpdateKeyResult = (
    objId: string,
    krId: string,
    newValue: number,
  ) => {
    setObjectives((prev) =>
      prev.map((obj) => {
        if (obj.id !== objId) return obj;

        const updatedKRs = obj.keyResults.map((kr) =>
          kr.id === krId ? { ...kr, currentValue: newValue } : kr,
        );

        // Recalculate Objective Progress (Simple Average)
        const totalProgress = updatedKRs.reduce((acc, kr) => {
          const p = (kr.currentValue / kr.targetValue) * 100;
          return acc + (p > 100 ? 100 : p);
        }, 0);
        const newProgress = Math.round(totalProgress / updatedKRs.length);

        // Auto-update status
        let newStatus: Status = obj.status;
        if (newProgress >= 100) newStatus = "COMPLETED";
        else if (newProgress > 70) newStatus = "ON_TRACK";
        else if (newProgress > 40) newStatus = "AT_RISK";
        else newStatus = "BEHIND";
        
        // Log Activity if progress changed significantly or status changed
        if (obj.progress !== newProgress || obj.status !== newStatus) {
           logActivity({
            user: session?.user?.name || "User",
            action: "Update OKR Progress",
            detail: `${obj.title}: ${obj.progress}% -> ${newProgress}% (${newStatus})`,
            division: obj.department,
            route: "/okr/dashboard", // Updated route to dashboard
          });
        }

        return {
          ...obj,
          keyResults: updatedKRs,
          progress: newProgress,
          status: newStatus,
        };
      }),
    );
  };

  const handleDeleteObjective = (id: string) => {
    const objToDelete = objectives.find(o => o.id === id);
    if (confirm("Apakah Anda yakin ingin menghapus Objektif ini?")) {
      setObjectives((prev) => prev.filter((o) => o.id !== id));
      if (objToDelete) {
        logActivity({
          user: session?.user?.name || "User",
          action: "Delete OKR",
          detail: `Deleted: ${objToDelete.title}`,
          division: objToDelete.department,
          route: "/okr/dashboard", // Updated route to dashboard
        });
      }
    }
  };

  // Create New Objective Logic
  const handleAddKeyResultField = () => {
    setNewKeyResults([...newKeyResults, { title: "", targetValue: "", unit: "" }]);
  };

  const handleRemoveKeyResultField = (index: number) => {
    const updated = [...newKeyResults];
    updated.splice(index, 1);
    setNewKeyResults(updated);
  };

  const handleKeyResultChange = (
    index: number,
    field: "title" | "targetValue" | "unit",
    value: string,
  ) => {
    const updated = [...newKeyResults];
    updated[index] = { ...updated[index], [field]: value };
    setNewKeyResults(updated);
  };

  const handleCreateObjective = () => {
    if (!newObjectiveTitle.trim()) {
      alert("Judul Objektif tidak boleh kosong");
      return;
    }
    
    // Filter valid key results (must have title and target value)
    const validKRs = newKeyResults.filter(kr => kr.title.trim() && kr.targetValue);
    
    if (validKRs.length === 0) {
      alert("Minimal satu Key Result harus diisi");
      return;
    }

    const newObj: Objective = {
      id: uuidv4(),
      title: newObjectiveTitle,
      department: currentDivision || "General",
      progress: 0,
      status: "BEHIND",
      note: newObjectiveNote,
      keyResults: validKRs.map((kr) => ({
        id: uuidv4(),
        title: kr.title,
        currentValue: 0,
        targetValue: Number(kr.targetValue),
        unit: kr.unit || "Unit",
      })),
    };

    setObjectives([...objectives, newObj]);
    logActivity({
      user: session?.user?.name || "User",
      action: "Create OKR",
      detail: `Created: ${newObj.title}`,
      division: newObj.department,
      route: "/okr/dashboard", // Updated route to dashboard
    });
    setIsModalOpen(false);
    // Reset Form
    setNewObjectiveTitle("");
    setNewObjectiveNote("");
    setNewKeyResults([{ title: "", targetValue: "", unit: "" }]);
  };

  return (
    <div className="w-full">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">
            Daftar OKR
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Kelola objektif dan key result untuk divisi {currentDivision || "Anda"}.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white transition-colors hover:bg-indigo-700"
        >
          + Objektif Baru
        </button>
      </div>

      <MyOKRList
        objectives={filteredObjectives}
        onUpdateKeyResult={handleUpdateKeyResult}
        onDeleteObjective={handleDeleteObjective}
      />

      {/* Add Objective Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl rounded-lg bg-white p-6 shadow-xl dark:bg-slate-800">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-800 dark:text-white">
                Tambah Objektif Baru
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-300"
              >
                <X size={24} />
              </button>
            </div>

            <div className="max-h-[70vh] space-y-6 overflow-y-auto pr-2">
              <div>
                <label
                  htmlFor="objective-title"
                  className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Judul Objektif
                </label>
                <input
                  id="objective-title"
                  placeholder="Contoh: Meningkatkan Brand Awareness"
                  required
                  value={newObjectiveTitle}
                  onChange={(e) => setNewObjectiveTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-700 dark:text-white dark:placeholder-slate-400"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Key Results
                  </label>
                  <button
                    type="button"
                    onClick={handleAddKeyResultField}
                    className="flex items-center text-xs font-medium text-indigo-600 hover:text-indigo-800 dark:text-indigo-400"
                  >
                    <Plus className="mr-1 h-3 w-3" /> Tambah KR
                  </button>
                </div>

                <div className="space-y-3">
                  {newKeyResults.map((kr, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-2 rounded-lg bg-slate-50 p-3 dark:bg-slate-700/50"
                    >
                      <div className="flex-1 space-y-2">
                        <input
                          placeholder="Judul Key Result"
                          value={kr.title}
                          onChange={(e) =>
                            handleKeyResultChange(index, "title", e.target.value)
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white p-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
                        />
                        <div className="flex gap-2">
                          <input
                            type="number"
                            placeholder="Target"
                            value={kr.targetValue}
                            onChange={(e) =>
                              handleKeyResultChange(index, "targetValue", e.target.value)
                            }
                            className="w-1/3 rounded-lg border border-slate-300 bg-white p-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
                          />
                          <input
                            placeholder="Satuan (ex: %)"
                            value={kr.unit}
                            onChange={(e) =>
                              handleKeyResultChange(index, "unit", e.target.value)
                            }
                            className="w-1/3 rounded-lg border border-slate-300 bg-white p-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
                          />
                        </div>
                      </div>
                      {newKeyResults.length > 1 && (
                        <button
                          onClick={() => handleRemoveKeyResultField(index)}
                          className="mt-1 text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="objective-note"
                  className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Catatan (Opsional)
                </label>
                <textarea
                  id="objective-note"
                  placeholder="Tambahkan catatan tambahan untuk objektif ini..."
                  value={newObjectiveNote}
                  onChange={(e) => setNewObjectiveNote(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-700 dark:text-white dark:placeholder-slate-400"
                  rows={3}
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-slate-200 pt-4 dark:border-slate-700">
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-900 hover:bg-slate-100 focus:outline-none focus:ring-4 focus:ring-slate-200 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:hover:border-slate-600 dark:hover:bg-slate-700"
              >
                Batal
              </button>
              <button
                onClick={handleCreateObjective}
                className="rounded-lg bg-indigo-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-800 focus:outline-none focus:ring-4 focus:ring-indigo-300 dark:bg-indigo-600 dark:hover:bg-indigo-700 dark:focus:ring-indigo-800"
              >
                Simpan Objektif
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyOKRManager;
