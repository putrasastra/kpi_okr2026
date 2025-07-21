import type { CalculationResult, Config, PerformanceData } from "@/types/types";

export const calculateBonus = (
  config: Config,
  performance: PerformanceData,
): CalculationResult => {
  const p = {
    baseSalary: parseFloat(config.gajiPokok) || 0,
    maxBonusPercent: parseFloat(config.persenBonus) || 0,
    targetRevenue: parseFloat(config.targetPendapatan) || 0,
    targetRoas: parseFloat(config.targetRoas) || 0,
    targetBudget: parseFloat(config.targetAnggaran) || 0,
  };

  const { revenue, actualAdSpend } = performance;

  const emptyResult: CalculationResult = {
    revenueAchievement: 0,
    budgetUsage: 0,
    actualRoas: 0,
    roasBaseScore: 0,
    roasBoosterScore: 0,
    roasFinalScore: 0,
    revenueScore: 0,
    budgetScore: 0,
    roasWeightedScore: 0,
    revenueWeightedScore: 0,
    budgetWeightedScore: 0,
    totalWeightedScore: 0,
    performanceCategory: "N/A",
    bonusMultiplier: 0,
    maxBonusAmount: 0,
    finalBonusAmount: 0,
  };

  if (actualAdSpend <= 0) {
    return {
      ...emptyResult,
      error: "Anggaran Iklan harus lebih dari 0 untuk menghitung ROAS.",
    };
  }

  // Intermediate Calculations
  const revenueAchievement =
    p.targetRevenue > 0 ? revenue / p.targetRevenue : 0;
  const budgetUsage = p.targetBudget > 0 ? actualAdSpend / p.targetBudget : 0;
  const actualRoas = revenue / actualAdSpend;

  // --- DYNAMIC KPI Scoring ---

  // 1. ROAS Score (using roasConfig)
  const roasBaseScore =
    p.targetRoas > 0 ? (actualRoas / p.targetRoas) * 100 : 0;

  let roasBoosterScore = 0;
  if (revenueAchievement > 1) {
    const excessRevenuePercent = (revenueAchievement - 1) * 100;
    roasBoosterScore =
      Math.floor(excessRevenuePercent / 10) *
      (config.roasConfig.boosterPointsPer10Percent || 0);
    roasBoosterScore = Math.min(
      roasBoosterScore,
      config.roasConfig.boosterMaxPoints || 0,
    );
  }
  const roasFinalScore = Math.min(
    roasBaseScore + roasBoosterScore,
    config.roasConfig.maxScore || 130,
  );

  // 2. Revenue Score (using revenueTiers)
  // Tiers should be sorted descending by threshold
  const sortedRevenueTiers = [...config.revenueTiers].sort(
    (a, b) => b.threshold - a.threshold,
  );
  const revenueScore =
    sortedRevenueTiers.find(
      (tier) => revenueAchievement * 100 >= tier.threshold,
    )?.score || 0;

  // 3. Budget Score (using budgetTiers)
  // Tiers should be sorted ascending by threshold
  const sortedBudgetTiers = [...config.budgetTiers].sort(
    (a, b) => a.threshold - b.threshold,
  );
  const budgetScore =
    sortedBudgetTiers.find((tier) => budgetUsage * 100 <= tier.threshold)
      ?.score || 0;

  // Weighted Scores (using weights)
  const weights = {
    roas: (config.weights.roas || 0) / 100,
    revenue: (config.weights.revenue || 0) / 100,
    budget: (config.weights.budget || 0) / 100,
  };
  const roasWeightedScore = roasFinalScore * weights.roas;
  const revenueWeightedScore = revenueScore * weights.revenue;
  const budgetWeightedScore = budgetScore * weights.budget;
  const totalWeightedScore =
    roasWeightedScore + revenueWeightedScore + budgetWeightedScore;

  // Final Bonus Calculation (using performanceTiers)
  // Tiers should be sorted descending by threshold
  const sortedPerformanceTiers = [...config.performanceTiers].sort(
    (a, b) => b.threshold - a.threshold,
  );
  const perfTier = sortedPerformanceTiers.find(
    (tier) => totalWeightedScore >= tier.threshold,
  ) || { name: "Tidak Dapat Bonus", multiplier: 0 };

  const performanceCategory = perfTier.name;
  const bonusMultiplier = perfTier.multiplier;

  const maxBonusAmount = p.baseSalary * (p.maxBonusPercent / 100);
  const finalBonusAmount = maxBonusAmount * bonusMultiplier;

  return {
    revenueAchievement,
    budgetUsage,
    actualRoas,
    roasBaseScore,
    roasBoosterScore,
    roasFinalScore,
    revenueScore,
    budgetScore,
    roasWeightedScore,
    revenueWeightedScore,
    budgetWeightedScore,
    totalWeightedScore,
    performanceCategory,
    bonusMultiplier,
    maxBonusAmount,
    finalBonusAmount,
  };
};
