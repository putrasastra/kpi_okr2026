export interface BudgetFormValues {
  id: number | undefined | null;
  name: string;
  description: string;
  total_amount: number;
  is_active: boolean;
}
