'use client';
import { useState, useEffect } from 'react';
import { CalendarCheck, Users, Phone, Clock, Search, ChevronDown, Loader2 } from 'lucide-react';
import api, { formatDate } from '@/lib/api';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';

const statusConfig: Record<string, { label: string; className: string }> = {
  PENDING: { label: 'Menunggu', className: 'bg-yellow-100 text-yellow-700' },
  CONFIRMED: { label: 'Dikonfirmasi', className: 'bg-green-100 text-green-700' },
  CANCELLED: { label: 'Dibatalkan', className: 'bg-red-100 text-red-700' },
  COMPLETED: { label: 'Selesai', className: 'bg-gray-100 text-gray-600' },
};

export default function AdminReservationsPage() {
  const [reservations, setReservations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [updating, setUpdating] = useState('');

  const fetchReservations = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '15' });
      if (statusFilter) params.set('status', statusFilter);
      const { data } = await api.get(`/reservations?${params}`);
      setReservations(data.data);
      setTotal(data.pagination.total);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchReservations(); }, [page, statusFilter]);

  const updateStatus = async (id: string, status: string) => {
    setUpdating(id);
    try {
      await api.patch(`/reservations/${id}/status`, { status });
      toast.success('Status reservasi diperbarui');
      fetchReservations();
    } catch { toast.error('Gagal memperbarui status'); }
    finally { setUpdating(''); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-dark-900">Manajemen Reservasi</h1>
          <p className="text-gray-500 text-sm mt-1">Total {total} reservasi</p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Object.entries(statusConfig).map(([key, cfg]) => {
          const count = reservations.filter((r) => r.status === key).length;
          return (
            <div key={key} className="bg-white rounded-2xl p-4 shadow-card">
              <div className="text-2xl font-bold text-dark-900">{count}</div>
              <span className={clsx('text-xs px-2 py-0.5 rounded-full font-medium mt-1 inline-block', cfg.className)}>{cfg.label}</span>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 shadow-card flex flex-wrap gap-3">
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="input-field py-2.5 w-auto">
          <option value="">Semua Status</option>
          {Object.entries(statusConfig).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>

      {/* Cards grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-48 bg-white rounded-2xl animate-pulse shadow-card" />)}
        </div>
      ) : reservations.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center shadow-card">
          <CalendarCheck className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">Belum ada reservasi</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reservations.map((res) => {
            const status = statusConfig[res.status];
            return (
              <div key={res.id} className="bg-white rounded-2xl p-5 shadow-card hover:shadow-card-hover transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-dark-900">{res.customerName}</h3>
                    <div className="flex items-center gap-1.5 text-gray-500 text-sm mt-0.5">
                      <Phone className="w-3.5 h-3.5" />
                      {res.customerPhone}
                    </div>
                  </div>
                  <span className={clsx('text-xs px-2.5 py-1 rounded-full font-medium', status.className)}>{status.label}</span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2 text-gray-600">
                    <CalendarCheck className="w-4 h-4 text-brand-400" />
                    {formatDate(res.date)}
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Clock className="w-4 h-4 text-brand-400" />
                    {res.time} WIB
                  </div>
                  <div className="flex items-center gap-2 text-gray-600 col-span-2">
                    <Users className="w-4 h-4 text-brand-400" />
                    {res.guests} tamu
                    {res.tableNumber && <span className="ml-2 bg-brand-50 text-brand-600 px-2 py-0.5 rounded-lg text-xs">Meja {res.tableNumber}</span>}
                  </div>
                </div>
                {res.notes && <p className="text-xs text-gray-400 mt-3 bg-gray-50 rounded-lg p-2 italic">"{res.notes}"</p>}
                <div className="flex gap-2 mt-4">
                  {res.status === 'PENDING' && (
                    <button onClick={() => updateStatus(res.id, 'CONFIRMED')} disabled={updating === res.id}
                      className="flex-1 py-2 text-xs font-medium bg-green-500 hover:bg-green-600 text-white rounded-xl transition-colors">
                      {updating === res.id ? <Loader2 className="w-3.5 h-3.5 animate-spin mx-auto" /> : 'Konfirmasi'}
                    </button>
                  )}
                  {res.status === 'CONFIRMED' && (
                    <button onClick={() => updateStatus(res.id, 'COMPLETED')} disabled={updating === res.id}
                      className="flex-1 py-2 text-xs font-medium bg-gray-500 hover:bg-gray-600 text-white rounded-xl transition-colors">
                      Selesai
                    </button>
                  )}
                  {(res.status === 'PENDING' || res.status === 'CONFIRMED') && (
                    <button onClick={() => updateStatus(res.id, 'CANCELLED')} disabled={updating === res.id}
                      className="flex-1 py-2 text-xs font-medium bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-colors">
                      Batalkan
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
