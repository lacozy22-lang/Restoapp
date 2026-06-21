'use client';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle, ShoppingBag, Home, MessageCircle, Loader2 } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import api, { formatRupiah } from '@/lib/api';

export default function OrderSuccessPage() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get('order');
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (orderNumber) {
      api.get(`/orders/track/${orderNumber}`)
        .then(({ data }) => setOrder(data.data))
        .catch(() => {})
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [orderNumber]);

  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '6281234567890';
  const waMessage = encodeURIComponent(`Halo, saya baru saja memesan dengan nomor ${orderNumber}. Mohon konfirmasinya. Terima kasih!`);

  return (
    <>
      <Navbar />
      <main className="pt-20 min-h-screen bg-cream-50">
        <div className="container-custom py-16">
          <div className="max-w-lg mx-auto text-center">
            {loading ? (
              <Loader2 className="w-12 h-12 animate-spin text-brand-500 mx-auto" />
            ) : (
              <div className="card p-10 animate-fade-up">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="w-10 h-10 text-green-500" />
                </div>
                <h1 className="font-display text-3xl font-bold text-dark-900 mb-2">Pesanan Berhasil!</h1>
                <p className="text-gray-500 mb-6">Terima kasih! Pesanan Anda sedang kami proses.</p>

                {order && (
                  <div className="bg-cream-50 rounded-2xl p-5 text-left mb-6 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">No. Pesanan</span>
                      <span className="font-mono font-bold text-brand-600">{order.orderNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Total Pembayaran</span>
                      <span className="font-bold text-dark-900">{formatRupiah(Number(order.total))}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Status</span>
                      <span className="font-medium text-yellow-600">Menunggu Proses</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Metode</span>
                      <span className="text-dark-700">{order.orderType === 'DELIVERY' ? '🛵 Delivery' : order.orderType === 'PICKUP' ? '🏃 Ambil Sendiri' : '🍽️ Makan di Tempat'}</span>
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <a href={`https://wa.me/${whatsapp}?text=${waMessage}`} target="_blank" rel="noopener"
                    className="flex items-center justify-center gap-2 w-full py-3 bg-green-500 hover:bg-green-600 text-white font-medium rounded-xl transition-colors">
                    <MessageCircle className="w-5 h-5" />
                    Konfirmasi via WhatsApp
                  </a>
                  <Link href="/menu" className="btn-secondary w-full justify-center">
                    <ShoppingBag className="w-4 h-4" />
                    Pesan Lagi
                  </Link>
                  <Link href="/" className="btn-ghost w-full justify-center py-2">
                    <Home className="w-4 h-4" />
                    Kembali ke Beranda
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
