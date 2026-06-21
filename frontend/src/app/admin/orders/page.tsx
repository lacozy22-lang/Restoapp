'use client';
import { useState, useEffect } from 'react';
import { Search, ChevronDown, Eye, Loader2 } from 'lucide-react';
import api, { formatRupiah, formatDate } from '@/lib/api';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';

const statuses = [
  { value: '', label: 'Semua Status' },
  { value: 'PENDING', label: 'Menunggu' },
  { value: 'PROCESSING', label: 'Diproses' },
  { value: 'COMPLETED', label: 'Selesai' },
  { value: 'CANCELLED', label: 'Dibatalkan' },
];

const statusConfig: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  PROCESSING: 'bg-blue-100 text-blue-700',
  COMPLETED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any>(null);
  const [updating, setUpdating] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '15' });
      if (statusFilter) params.set('status', statusFilter);
      if (search) params.set('search', search);
      const { data } = await api.get(`/orders?${params}`);
      setOrders(data.data);
      setTotal(data.pagination.total);
    } catch { toast.error('Gagal memuat pesanan'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchOrders(); }, [page, statusFilter, search]);

  const updateStatus = async (id: string, status: string) => {
    setUpdating(id);
    try {
      await api.patch(`/orders/${id}/status`, { status });
      toast.success('Status diperbarui');
      fetchOrders();
      if (selected?.id === id) setSelected({ ...selected, status });
    } catch { toast.error('Gagal memperbarui status'); }
    finally { setUpdating('') ; }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-dark-900">Manajemen Pesanan</h1>
          <p className="text-gray-500 text-sm mt-1">Total {total} pesanan</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 shadow-card flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="input-field pl-10 py-2.5" placeholder="Cari nomor order / nama..." />
        </div>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="input-field py-2.5 w-auto pr-8">
          {statuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['No. Order', 'Pelanggan', 'Tipe', 'Total', 'Pembayaran', 'Status', 'Waktu', 'Aksi'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr><td colSpan={8} className="px-4 py-12 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto text-brand-500" /></td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-12 text-center text-gray-400">Tidak ada pesanan</td></tr>
              ) : orders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs font-medium text-brand-600">{order.orderNumber}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-dark-900">{order.customerName}</div>
                    <div className="text-xs text-gray-400">{order.customerPhone}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-600 text-xs">{order.orderType}</td>
                  <td className="px-4 py-3 font-semibold text-dark-900">{formatRupiah(Number(order.total))}</td>
                  <td className="px-4 py-3">
                    <span className={clsx('text-xs px-2 py-1 rounded-full font-medium', order.paymentStatus === 'PAID' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600')}>
                      {order.paymentStatus === 'PAID' ? 'Lunas' : 'Belum Bayar'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="relative inline-block">
                      <select
                        value={order.status}
                        onChange={(e) => updateStatus(order.id, e.target.value)}
                        disabled={updating === order.id}
                        className={clsx('text-xs font-medium px-2.5 py-1.5 rounded-full border-0 appearance-none pr-7 cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-400', statusConfig[order.status])}
                      >
                        {statuses.filter((s) => s.value).map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                      </select>
                      {updating === order.id ? <Loader2 className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 animate-spin" /> : <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 pointer-events-none" />}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400">{formatDate(order.createdAt)}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => setSelected(order)} className="p-1.5 rounded-lg hover:bg-brand-50 text-brand-500 transition-colors">
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        {total > 15 && (
          <div className="p-4 border-t border-gray-100 flex items-center justify-between">
            <span className="text-sm text-gray-500">Halaman {page} dari {Math.ceil(total / 15)}</span>
            <div className="flex gap-2">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50">Sebelumnya</button>
              <button disabled={page >= Math.ceil(total / 15)} onClick={() => setPage(p => p + 1)} className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50">Berikutnya</button>
            </div>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold text-lg">Detail Pesanan</h2>
              <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 text-xl">×</button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">No. Order</span><span className="font-mono font-medium text-brand-600">{selected.orderNumber}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Pelanggan</span><span className="font-medium">{selected.customerName}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Telepon</span><span>{selected.customerPhone}</span></div>
              {selected.deliveryAddress && <div className="flex justify-between"><span className="text-gray-500">Alamat</span><span className="text-right max-w-xs">{selected.deliveryAddress}</span></div>}
              <div className="flex justify-between"><span className="text-gray-500">Jenis</span><span>{selected.orderType}</span></div>
              <div className="border-t border-gray-100 pt-3 mt-3">
                <div className="font-medium mb-2">Item Pesanan:</div>
                {selected.items?.map((item: any) => (
                  <div key={item.id} className="flex justify-between py-1.5">
                    <span className="text-gray-700">{item.menu?.name} × {item.quantity}</span>
                    <span className="font-medium">{formatRupiah(Number(item.subtotal))}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-100 pt-3">
                <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span>{formatRupiah(Number(selected.subtotal))}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Ongkir</span><span>{formatRupiah(Number(selected.deliveryFee))}</span></div>
                <div className="flex justify-between font-bold text-base mt-1"><span>Total</span><span className="text-brand-600">{formatRupiah(Number(selected.total))}</span></div>
              </div>
              {selected.notes && <div className="bg-cream-50 rounded-xl p-3 text-gray-600"><span className="font-medium">Catatan: </span>{selected.notes}</div>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
