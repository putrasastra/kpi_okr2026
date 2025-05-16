export interface InputBudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: BudgetFormValues) => void;
  initialValues?: BudgetFormValues;
  isEdit?: boolean;
}

export interface BudgetFormValues {
  id?: number | null;
  name: string;
  description: string;
  total_amount: number;
  is_active: boolean;
}
