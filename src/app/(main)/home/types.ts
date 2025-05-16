
export interface PlatformAmount {
  platform_name: string;
  total_amount: number;
}

export interface Request {
  id: string;
  title: string;
  description: string;
  campaign_start_date: string;
  campaign_end_date: string;
  created_by: string;
  status: string;
}

export interface DashboardData {
  total_budget: number;
  total_request_amount: number;
  total_pending_request_amount: number;
  remaining_amount: number;
  platform_amounts: PlatformAmount[];
  requests?: Request[];
}

export interface DashboardResponse {
  status: boolean;
  message: string;
  data: DashboardData;
}