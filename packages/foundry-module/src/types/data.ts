export interface DataFilter {
  [key: string]: unknown;
}

export interface SortSpec {
  field: string;
  order: 'asc' | 'desc';
}

export interface DataQuery {
  filter?: DataFilter;
  pagination?: {
    offset: number;
    limit: number;
  };
  fields?: string[];
  sort?: SortSpec[];
}

export interface DataResult<T> {
  data: T[];
  total: number;
  hasMore: boolean;
}

export interface SerializeOptions {
  fields?: string[];
  depth?: number;
  includeMeta?: boolean;
}

export interface ActorData {
  id: string;
  name: string;
  type: string;
  img?: string;
  system?: Record<string, unknown>;
  items?: Array<{
    id: string;
    name: string;
    type: string;
  }>;
  folder?: string;
  ownership?: Record<string, number>;
}

