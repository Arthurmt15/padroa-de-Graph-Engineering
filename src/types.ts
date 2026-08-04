export type Properties = Record<string, unknown>;

export interface Node {
  id: string;
  label: string;
  properties: Properties;
}

export interface Edge {
  id: string;
  source: string;
  target: string;
  label: string;
  properties: Properties;
}

export interface Paginated<T> {
  data: T[];
  total: number;
  limit: number;
  offset: number;
}
