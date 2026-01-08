import React from "react";
import { Info } from "lucide-react";
import { CalculationResult, KpiConfig, RealisasiInput } from "../../types";
import { formatCurrency, formatToRupiah } from "../../utils/formatters";

interface KpiTableProps {
  platform: string;
  kpis: KpiConfig[];
  realisasiInputs: RealisasiInput;
  setRealisasiInputs: React.Dispatch<React.SetStateAction<RealisasiInput>>;
  results: CalculationResult | null;
}

const KpiTable: React.FC<KpiTableProps> = ({
  platform,
  kpis,
  realisasiInputs,
  setRealisasiInputs,
  results,
}) => {
  const handleInputChange = (
    id: number,
    value: string,
    isCurrency: boolean,
  ) => {
    const processedValue = isCurrency ? formatToRupiah(value) : value;
    setRealisasiInputs((prev) => ({ ...prev, [id]: processedValue }));
  };

  const getResultDetail = (id: number) => {
    return results?.details.find((d) => d.id === id);
  };

  const platformTotals = kpis.reduce(
    (acc, kpi) => {
      const detail = getResultDetail(kpi.id);
      acc.bobot += kpi.bobot;
      acc.score += detail?.score || 0;
      acc.poin += detail?.poin || 0;
      return acc;
    },
    { bobot: 0, score: 0, poin: 0 },
  );

  return (
    <div className="rounded-xl bg-white p-6 shadow-md sm:p-8 dark:bg-slate-800">
      <h2 className="mb-6 text-2xl font-bold text-slate-800 dark:text-white">
        {platform}
      </h2>
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="border-b-2 border-slate-200 dark:border-slate-700">
            <tr>
              <th className="w-1/4 px-4 pb-3 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                KPI
              </th>
              <th className="px-4 pb-3 text-right text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Bobot
              </th>
              <th className="px-4 pb-3 text-center text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Target
              </th>
              <th className="px-4 pb-3 text-center text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Realisasi
              </th>
              <th className="px-4 pb-3 text-right text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Score
              </th>
              <th className="px-4 pb-3 text-right text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Poin
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {kpis.map((kpi) => {
              const detail = getResultDetail(kpi.id);

              return (
                <tr
                  key={kpi.id}
                  className="align-middle transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50"
                >
                  <td className="px-4 py-4 text-sm font-medium text-slate-800 dark:text-slate-200">
                    <div className="flex items-center gap-2">
                      <span>{kpi.name}</span>
                      {kpi.description && (
                        <span className="relative inline-flex items-center group">
                          <Info className="h-4 w-4 text-blue-500 dark:text-blue-400" />
                          <div className="pointer-events-none absolute left-5 top-1/2 z-10 -translate-y-1/2 rounded-md bg-slate-900 px-3 py-2 text-xs text-white opacity-0 shadow-xl ring-1 ring-slate-700 transition-opacity group-hover:opacity-100 max-w-[80vw] md:max-w-lg overflow-y-auto whitespace-normal break-words">
                            {kpi.description}
                          </div>
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-right text-sm text-slate-500 dark:text-slate-400">
                    {kpi.bobot}%
                  </td>
                  <td className="px-4 py-4 text-right text-sm text-slate-500 dark:text-slate-400">
                    {kpi.isCurrency
                      ? formatCurrency(kpi.target)
                      : kpi.isPercentage
                        ? `${kpi.target.toString().replace(".", ",")}%`
                        : kpi.target.toString().replace(".", ",")}
                    {kpi.specialCalc === "ROAS" && kpi.minTarget && (
                      <span className="block text-xs text-slate-500 dark:text-slate-400">
                        (Min: {kpi.minTarget.toString().replace(".", ",")})
                      </span>
                    )}
                  </td>
                  <td className="w-40 px-4 py-4">
                    {kpi.specialCalc === "ROAS" ? (
                      <span className="block w-full rounded-md bg-slate-100 p-2 text-right font-mono text-slate-500 dark:bg-slate-700 dark:text-slate-300">
                        {detail?.realisasi.toFixed(2).replace(".", ",") ??
                          "Otomatis"}
                      </span>
                    ) : (
                      <input
                        type="text"
                        className="w-full rounded-lg border-none bg-slate-100 p-2 text-right font-mono text-slate-700 transition focus:ring-2 focus:ring-blue-500 focus:outline-none dark:bg-slate-700 dark:text-slate-200"
                        placeholder="0"
                        inputMode="numeric"
                        value={realisasiInputs[kpi.id] || ""}
                        onChange={(e) =>
                          handleInputChange(
                            kpi.id,
                            e.target.value,
                            kpi.isCurrency,
                          )
                        }
                      />
                    )}
                  </td>
                  <td className="px-4 py-4 text-right font-mono font-semibold text-slate-700 dark:text-slate-300">
                    {detail ? detail.score.toFixed(2) : "-"}
                  </td>
                  <td className="px-4 py-4 text-right font-mono font-bold text-blue-600 dark:text-blue-400">
                    {detail ? detail.poin.toFixed(3) : "-"}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot className="border-t-2 border-slate-200 dark:border-slate-700">
            <tr className="bg-slate-100 font-bold text-slate-700 dark:bg-slate-700/50 dark:text-slate-200">
              <td className="px-4 py-3 text-right"></td>
              <td className="px-4 py-3 text-right">{platformTotals.bobot}%</td>
              <td colSpan={2} className="px-4 py-3 text-right">
                Total {platform}
              </td>
              <td className="px-4 py-3 text-right font-mono">
                {platformTotals.score.toFixed(2)}
              </td>
              <td className="px-4 py-3 text-right font-mono text-lg text-blue-600 dark:text-blue-400">
                {platformTotals.poin.toFixed(3)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};

export default KpiTable;
