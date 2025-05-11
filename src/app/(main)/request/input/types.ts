export interface BudgetFormValues {
  title: string;
  description: string;
  campaign_id: number;
  platform_id: number;
  campaign_start_date: string;
  campaign_end_date: string;
  amount: number;
  target_audience: string;
  urgent_flag: boolean;
}