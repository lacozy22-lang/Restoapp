'use client';
import { useEffect, useState } from 'react';
import { ShoppingBag, CalendarCheck, TrendingUp, UtensilsCrossed, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import api, { formatRupiah, formatDate } from '@/lib/api';
import { clsx } from 'clsx';

const statusConfig: Record<string, { label: string; className: string; icon: any }> = {
  PENDING:    { label: 'Menunggu', className: 'bg-yellow-100 text-yellow-700', icon: Clock },
  PROCESSING: { label: 'Diproses', className: 'bg-blue-100 text-blue-700', icon: AlertCircle },
  COMPLETED:  { label: 'Selesai', className: 'bg-green-100 text-green-700', icon: CheckCircle },
  CANCELLED:  { label: 'Dibatalkan', className: 'bg-red-100 text-red-700', icon: XCircle },
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/stats').then(({ data }) => setStats(data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-32 bg-gray-200 rounded-2xl" />)}
      </div>
    </div>
  );

  const statCards = [
    { label: 'Pesanan Hari Ini', value: stats?.stats.ordersToday, icon: ShoppingBag, color: 'bg-brand-500', sub: 'orders' },
    { label: 'Pendapatan Bulan Ini', value: formatRupiah(stats?.stats.revenueMonth || 0), icon: TrendingUp, color: 'bg-green-500', sub: 'revenue' },
    { label: 'Reservasi Pending', value: stats?.stats.pendingReservations, icon: CalendarCheck, color: 'bg-blue-500', sub: 'reservations' },
    { label: 'Total Menu Aktif', value: stats?.stats.totalMenus, icon: UtensilsCrossed, color: 'bg-purple-500', sub: 'menus' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-dark-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Selamat datang kembali! Berikut ringkasan aktivitas restoran Anda.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card) => (
          <div key={card.label} className="bg-white rounded-2xl p-5 shadow-card">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">{card.label}</p>
                <p className="font-bold text-2xl text-dark-900 mt-2">{card.value ?? 0}</p>
              </div>
              <div className={clsx('w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0', card.color)}>
                <card.icon className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-white rounded-2xl shadow-card">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-dark-900">Pesanan Terbaru</h2>
            <a href="/admin/orders" className="text-sm text-brand-500 hover:text-brand-600">Lihat Semua →</a>
          </div>
          <div className="divide-y divide-gray-50">
            {stats?.recentOrders?.length === 0 ? (
              <div className="p-8 text-center text-gray-400 text-sm">Belum ada pesanan</div>
            ) : (
              stats?.recentOrders?.map((order: any) => {
                const status = statusConfig[order.status];
                const Icon = status?.icon || Clock;
                return (
                  <div key={order.id} className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 transition-colors">
                    <div className={clsx('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0', status?.className || 'bg-gray-100')}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-dark-900 truncate">{order.customerName}</div>
                      <div className="text-xs text-gray-500 truncate">{order.orderNumber}</div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-sm font-semibold text-dark-900">{formatRupiah(Number(order.total))}</div>
                      <span className={clsx('text-xs px-2 py-0.5 rounded-full font-medium', status?.className)}>{status?.label}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Order Status Distribution */}
        <div className="bg-white rounded-2xl shadow-card">
          <div className="p-5 border-b border-gray-100">
            <h2 className="font-semibold text-dark-900">Status Pesanan</h2>
          </div>
          <div className="p-5 space-y-4">
            {stats?.ordersByStatus?.map((item: any) => {
              const status = statusConfig[item.status];
              const total = stats.ordersByStatus.reduce((s: number, i: any) => s + i._count.id, 0);
              const pct = total > 0 ? Math.round((item._count.id / total) * 100) : 0;
              return (
                <div key={item.status}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className={clsx('font-medium px-2 py-0.5 rounded-full text-xs', status?.className)}>{status?.label || item.status}</span>
                    <span className="text-gray-500">{item._count.id} pesanan ({pct}%)</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-brand-500 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
            {(!stats?.ordersByStatus || stats.ordersByStatus.length === 0) && (
              <div className="text-center text-gray-400 text-sm py-8">Belum ada data pesanan</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
