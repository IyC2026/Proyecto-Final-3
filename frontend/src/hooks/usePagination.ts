import { useEffect, useState } from 'react';

export interface PaginationState<T> {
  items: T[];
  currentPage: number;
  totalPages: number;
  setPage: (page: number) => void;
}

export function usePagination<T>(items: readonly T[], pageSize: number): PaginationState<T> {
  const [page, setPage] = useState(1);
  const totalPages = Math.ceil(items.length / pageSize);
  const currentPage = Math.min(page, Math.max(totalPages, 1));
  const start = (currentPage - 1) * pageSize;
  const visibleItems = items.slice(start, start + pageSize);

  useEffect(() => {
    if (page !== currentPage) {
      setPage(currentPage);
    }
  }, [currentPage, page]);

  return {
    items: visibleItems,
    currentPage,
    totalPages,
    setPage,
  };
}
