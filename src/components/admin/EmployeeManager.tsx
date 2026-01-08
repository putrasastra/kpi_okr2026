import KpiEmployeeService, { KpiEmployeeRequest } from "@/services/userService";
import { Plus, Search, Trash2, X, Users } from "lucide-react";
import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AppContext } from "../../context/AppContext";
import { Employee } from "../../types";

const EmployeeManager: React.FC = () => {
  const {
    setAppData,
    currentDivision,
    currentDivisionData,
    appData,
    isLoading: contextLoading,
    error: contextError,
    deleteDivision,
  } = useContext(AppContext);

  // Initialize service
  const employeeService = useMemo(() => new KpiEmployeeService(), []);

  // Local state for API operations
  const [isApiLoading, setIsApiLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Modal and search state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [modalSearchTerm, setModalSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<Employee[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchPanel, setShowSearchPanel] = useState(false);

  // Refs for debouncing and cleanup
  const searchTimeoutRef = useRef<NodeJS.Timeout>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  // Safe access to employees with fallback
  const employees = currentDivisionData?.employees || [];
  const divisionId = currentDivisionData?.id;

  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) =>
      emp.name.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [employees, searchTerm]);

  // Debounced search function
  const performSearch = useCallback(
    async (username: string) => {
      if (!username.trim()) {
        setSearchResults([]);
        return;
      }

      setIsSearching(true);
      setApiError(null);

      try {
        const results = await employeeService.searchByUsername(username);
        setSearchResults(results);
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Search failed";
        setApiError(errorMessage);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    },
    [employeeService],
  );

  // Handle modal search with debouncing
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      if (isModalOpen) {
        performSearch(modalSearchTerm);
      }
    }, 300);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [modalSearchTerm, isModalOpen, performSearch]);

  // Close modal on ESC key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeModal();
      }
    };

    if (isModalOpen) {
      document.addEventListener("keydown", handleEscape);
      return () => document.removeEventListener("keydown", handleEscape);
    }
  }, [isModalOpen]);

  // Close modal on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        modalRef.current &&
        !modalRef.current.contains(event.target as Node)
      ) {
        closeModal();
      }
    };

    if (isModalOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isModalOpen]);

  const openModal = () => {
    setIsModalOpen(true);
    setModalSearchTerm("");
    setSearchResults([]);
    setApiError(null);
    setShowSearchPanel(false);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setModalSearchTerm("");
    setSearchResults([]);
    setApiError(null);
    setShowSearchPanel(false);
  };

  const handleAddEmployee = useCallback(
    async (selectedUser: Employee) => {
      if (!divisionId) {
        alert("Division ID tidak tersedia. Silakan refresh halaman.");
        return;
      }

      // Check if employee is already added
      if (employees.some((emp) => emp.id === selectedUser.id)) {
        alert("Staff sudah ditambahkan ke divisi ini.");
        return;
      }

      setIsApiLoading(true);
      setApiError(null);

      try {
        const requestData: KpiEmployeeRequest = {
          division_id: divisionId,
          user_id: selectedUser.id,
        };

        // Validate data
        const validationErrors =
          employeeService.validateEmployeeData(requestData);
        if (validationErrors.length > 0) {
          setApiError(`Validation errors: ${validationErrors.join(", ")}`);
          return;
        }

        await employeeService.create(requestData);

        // Update local state
        const newEmployee: Employee = {
          id: selectedUser.id,
          name: selectedUser.name,
          username: selectedUser.username,
        };

        setAppData((prev) => {
          if (!prev) {
            return {
              [currentDivision]: {
                ...currentDivisionData,
                employees: [newEmployee],
              },
            };
          }

          if (!prev[currentDivision]) {
            return {
              ...prev,
              [currentDivision]: {
                ...currentDivisionData,
                employees: [newEmployee],
              },
            };
          }

          const currentEmployees = prev[currentDivision].employees || [];
          return {
            ...prev,
            [currentDivision]: {
              ...prev[currentDivision],
              employees: [...currentEmployees, newEmployee],
            },
          };
        });

        closeModal();
        alert("Staff berhasil ditambahkan!");
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Failed to add employee";
        setApiError(errorMessage);
        console.error("Failed to add employee:", error);
      } finally {
        setIsApiLoading(false);
      }
    },
    [
      divisionId,
      employees,
      employeeService,
      currentDivision,
      currentDivisionData,
      setAppData,
    ],
  );

  // Listen for global event to open add staff modal (from division cards)
  useEffect(() => {
    const handler = () => openModal();
    window.addEventListener("open-add-staff-modal", handler as EventListener);
    return () => {
      window.removeEventListener("open-add-staff-modal", handler as EventListener);
    };
  }, []);

  const handleDelete = useCallback(
    async (employee: Employee) => {
      if (!appData || !appData[currentDivision]) {
        alert("Data tidak tersedia. Silakan refresh halaman.");
        return;
      }

      if (!window.confirm(`Hapus ${employee.name} dari divisi ini?`)) {
        return;
      }

      setIsApiLoading(true);
      setApiError(null);

      try {
        // For now, we're assuming the employee assignment ID is the same as user ID
        // You might need to adjust this based on your actual data structure
        await employeeService.delete(employee.id);

        // Update local state
        setAppData((prev) => {
          if (!prev || !prev[currentDivision]) {
            return prev || {};
          }

          const updatedEmployees = prev[currentDivision].employees.filter(
            (emp) => emp.id !== employee.id,
          );

          return {
            ...prev,
            [currentDivision]: {
              ...prev[currentDivision],
              employees: updatedEmployees,
            },
          };
        });

        alert("Staff berhasil dihapus!");
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Failed to delete employee";
        setApiError(errorMessage);
        console.error("Failed to delete employee:", error);
      } finally {
        setIsApiLoading(false);
      }
    },
    [currentDivision, setAppData, appData, employeeService],
  );


  // Show loading state
  if (contextLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <div className="mx-auto mb-4 h-6 w-6 animate-spin rounded-full border-b-2 border-blue-600"></div>
          <p className="text-gray-600">Memuat data karyawan...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (contextError) {
    return (
      <div className="rounded-lg bg-red-50 p-6 dark:bg-red-900/20">
        <div className="text-center">
          <div className="mb-2 text-red-600 dark:text-red-400">⚠️ Error</div>
          <p className="text-red-700 dark:text-red-300">{contextError}</p>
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

      <div className="mb-4 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Users className="h-6 w-6 text-blue-600" />
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
              Manajemen Staff
            </h3>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600 dark:bg-slate-700 dark:text-slate-300">
            {employees.length} staff
          </span>
        </div>
        <div className="flex items-center justify-between">
          <div className="relative w-full max-w-sm">
            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari staff berdasarkan nama…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-4 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
            />
          </div>
          <button
            onClick={openModal}
            className="ml-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white shadow-sm transition hover:scale-[1.01] hover:bg-blue-700 disabled:opacity-50"
            disabled={isApiLoading}
          >
            <Plus className="h-4 w-4" />
            Tambah Staff
          </button>
        </div>
      </div>

      <div className="mb-8 overflow-x-auto rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <table className="min-w-full">
          <thead className="border-b-2 border-slate-200 dark:border-slate-700">
            <tr>
              <th className="px-4 pb-3 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Nama Staff
              </th>
              <th className="px-4 pb-3 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Username
              </th>
              <th className="px-4 pb-3 text-right text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {filteredEmployees.length > 0 ? (
              filteredEmployees.map((emp) => (
                <tr
                  key={emp.id}
                  className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50"
                >
                  <td className="px-4 py-4 text-sm font-medium text-slate-800 dark:text-slate-200">
                    {emp.name}
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-500 dark:text-slate-400">
                    {emp.username || "-"}
                  </td>
                  <td className="px-4 py-4 text-right text-sm font-medium">
                    <button
                      type="button"
                      onClick={() => handleDelete(emp)}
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
                <td
                  colSpan={3}
                  className="py-12 text-center text-slate-500 dark:text-slate-400"
                >
                  {searchTerm ? "Staff tidak ditemukan." : "Belum ada staff."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal for User Selection */}
      {isModalOpen && (
        <div className="bg-opacity-50 fixed inset-0 z-50 flex items-center justify-center bg-black">
          <div
            ref={modalRef}
            className="mx-4 w-full max-w-[31rem] rounded-xl bg-white p-6 shadow-xl ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
                Tambah Staff Baru
              </h3>
              <button
                onClick={closeModal}
                className="rounded-full p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mb-3 flex items-center justify-between">
              <button
                onClick={() => {
                  if (
                    window.confirm(
                      `Hapus divisi "${currentDivision}"? Tindakan ini tidak dapat dibatalkan.`,
                    )
                  ) {
                    deleteDivision(currentDivision);
                    closeModal();
                  }
                }}
                className="inline-flex items-center gap-1 rounded-md bg-red-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-red-700"
                title="Hapus Divisi"
              >
                <Trash2 className="h-4 w-4" />
                Hapus Divisi
              </button>
              <button
                onClick={() => {
                  setShowSearchPanel(true);
                  const input = document.getElementById(
                    "modal-search-input",
                  ) as HTMLInputElement | null;
                  input?.focus();
                }}
                className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
                title="Tambah Staff"
              >
                <Plus className="h-4 w-4" />
                Tambah Staff
              </button>
            </div>

            <div className="mb-4">
              <div className="relative">
                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Tambahkan Staff berdasarkan username"
                    value={modalSearchTerm}
                    onChange={(e) => setModalSearchTerm(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-4 pl-10 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                    autoFocus
                    id="modal-search-input"
                  />
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {(showSearchPanel || modalSearchTerm.length >= 3) && (
                <div className="max-h-80 overflow-y-auto">
                  {isSearching ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="h-5 w-5 animate-spin rounded-full border-b-2 border-blue-600"></div>
                    </div>
                  ) : searchResults.length > 0 ? (
                    <div className="space-y-2">
                      {searchResults.map((user) => (
                        <button
                          key={user.id}
                          onClick={() => handleAddEmployee(user)}
                          disabled={
                            isApiLoading ||
                            employees.some((emp) => emp.id === user.id)
                          }
                          className="w-full rounded-lg border border-slate-200 p-3 text-left transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:hover:bg-slate-700"
                        >
                          <div className="font-medium text-slate-800 dark:text-slate-200">
                            {user.name}
                          </div>
                          <div className="text-sm text-slate-500 dark:text-slate-400">
                            @{user.username}
                          </div>
                          {employees.some((emp) => emp.id === user.id) && (
                            <div className="text-xs text-blue-600 dark:text-blue-400">
                              Sudah ditambahkan
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              )}
              <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-600">
                <div className="mb-2 flex items-center justify-between rounded-md bg-blue-50 px-3 py-2 ring-1 ring-blue-100 dark:bg-blue-900/20 dark:ring-blue-800/30">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-blue-600" />
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                      Staff saat ini di divisi
                    </span>
                  </div>
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs text-blue-700 ring-1 ring-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:ring-blue-800/40">
                    {employees.length}
                  </span>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {employees.length > 0 ? (
                    <ul className="space-y-2">
                      {employees.map((emp) => (
                        <li
                          key={emp.id}
                          className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-2 text-sm dark:bg-slate-700/40"
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-slate-800 dark:text-slate-200">
                              {emp.name}
                            </span>
                            <span className="text-slate-500 dark:text-slate-400">
                              @{emp.username || "-"}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDelete(emp)}
                            className="rounded-full p-1 transition hover:bg-red-100 dark:hover:bg-red-500/20"
                            title="Hapus Staff"
                            disabled={isApiLoading}
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="py-6 text-center text-xs text-slate-400"></div>
                  )}
                </div>
              </div>
            </div>

            {isApiLoading && (
              <div className="mt-4 flex items-center justify-center">
                <div className="h-4 w-4 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <span className="ml-2 text-sm text-slate-600 dark:text-slate-400">
                  Menambahkan staff...
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default EmployeeManager;
