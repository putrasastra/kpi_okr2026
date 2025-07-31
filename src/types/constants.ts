import type { Config } from "@/types/types";

export const DEFAULT_CONFIG: Config = {
  gajiPokok: "6000000",
  persenBonus: "40",
  targetPendapatan: "300000000",
  targetRoas: "4",
  targetAnggaran: "50000000",

  weights: {
    roas: 50,
    revenue: 30,
    budget: 20,
  },

  roasConfig: {
    maxScore: 130,
    boosterPointsPer10Percent: 5,
    boosterMaxPoints: 20,
  },

  revenueTiers: [
    { threshold: 120, score: 120 },
    { threshold: 101, score: 100 },
    { threshold: 90, score: 80 },
    { threshold: 0, score: 0 },
  ],

  // Note: For budget, lower threshold is better
  budgetTiers: [
    { threshold: 80, score: 120 }, // Usage <= 80%
    { threshold: 95, score: 100 }, // Usage <= 95%
    { threshold: 100, score: 80 }, // Usage <= 100%
    { threshold: 101, score: 0 }, // Usage > 100%
  ],

  performanceTiers: [
    { threshold: 105, name: "Luar Biasa", multiplier: 1.25 },
    { threshold: 90, name: "Melebihi Target", multiplier: 1.0 },
    { threshold: 80, name: "Target Tercapai", multiplier: 0.75 },
    { threshold: 50, name: "Perlu Peningkatan", multiplier: 0.25 },
    { threshold: 0, name: "Tidak Dapat Bonus", multiplier: 0 },
  ],
};

export const CONFIG_STORAGE_KEY = "advertiserConfig";
