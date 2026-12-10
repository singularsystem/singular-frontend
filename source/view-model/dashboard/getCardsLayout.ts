export interface CardsLayout {
  gridClass: string;
  wideClass: string;
  lastCardSpanClass?: string;
}

const BASELINE_5: CardsLayout = {
  gridClass: 'grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5',
  wideClass:
    'sm:col-span-2 md:col-span-3 lg:col-span-5 bg-white rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-100 relative overflow-hidden group hover:shadow-[0_12px_40px_rgb(0,0,0,0.15)] transition-all duration-300',
};

const BASELINE_3: CardsLayout = {
  gridClass: 'grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3',
  wideClass:
    'sm:col-span-2 md:col-span-3 lg:col-span-3 bg-white rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-100 relative overflow-hidden group hover:shadow-[0_12px_40px_rgb(0,0,0,0.15)] transition-all duration-300',
};

const GRID: Record<3 | 4 | 5, string> = {
  3: 'grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3',
  4: 'grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
  5: 'grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5',
};

const WIDE: Record<3 | 4 | 5, string> = {
  3: 'sm:col-span-2 md:col-span-3 lg:col-span-3 bg-white rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-100 relative overflow-hidden group hover:shadow-[0_12px_40px_rgb(0,0,0,0.15)] transition-all duration-300',
  4: 'sm:col-span-2 md:col-span-3 lg:col-span-4 bg-white rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-100 relative overflow-hidden group hover:shadow-[0_12px_40px_rgb(0,0,0,0.15)] transition-all duration-300',
  5: 'sm:col-span-2 md:col-span-3 lg:col-span-5 bg-white rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-100 relative overflow-hidden group hover:shadow-[0_12px_40px_rgb(0,0,0,0.15)] transition-all duration-300',
};

const SPAN: Record<number, string> = {
  2: 'lg:col-span-2',
  3: 'lg:col-span-3',
  4: 'lg:col-span-4',
};

export function getCardsLayout(opts: {
  visibleCount: number;
  baselineSet: boolean;
  comparativo: boolean;
}): CardsLayout {
  const { visibleCount, baselineSet, comparativo } = opts;

  if (baselineSet) {
    return comparativo ? BASELINE_5 : BASELINE_3;
  }

  const cols: 3 | 4 | 5 =
    visibleCount % 5 === 0
      ? 5
      : visibleCount % 4 === 0
        ? 4
        : visibleCount % 3 === 0
          ? 3
          : 4;

  const remainder = visibleCount % cols;

  return {
    gridClass: GRID[cols],
    wideClass: WIDE[cols],
    lastCardSpanClass: remainder ? SPAN[cols - remainder + 1] : undefined,
  };
}
