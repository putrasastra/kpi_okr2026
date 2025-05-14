export interface ParamsBudget {
  page_number: number;
  page_size: number;
}

export interface BudgetRequest {
  id?: number | null;
  name: string;
  description: string;
  total_amount: number;
  is_active: boolean;
}
