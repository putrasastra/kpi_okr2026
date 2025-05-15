export 
interface RequestData {
  page: number;
  page_size: number;
}

export interface CreateBudgetRequest {
  title: string;
  description: string;
  campaign_id: number;
  amount: number;
  platform_id: number;
  campaign_start_date: string;
  campaign_end_date: string;
  target_audience: string;
  urgent_flag: boolean;
}

export interface UpdateStatusRequest {
  id: number;
  status: string;
  rejection_reason?: string | null;
}
