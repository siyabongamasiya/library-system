export type SortOrder = 'asc' | 'desc';

export interface PaginationQuery {
  page: number;
  pageSize: number;
}

export interface PageMeta extends PaginationQuery {
  total: number;
  totalPages: number;
}

export const parseIntParam = (value: unknown): number | undefined => {
  if (typeof value === 'string' && value.trim() !== '' && !Number.isNaN(Number(value))) {
    return Number(value);
  }
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  return undefined;
};

export const parseSort = (sortBy: unknown, sortOrder: unknown, allowed: string[], defField: string = 'id'): { by: string; order: SortOrder } => {
  const by = typeof sortBy === 'string' && allowed.includes(sortBy) ? sortBy : defField;
  const order = sortOrder === 'desc' ? 'desc' : 'asc';
  return { by, order };
};

export const parsePagination = (pageRaw: unknown, pageSizeRaw: unknown, defPage = 1, defPageSize = 10): PaginationQuery => {
  const page = Math.max(1, parseIntParam(pageRaw) ?? defPage);
  const pageSize = Math.max(1, Math.min(100, parseIntParam(pageSizeRaw) ?? defPageSize));
  return { page, pageSize };
};

export const paginate = <T>(items: T[], { page, pageSize }: PaginationQuery): { data: T[]; meta: PageMeta } => {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;
  const data = items.slice(start, start + pageSize);
  return { data, meta: { page: safePage, pageSize, total, totalPages } };
};
