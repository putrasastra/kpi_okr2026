export interface TicketData {
  title: string;
}

export interface TicketResponse {
  id: number;
  title: string;
}

export interface PayloadTicketPagination {
  page: number;
  limit: number;
  order: string;
  sortBy: string;
  search?: string;
}
