export interface TicketCategoryData {
  title: string;
}

export interface TicketCategoryResponse {
  id: number;
  title: string;
}

export interface PayloadTicketCategoryPagination {
  page: number;
  page_size: number;
  search?: string;
}
