import { useCallback, useState } from 'react';

/** Menyimpan kolom dan arah pengurutan. Klik kolom yang sama membalik arah. */
export default function useSort(initial) {
  const [sort, setSort] = useState(initial);
  const toggle = useCallback(
    (field) =>
      setSort((s) => ({ sortBy: field, order: s.sortBy === field && s.order === 'asc' ? 'desc' : 'asc' })),
    []
  );
  return { sort, setSort, toggle };
}
