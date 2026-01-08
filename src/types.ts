export interface KpiConfig {
  id: number;
  platform: string;
  name: string;
  bobot: number;
  target: number;
  minTarget?: number | null;
  type: "higher_is_better" | "lower_is_better";
  isCurrency: boolean;
  isPercentage: boolean;
  specialCalc?: string | null;
  pointCapping: "uncapped" | "capped";
  description?: string;
}

export interface Employee {
  id: number;
  name: string;
  username?: string;
}

export interface BonusScheme {
  id: number;
  name: string;
  threshold: number;
  multiplier: number;
}

export interface KpiIndicator {
  id: number;
  uuid: string;
  name: string;
  threshold: number;
  color: string;
}

export interface HistoryEntry {
  id: number;
  employeeId: number;
  employeeName: string;
  date: string;
  totalPoints: number;
  bonus: number;
  results: CalculationResult;
  pdfDataUri?: string;
}

export interface ApprovalEntry {
  id: number;
  employeeId: number;
  employeeName: string;
  kpiMonthYear: string;
  pdfUrl: string;
  createdAt: string;
  requestPayload: {
    user_id: number;
    division_id: number;
    total_points: number;
    total_omset: number;
    bonus_amount: number;
    performance_level: string;
    pdf_url: string;
    history_date: string;
    details: {
      actual_value: number;
      point_earned: number;
      kpi_config_id: number;
    }[];
  };
}

export interface DivisionData {
  id: number;
  name: string;
  employees: Employee[];
  history: HistoryEntry[];
  pendingApprovals?: ApprovalEntry[];
  kpiConfigs: KpiConfig[];
  bonusSchemes: BonusScheme[];
  kpiIndicators: KpiIndicator[];
  bonusCalculationMethod: "OMSET_BASED" | "POINTS_BASED" | "NON_SALES";
}

export interface AppData {
  [key: string]: DivisionData;
}

export interface CalculationResult {
  grandTotalPoin: number;
  finalBonus: number;
  activeMultiplier: number;
  kpiIndicator: KpiIndicator | { name: string; color: string };
  omsetIndicator: BonusScheme | { name: string };
  totalOmsetRealisasi: number;
  totalOmsetTarget: number;
  details: KpiResultDetail[];
}

export interface KpiResultDetail {
  id: number;
  score: number;
  poin: number;
  realisasi: number;
}

export interface RealisasiInput {
  [key: number]: string;
}

export enum View {
  Calculator = "calculator",
  Dashboard = "dashboard",
  Approval = "approval",
  Admin = "admin",
  Management = "management",
  ActivityLog = "activity_log",
}

export type Theme = "light" | "dark";
