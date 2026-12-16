import type { EntrenamientoRealizado } from '../types/domain';
import { agruparHistorial, type AgrupacionHistorial } from '../utils/historialGrouping';
import { usePagination } from './usePagination';

export function useGroupedHistoryPagination(
  historial: EntrenamientoRealizado[],
  agrupacion: AgrupacionHistorial,
  pageSize: number,
) {
  const groupedHistory = agruparHistorial(historial, agrupacion);
  const sessionsForPaging = groupedHistory.flatMap((group) => group.sesiones);
  const pagination = usePagination(sessionsForPaging, pageSize);
  const visibleGroups = agruparHistorial(pagination.items, agrupacion);
  const sessionsPerGroup = new Map(
    groupedHistory.map((group) => [group.key, group.sesiones.length]),
  );

  return {
    visibleGroups,
    sessionsPerGroup,
    totalItems: sessionsForPaging.length,
    pagination,
  };
}
