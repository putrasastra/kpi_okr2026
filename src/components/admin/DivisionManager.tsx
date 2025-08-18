import KpiDivisionService from "@/services/divisionService";
import React, { useContext, useState } from "react";
import { AppContext } from "../../context/AppContext";

const DivisionManager: React.FC = () => {
  const { addDivision, deleteDivision, divisions, refreshData } =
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
      setNewDivisionName("");
      await refreshData();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-4 text-lg font-semibold text-slate-800 dark:text-slate-200">
          Tambah Divisi Baru
        </h3>
        <form
          onSubmit={handleAddDivision}
          className="flex flex-col items-end gap-4 sm:flex-row"
        >
          <div className="w-full flex-grow">
            <label
              htmlFor="division-name"
              className="block text-sm font-medium text-slate-600 dark:text-slate-300"
            >
              Nama Divisi
            </label>
            <input
              type="text"
              id="division-name"
              className="mt-1 w-full rounded-lg border-none bg-white p-2 text-left transition focus:ring-2 focus:ring-blue-500 focus:outline-none dark:bg-slate-700"
              value={newDivisionName}
              onChange={(e) => setNewDivisionName(e.target.value)}
              placeholder="Contoh: Tim Sales"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full flex-shrink-0 rounded-md bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 sm:w-auto"
          >
            Tambah Divisi
          </button>
        </form>
      </div>

      <div>
        <h3 className="mb-4 text-lg font-semibold text-slate-800 dark:text-slate-200">
          Kelola Divisi yang Ada
        </h3>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="border-b-2 border-slate-200 dark:border-slate-700">
              <tr>
                <th className="px-4 pb-3 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                  Nama Divisi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {divisions.map((division) => (
                <tr
                  key={division}
                  className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50"
                >
                  <td className="px-4 py-4 text-sm font-medium text-slate-800 dark:text-slate-200">
                    {division}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DivisionManager;
