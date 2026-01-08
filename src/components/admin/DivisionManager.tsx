import KpiDivisionService from "@/services/divisionService";
import React, { useContext, useEffect, useMemo, useState } from "react";
import { AppContext } from "../../context/AppContext";
import { Plus, Building2, Pencil, Trash2 } from "lucide-react";

const DivisionManager: React.FC = () => {
  const { appData, setAppData, addDivision, divisions, refreshData, setCurrentDivision, currentDivision } =
    useContext(AppContext);
  const [newDivisionName, setNewDivisionName] = useState("");
  const divisionService = new KpiDivisionService();
  const handleAddDivision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newDivisionName.trim()) {
      addDivision(newDivisionName.trim());
      await divisionService.create({
        name: newDivisionName.trim(),
        bonus_calculation_method: "OMSET_BASED",
      });
      if (selectedCategory && selectedCategory !== "Semua") {
        const nextMap = { ...categoriesMap, [newDivisionName.trim()]: selectedCategory };
        saveCategories(nextMap);
        if (!categoryList.includes(selectedCategory)) {
          saveCategoryList([...categoryList, selectedCategory].sort());
        }
      }
      setNewDivisionName("");
      await refreshData();
      setIsAddModalOpen(false);
    }
  };
  const [activeDivision, setActiveDivision] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const LOCAL_STORAGE_KEY = "divisionCategories";
  const CATEGORY_LIST_KEY = "divisionCategoryList";
  const [categoriesMap, setCategoriesMap] = useState<Record<string, string>>({});
  const [categoryList, setCategoryList] = useState<string[]>([]);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      setCategoriesMap(raw ? JSON.parse(raw) : {});
    } catch {
      setCategoriesMap({});
    }
    try {
      const rawList = localStorage.getItem(CATEGORY_LIST_KEY);
      setCategoryList(rawList ? JSON.parse(rawList) : []);
    } catch {
      setCategoryList([]);
    }
  }, []);
  useEffect(() => {
    const fromMap = Array.from(new Set(Object.values(categoriesMap).filter(Boolean)));
    const missing = fromMap.filter((c) => !categoryList.includes(c));
    if (missing.length > 0) {
      saveCategoryList([...categoryList, ...missing].sort());
    }
  }, [categoriesMap]);
  const saveCategories = (map: Record<string, string>) => {
    setCategoriesMap(map);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(map));
    } catch {}
  };
  const getDerivedToken = (name: string) => name.split(/[\s\-\/_]+/)[0]?.trim() || "";
  const saveCategoryList = (list: string[]) => {
    setCategoryList(list);
    try {
      localStorage.setItem(CATEGORY_LIST_KEY, JSON.stringify(list));
    } catch {}
  };
  const categories = useMemo(() => {
    const set = new Set<string>();
    Object.values(categoriesMap).forEach((c) => set.add(c));
    divisions.forEach((d) => {
      const token = d.split(/[\s\-\/_]+/)[0]?.trim();
      if (token) set.add(token);
    });
    categoryList.forEach((c) => set.add(c));
    return ["Semua", ...Array.from(set).filter(Boolean).sort()];
  }, [divisions, categoriesMap, categoryList]);
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua");
  const filteredDivisions = useMemo(() => {
    if (selectedCategory === "Semua") return divisions;
    return divisions.filter(
      (d) =>
        categoriesMap[d] === selectedCategory ||
        d.startsWith(selectedCategory),
    );
  }, [divisions, selectedCategory, categoriesMap]);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editDivision, setEditDivision] = useState<string>("");
  const [editName, setEditName] = useState<string>("");
  const [editCategory, setEditCategory] = useState<string>("Semua");
  const openEditModal = (division: string) => {
    setEditDivision(division);
    setEditName(division);
    setEditCategory(categoriesMap[division] || division.split(/[\s\-\/_]+/)[0] || "Lainnya");
    setIsEditModalOpen(true);
  };
  const handleEditSave = async () => {
    if (!editDivision || !editName.trim() || !appData) {
      setIsEditModalOpen(false);
      return;
    }
    const oldName = editDivision;
    const newName = editName.trim();
    const divData = appData[oldName];
    const divisionId = divData?.id;
    const bonusMethod = divData?.bonusCalculationMethod || "OMSET_BASED";
    try {
      if (divisionId) {
        await divisionService.update(divisionId, {
          name: newName,
          bonus_calculation_method: bonusMethod,
        });
      }
      setAppData((prev) => {
        if (!prev) return prev as any;
        const next = { ...prev };
        const current = next[oldName];
        if (current) {
          delete next[oldName];
          next[newName] = { ...current, name: newName };
        }
        return next;
      });
      const nextMap = { ...categoriesMap };
      if (nextMap[oldName]) {
        nextMap[newName] = editCategory;
        delete nextMap[oldName];
      } else {
        nextMap[newName] = editCategory;
      }
      saveCategories(nextMap);
      if (currentDivision === oldName) {
        setCurrentDivision(newName);
      }
      await refreshData();
      setIsEditModalOpen(false);
    } catch {
      setIsEditModalOpen(false);
    }
  };

  // Category management modal
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [renameTarget, setRenameTarget] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const addCategory = () => {
    const name = newCategoryName.trim();
    if (!name) return;
    if (categoryList.includes(name)) return;
    const next = [...categoryList, name].sort();
    saveCategoryList(next);
    setNewCategoryName("");
  };

  const startRenameCategory = (cat: string) => {
    setRenameTarget(cat);
    setRenameValue(cat);
  };

  const applyRenameCategory = () => {
    if (!renameTarget) return;
    const nextName = renameValue.trim();
    if (!nextName) return;
    const baseList = Array.from(new Set([...categoryList, ...Object.values(categoriesMap)]));
    const nextList = baseList.map((c) => (c === renameTarget ? nextName : c)).filter(Boolean).sort();
    saveCategoryList(nextList);
    const nextMap: Record<string, string> = { ...categoriesMap };
    Object.keys(nextMap).forEach((div) => {
      if (nextMap[div] === renameTarget) nextMap[div] = nextName;
    });
    divisions.forEach((div) => {
      const token = getDerivedToken(div);
      if (token === renameTarget && (!nextMap[div] || nextMap[div] === renameTarget)) {
        nextMap[div] = nextName;
      }
    });
    saveCategories(nextMap);
    setRenameTarget(null);
    setRenameValue("");
  };

  const deleteCategoryName = (cat: string) => {
    const baseList = Array.from(new Set([...categoryList, ...Object.values(categoriesMap)]));
    const nextList = baseList.filter((c) => c !== cat);
    saveCategoryList(nextList);
    const nextMap: Record<string, string> = { ...categoriesMap };
    Object.keys(nextMap).forEach((div) => {
      if (nextMap[div] === cat) nextMap[div] = "Lainnya";
    });
    divisions.forEach((div) => {
      const token = getDerivedToken(div);
      if (token === cat && (!nextMap[div] || nextMap[div] === cat)) {
        nextMap[div] = "Lainnya";
      }
    });
    saveCategories(nextMap);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Building2 className="h-6 w-6 text-blue-600" />
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
              Tambah Divisi Baru
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:scale-[1.01] hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Tambah Divisi
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
            Kelola Divisi yang Ada
          </h3>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600 dark:bg-slate-700 dark:text-slate-300">
              {divisions.length} divisi
            </span>
            <button
              type="button"
              onClick={() => setIsCategoryModalOpen(true)}
              className="rounded-lg bg-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
            >
              Kelola Kategori
            </button>
          </div>
        </div>
        {divisions.length === 0 ? (
          <div className="rounded-lg bg-slate-50 p-6 text-center text-slate-500 dark:bg-slate-700/30 dark:text-slate-400">
            Belum ada divisi. Tambahkan divisi terlebih dahulu.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {divisions.map((division) => (
              <div
                key={division}
                onClick={() => {
                  setActiveDivision(division);
                  setCurrentDivision(division);
                  window.dispatchEvent(new CustomEvent("open-add-staff-modal"));
                }}
                className={`relative flex cursor-pointer items-center justify-between rounded-lg border bg-white p-4 transition hover:shadow-sm dark:bg-slate-800 ${
                  activeDivision === division
                    ? "border-blue-500 ring-2 ring-blue-200 dark:ring-blue-900/40"
                    : "border-slate-200 dark:border-slate-700"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-sm font-bold text-white">
                    {division.charAt(0).toUpperCase()}
                  </div>
                  <div className="font-medium text-slate-800 dark:text-slate-200">
                    {division}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openEditModal(division);
                    }}
                    className="rounded-full p-1 transition hover:bg-slate-100 dark:hover:bg-slate-700"
                    title="Edit Divisi"
                  >
                    <Pencil className="h-4 w-4 text-slate-600 dark:text-slate-300" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="mx-4 w-full max-w-lg rounded-xl bg-white p-6 shadow-xl ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
                Tambah Divisi Baru
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              >
                ✕
              </button>
            </div>
            <div className="mb-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="category-selector"
                  className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300"
                >
                  Kategori Divisi
                </label>
                <select
                  id="category-selector"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-600">
                <div className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Daftar Divisi
                </div>
                <div className="max-h-40 overflow-y-auto">
                  {filteredDivisions.length > 0 ? (
                    <ul className="space-y-2">
                      {filteredDivisions.map((d) => (
                        <li
                          key={d}
                          className="rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-700 dark:bg-slate-700/40 dark:text-slate-200"
                        >
                          {d}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="py-4 text-center text-xs text-slate-400"></div>
                  )}
                </div>
              </div>
            </div>
            <form onSubmit={handleAddDivision} className="mt-2 space-y-3">
              <div>
                <label
                  htmlFor="division-name-modal"
                  className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300"
                >
                  Nama Divisi
                </label>
                <input
                  type="text"
                  id="division-name-modal"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                  value={newDivisionName}
                  onChange={(e) => setNewDivisionName(e.target.value)}
                  placeholder="Contoh: Tim Sales"
                  required
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded-md bg-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="ml-2 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:scale-[1.01] hover:bg-blue-700 disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" />
                  Tambah Divisi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="mx-4 w-full max-w-md rounded-xl bg-white p-6 shadow-xl ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
                Kelola Kategori Divisi
              </h3>
              <button
                onClick={() => setIsCategoryModalOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              >
                ✕
              </button>
            </div>
            <div className="space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Kategori baru"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                />
                <button
                  type="button"
                  onClick={addCategory}
                  className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Tambah
                </button>
              </div>
              <div className="max-h-64 overflow-y-auto">
                {(
                  Array.from(
                    new Set([
                      ...categoryList,
                      ...Object.values(categoriesMap).filter(Boolean),
                      ...Array.from(new Set(divisions.map(getDerivedToken))).filter(Boolean),
                    ]),
                  ).length > 0
                ) ? (
                  <ul className="space-y-2">
                    {Array.from(
                      new Set([
                        ...categoryList,
                        ...Object.values(categoriesMap).filter(Boolean),
                        ...Array.from(new Set(divisions.map(getDerivedToken))).filter(Boolean),
                      ]),
                    )
                      .sort()
                      .map((cat) => (
                      <li
                        key={cat}
                        className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-2 text-sm dark:bg-slate-700/40"
                      >
                        {renameTarget === cat ? (
                          <input
                            className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-slate-800 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                            value={renameValue}
                            onChange={(e) => setRenameValue(e.target.value)}
                          />
                        ) : (
                          <span className="font-medium text-slate-800 dark:text-slate-200">
                            {cat}
                          </span>
                        )}
                        <div className="flex items-center gap-2">
                          {renameTarget === cat ? (
                            <button
                              type="button"
                              onClick={applyRenameCategory}
                              className="rounded-lg bg-blue-600 px-2 py-1 text-xs font-semibold text-white hover:bg-blue-700"
                            >
                              Simpan
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => startRenameCategory(cat)}
                              className="rounded-full p-1 transition hover:bg-slate-100 dark:hover:bg-slate-700"
                              title="Edit Kategori"
                            >
                              <Pencil className="h-4 w-4 text-slate-600 dark:text-slate-300" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => deleteCategoryName(cat)}
                            className="rounded-full p-1 transition hover:bg-red-100 dark:hover:bg-red-500/20"
                            title="Hapus Kategori"
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="py-6 text-center text-xs text-slate-400">
                    Belum ada kategori
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="mx-4 w-full max-w-md rounded-xl bg-white p-6 shadow-xl ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
                Edit Divisi
              </h3>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              >
                ✕
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Nama Divisi
                </label>
                <input
                  type="text"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Kategori Divisi
                </label>
                <select
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="rounded-md bg-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleEditSave}
                  className="ml-2 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:scale-[1.01] hover:bg-blue-700 disabled:opacity-50"
                >
                  Simpan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DivisionManager;
