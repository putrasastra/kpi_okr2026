export type PaginationProps = {
  currentPage: number;
  totalPages: number;
  totalData: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
};