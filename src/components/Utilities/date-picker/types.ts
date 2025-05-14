export interface BudgetFormValues {
  start_date: string;
  end_date: string;
  [key: string]: any;
}

export interface DateRangeItem {
  startDate: Date;
  endDate: Date;
  key: string;
}

export interface DatePickerProps {
  start_date: string;
  end_date: string;
  appenToBody?: boolean;
  initialStartDate: Date;
  initialEndDate: Date;
}

export interface RangeData {
  startDate: Date;
  endDate: Date;
}