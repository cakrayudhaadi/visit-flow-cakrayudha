import { useCallback, useEffect, useRef, useState } from 'react';
import { entityApi } from '../api';
import useDebounce from './useDebounce.js';

/**
 * Memuat pilihan entitas. Set `enabled` ke false untuk menunda pemuatan.
 * Parameter dibaca sebagai nilai primitif (bukan objek) agar render ulang
 * tidak memicu pemuatan ulang.
 */
export default function useEntities({ segment = '', search = '', sortBy = '', order = '' } = {}, enabled = true) {
  const debouncedSearch = useDebounce(search);
  const [state, setState] = useState({ entities: [], loading: enabled, error: '' });
  const latest = useRef(0);

  const load = useCallback(async () => {
    if (!enabled) return setState({ entities: [], loading: false, error: '' });
    const id = ++latest.current;
    setState((s) => ({ ...s, loading: true, error: '' }));
    try {
      const { data } = await entityApi.list({ segment, search: debouncedSearch, sortBy, order });
      if (id === latest.current) setState({ entities: data, loading: false, error: '' });
    } catch (err) {
      if (id === latest.current) setState({ entities: [], loading: false, error: err.message });
    }
  }, [segment, debouncedSearch, sortBy, order, enabled]);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, reload: load };
}
