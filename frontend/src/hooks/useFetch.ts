import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';

interface FetchState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useFetch<T>(url: string, params?: Record<string, string>): FetchState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const queryString = params ? '?' + new URLSearchParams(params).toString() : '';
      const { data: res } = await api.get(`${url}${queryString}`);
      setData(res.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  }, [url, JSON.stringify(params)]);

  useEffect(() => { fetchData(); }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}

export function usePagination<T>(url: string, initialParams?: Record<string, string>) {
  const [items, setItems] = useState<T[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const limit = 15;

  const fetch = useCallback(async (params?: Record<string, string>) => {
    setLoading(true);
    try {
      const query = new URLSearchParams({ page: String(page), limit: String(limit), ...initialParams, ...params });
      const { data } = await api.get(`${url}?${query}`);
      setItems(data.data);
      setTotal(data.pagination?.total || 0);
    } finally {
      setLoading(false);
    }
  }, [url, page]);

  useEffect(() => { fetch(); }, [fetch]);

  return { items, total, page, setPage, loading, refetch: fetch, totalPages: Math.ceil(total / limit) };
}
