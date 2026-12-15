import { useCallback, useEffect, useRef, useState } from 'react';
import { activityApi } from '../api';
import { EMPTY_SUMMARY } from '../constants';
import useDebounce from './useDebounce.js';

/** Memuat daftar kunjungan dari API setiap kali filter atau pengurutan berubah. */
export default function useActivities(filters, { sortBy, order }) {
  const query = useDebounce(filters);
  const [state, setState] = useState({ data: [], summary: EMPTY_SUMMARY, loading: true, error: '' });
  const latest = useRef(0);

  const rangeInvalid = Boolean(query.from && query.to && query.from > query.to);

  const load = useCallback(async () => {
    if (rangeInvalid) return;
    const id = ++latest.current; // respons lama diabaikan bila filter berubah cepat
    setState((s) => ({ ...s, loading: true, error: '' }));
    try {
      const { data, summary } = await activityApi.list({ ...query, sortBy, order });
      if (id === latest.current) setState({ data, summary, loading: false, error: '' });
    } catch (err) {
      if (id === latest.current) setState((s) => ({ ...s, loading: false, error: err.message }));
    }
  }, [query, sortBy, order, rangeInvalid]);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, rangeInvalid, reload: load };
}
