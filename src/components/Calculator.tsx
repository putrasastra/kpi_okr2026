"use client";

import type { CalculationResult, Config } from "@/types/types";
import { useEffect, useMemo, useState } from "react";
import { calculateBonus } from "../services/calculationService";
import AdvertiserGuide from "./AdvertiserGuide";
import Card from "./common/Card";

const formatCurrency = (value: number) => {
  if (isNaN(value)) value = 0;
  const numberPart = new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 0,
  }).format(value);
  return `Rp.${numberPart}`;
};

const formatNumber = (value: number, decimals: number = 1) => {
  if (isNaN(value)) return (0).toFixed(decimals);
  return value.toFixed(decimals);
};

const formatPercent = (value: number) => {
  if (isNaN(value)) return "0.00%";
  return `${(value * 100).toFixed(2)}%`;
};

const formatInputAsNumber = (value: string): string => {
  const numericString = value.replace(/\D/g, "");
  if (numericString === "") return "";
  return new Intl.NumberFormat("id-ID").format(Number(numericString));
};

const parseFormattedNumber = (formattedValue: string): number => {
  if (!formattedValue) return 0;
  const numericString = formattedValue.replace(/\./g, "");
  return parseFloat(numericString) || 0;
};

interface KpiCardProps {
  title: string;
  weight: number;
  children: React.ReactNode;
}

const KpiCard: React.FC<KpiCardProps> = ({ title, weight, children }) => (
  <Card className="flex-1">
    <h3 className="text-lg font-bold text-slate-800">{title}</h3>
    <p className="mb-4 text-sm font-medium text-slate-500">Bobot: {weight}%</p>
    <div className="space-y-2 text-sm">{children}</div>
  </Card>
);

const ResultRow = ({
  label,
  value,
  className = "",
}: {
  label: string;
  value: string | React.ReactNode;
  className?: string;
}) => (
  <div
    className={`flex items-center justify-between border-b border-slate-100 py-2 ${className}`}
  >
    <span className="font-medium text-slate-600">{label}</span>
    <span className="text-right font-semibold text-slate-800">{value}</span>
  </div>
);

