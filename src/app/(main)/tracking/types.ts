import { PlatformAmount } from "../home/types";

export interface FilterValues {
  platform_id: number | null;
  start_date: string;
  end_date: string;
}

interface TrackingItem {
  total_amount: number;
  remaining_amount: number;
  total_request_amount: number;
  platform_amounts: PlatformAmount[];
  monthly_amounts: MonthlyAmounts[];
}

export interface SpendingItem {
  username: string;
  total_budget: number;
  platforms: {
    platform_name: string;
    total_amount: number;
  }[];
}

interface MonthlyAmounts {
  month: string;
  month_name: string;
  total_amount: number;
}

export interface SpendingResponse {
  data: SpendingItem[];
}

export interface TrackingResponse {
  data: TrackingItem;
}