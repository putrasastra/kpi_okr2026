export interface ScoreTier {
  threshold: number; // e.g., for revenue 120 (%), for budget 80 (%)
  score: number; // e.g., 120
}

export interface RoasConfig {
  maxScore: number;
  boosterPointsPer10Percent: number;
  boosterMaxPoints: number;
}

export interface KpiWeights {
  roas: number;
  revenue: number;
  budget: number;
}

export interface PerformanceCategory {
  threshold: number; // e.g., 105
  name: string; // e.g., "Luar Biasa"
  multiplier: number; // e.g., 1.25
}

export interface Config {
  id?: string;
  name?: string;
  gajiPokok: string;
  persenBonus: string;
  targetPendapatan: string;
  targetRoas: string;
  targetAnggaran: string;

  // New dynamic configuration
  weights: KpiWeights;
  roasConfig: RoasConfig;
  revenueTiers: ScoreTier[];
  budgetTiers: ScoreTier[];
  performanceTiers: PerformanceCategory[];
  createdAt?: string;
  updatedAt?: string;
}

export interface PerformanceData {
  revenue: number;
  actualAdSpend: number;
}

export interface CalculationResult {
  revenueAchievement: number;
  budgetUsage: number;
  actualRoas: number;

  roasBaseScore: number;
  roasBoosterScore: number;
  roasFinalScore: number;

  revenueScore: number;
  budgetScore: number;

  roasWeightedScore: number;
  revenueWeightedScore: number;
  budgetWeightedScore: number;

  totalWeightedScore: number;
  performanceCategory: string;
  bonusMultiplier: number;
  maxBonusAmount: number;
  finalBonusAmount: number;

  error?: string;
}
