export interface TicketData {
  title: string;
}

export interface TicketResponse {
  id: number;
  title: string;
}

export interface PayloadTicketPagination {
  page?: number;
  limit?: number;
  order: string;
  sortBy: string;
  search?: string;
  status?: number[];
  expeditions?: number[];
  last_message_by_role?: string[];
  start_date?: string;
  end_date?: string;
}
