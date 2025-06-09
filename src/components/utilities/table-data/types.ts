export interface Column {
  header: string;
  accessor: string;
  cell?: (item: any) => React.ReactNode;
}

export interface DataTableProps {
  data: any[] | undefined;
  columns: Column[];
  isPending?: boolean;
  isError?: boolean;
  refetch?: () => void;
  showNumbering?: boolean;
  currentPage?: number;
  pageSize?: number;
  onRowClick?: (item: any) => void;
}