const Calculator = ({ config }: { config: Config }) => {
  const [revenue, setRevenue] = useState<string>("");
  const [adSpend, setAdSpend] = useState<string>("");
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [isGuideVisible, setIsGuideVisible] = useState(false);

  const parsedConfig = useMemo(
    () => ({
      targetRevenue: parseFloat(config.targetPendapatan),
      targetRoas: parseFloat(config.targetRoas),
      targetBudget: parseFloat(config.targetAnggaran),
      weights: config.weights,
    }),
    [config],
  );

  useEffect(() => {
    const performanceData = {
      revenue: parseFormattedNumber(revenue),
      actualAdSpend: parseFormattedNumber(adSpend),
    };

    if (performanceData.revenue === 0 && performanceData.actualAdSpend === 0) {
      setResult(null);
      return;
    }

    const calculationResult = calculateBonus(config, performanceData);
    setResult(calculationResult);
  }, [revenue, adSpend, config]);

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button
          onClick={() => setIsGuideVisible(!isGuideVisible)}
          className="flex items-center gap-2 rounded-lg bg-blue-100 px-4 py-2 font-semibold text-blue-700 transition-colors hover:bg-blue-200"
          aria-controls="advertiser-guide"
          aria-expanded={isGuideVisible}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
              clipRule="evenodd"
            />
          </svg>
          {isGuideVisible ? "Sembunyikan Panduan" : "Lihat Panduan Pengguna"}
        </button>
      </div>

      {isGuideVisible && <AdvertiserGuide />}

      <div className="mt-6 grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-1">
          <Card>
            <h2 className="mb-4 text-xl font-bold text-slate-800">
              Input Kinerja
            </h2>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="revenue"
                  className="block text-sm font-medium text-slate-700"
                >
                  Realisasi Pendapatan
                </label>
                <div className="mt-1 flex rounded-md shadow-sm">
                  <span className="inline-flex items-center rounded-l-md border border-r-0 border-slate-300 bg-slate-50 px-3 text-slate-500 sm:text-sm">
                    Rp
                  </span>
                  <input
                    id="revenue"
                    type="text"
                    inputMode="numeric"
                    value={revenue}
                    onChange={(e) =>
                      setRevenue(formatInputAsNumber(e.target.value))
                    }
                    placeholder="e.g., 330.000.000"
                    className="block w-full rounded-r-md border border-slate-300 bg-white px-3 py-2 placeholder-slate-400 focus:border-blue-500 focus:ring-blue-500 focus:outline-none sm:text-sm"
                    aria-label="Realisasi Pendapatan"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="adSpend"
                  className="block text-sm font-medium text-slate-700"
                >
                  Biaya Iklan Aktual
                </label>
                <div className="mt-1 flex rounded-md shadow-sm">
                  <span className="inline-flex items-center rounded-l-md border border-r-0 border-slate-300 bg-slate-50 px-3 text-slate-500 sm:text-sm">
                    Rp
                  </span>
                  <input
                    id="adSpend"
                    type="text"
                    inputMode="numeric"
                    value={adSpend}
                    onChange={(e) =>
                      setAdSpend(formatInputAsNumber(e.target.value))
                    }
                    placeholder="e.g., 48.000.000"
                    className="block w-full rounded-r-md border border-slate-300 bg-white px-3 py-2 placeholder-slate-400 focus:border-blue-500 focus:ring-blue-500 focus:outline-none sm:text-sm"
                    aria-label="Realisasi Anggaran Iklan"
                  />
                </div>
              </div>
            </div>
          </Card>
          <Card>
            <h2 className="mb-4 text-xl font-bold text-slate-800">
              Target Kinerja
            </h2>
            <div className="space-y-2 text-sm">
              <ResultRow
                label="Target Pendapatan"
                value={formatCurrency(parsedConfig.targetRevenue)}
              />
              <ResultRow
                label="Target ROAS"
                value={`${formatNumber(parsedConfig.targetRoas, 1)}x`}
              />
              <ResultRow
                label="Target Anggaran"
                value={formatCurrency(parsedConfig.targetBudget)}
              />
            </div>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-2">
          <Card className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white">
            <h2 className="mb-2 text-xl font-bold">Estimasi Bonus Final</h2>
            <div className="text-4xl font-extrabold tracking-tight">
              {result && !result.error
                ? formatCurrency(result.finalBonusAmount)
                : formatCurrency(0)}
            </div>
            {result && !result.error && (
              <div className="mt-2 flex items-center justify-between text-sm text-blue-200">
                <span>
                  Total Skor:{" "}
                  <span className="font-bold">
                    {formatNumber(result.totalWeightedScore, 1)}
                  </span>
                </span>
                <span>
                  Kategori:{" "}
                  <span className="font-bold">
                    {result.performanceCategory}
                  </span>
                </span>
                <span>
                  Pengali:{" "}
                  <span className="font-bold">
                    {formatNumber(result.bonusMultiplier, 2)}x
                  </span>
                </span>
              </div>
            )}
          </Card>

          {result ? (
            result.error ? (
              <Card className="bg-red-50 text-center font-semibold text-red-600">
                {result.error}
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                <KpiCard title="KPI: ROAS" weight={parsedConfig.weights.roas}>
                  <ResultRow
                    label="Realisasi"
                    value={`${formatNumber(result.actualRoas)}x`}
                  />
                  <ResultRow
                    label="Skor Dasar"
                    value={formatNumber(result.roasBaseScore)}
                  />
                  <ResultRow
                    label="Skor Booster"
                    value={`+${formatNumber(result.roasBoosterScore)}`}
                  />
                  <ResultRow
                    label="Skor Akhir"
                    value={formatNumber(result.roasFinalScore)}
                    className="font-bold"
                  />
                  <ResultRow
                    label="Skor Tertimbang"
                    value={formatNumber(result.roasWeightedScore)}
                    className="-mx-2 rounded !border-none bg-blue-50 px-2 font-bold"
                  />
                </KpiCard>
                <KpiCard
                  title="KPI: Pendapatan"
                  weight={parsedConfig.weights.revenue}
                >
                  <ResultRow
                    label="Pencapaian"
                    value={formatPercent(result.revenueAchievement)}
                  />
                  <ResultRow
                    label="Skor Akhir"
                    value={formatNumber(result.revenueScore)}
                    className="font-bold"
                  />
                  <ResultRow
                    label="Skor Tertimbang"
                    value={formatNumber(result.revenueWeightedScore)}
                    className="-mx-2 rounded !border-none bg-blue-50 px-2 font-bold"
                  />
                </KpiCard>
                <KpiCard
                  title="KPI: Anggaran"
                  weight={parsedConfig.weights.budget}
                >
                  <ResultRow
                    label="Penggunaan"
                    value={formatPercent(result.budgetUsage)}
                  />
                  <ResultRow
                    label="Skor Akhir"
                    value={formatNumber(result.budgetScore)}
                    className="font-bold"
                  />
                  <ResultRow
                    label="Skor Tertimbang"
                    value={formatNumber(result.budgetWeightedScore)}
                    className="-mx-2 rounded !border-none bg-blue-50 px-2 font-bold"
                  />
                </KpiCard>
              </div>
            )
          ) : (
            <Card className="text-center text-slate-500">
              Masukkan data kinerja untuk melihat hasil perhitungan bonus.
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default Calculator;
