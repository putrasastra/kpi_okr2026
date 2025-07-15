export interface ExpeditionDetail {
  id: number;
  name: string;
  expedition_group_id: number;
}

export interface Expedition {
  id: number;
  name: string;
  details: ExpeditionDetail[];
}

export interface ExpeditionListResponse {
  data: Expedition[];
  error: any;
}
