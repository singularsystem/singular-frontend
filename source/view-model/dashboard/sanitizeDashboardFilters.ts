import type { DashBoardFilters } from '@/lib/constants';
import type { DashboardVisibility } from '@/source/model/entities/dashboard/DashboardVisibility';

export function sanitizeDashboardFilters(
  filters: DashBoardFilters,
  visibility: Pick<DashboardVisibility, 'sendGeographicFilters'>,
): DashBoardFilters {
  if (visibility.sendGeographicFilters) {
    return filters;
  }

  return {
    ...filters,
    state: undefined,
    city: undefined,
    schoolID: undefined,
  };
}
