'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useCartStore } from '@/lib/cart-store';
import { formatRupiah } from '@/lib/api';
import api from '@/lib/api';
import { MapPin, User, Phone, Mail, CreditCard, Truck, Store, Loader2 } from 'lucide-react';

const schema = z.object({
  customerName: z.string().min(2, 'Nama minimal 2 karakter'),
  customerPhone: z.string().min(10, 'Nomor HP tidak valid').max(15),
  customerEmail: z.string().email('Email tidak valid').optional().or(z.literal('')),
  orderType: z.enum(['DELIVERY', 'PICKUP', 'DINE_IN']),
  deliveryAddress: z.string().optional(),
  paymentMethod: z.string().min(1, 'Pilih metode pembayaran'),
  notes: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

const paymentMethods = [
  { id: 'MIDTRANS', label: 'Midtrans', desc: 'Transfer, QRIS, e-Wallet', icon: '💳' },
  { id: 'XENDIT', label: 'Xendit Invoice', desc: 'Invoice online', icon: '🧾' },
  { id: 'COD', label: 'Bayar di Tempat', desc: 'Cash on Delivery', icon: '💵' },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { items, totalPrice, clearCart } = useCartStore();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { orderType: 'DELIVERY', paymentMethod: 'MIDTRANS' },
  });

  const orderType = watch('orderType');
  const subtotal = totalPrice();
  const deliveryFee = orderType === 'DELIVERY' ? 15000 : 0;
  const total = subtotal + deliveryFee;

  const onSubmit = async (data: FormData) => {
    if (items.length === 0) { toast.error('Keranjang kosong!'); return; }
    setLoading(true);
    try {
      const payload = {
        ...data,
        items: items.map((i) => ({ menuId: i.id, quantity: i.quantity, notes: i.notes })),
      };
      const { data: res } = await api.post('/orders', payload);
      const order = res.data;

      if (data.paymentMethod === 'MIDTRANS') {
        const { data: payment } = await api.post('/payments/midtrans/charge', { orderId: order.id });
        // Load Midtrans Snap
        if (typeof window !== 'undefined' && (window as any).snap) {
          (window as any).snap.pay(payment.data.token, {
            onSuccess: () => { clearCart(); router.push(`/order/success?order=${order.orderNumber}`); },
            onPending: () => { clearCart(); router.push(`/order/success?order=${order.orderNumber}`); },
            onError: () => toast.error('Pembayaran gagal'),
          });
        }
      } else if (data.paymentMethod === 'XENDIT') {
        const { data: payment } = await api.post('/payments/xendit/invoice', { orderId: order.id });
        window.location.href = payment.data.invoiceUrl;
      } else {
        clearCart();
        router.push(`/order/success?order=${order.orderNumber}`);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal membuat pesanan');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    router.push('/cart');
    return null;
  }

  return (
    <>
      <Navbar />
      <main className="pt-20 min-h-screen bg-cream-50">
        <div className="container-custom py-10">
          <h1 className="font-display text-3xl font-bold mb-8 text-dark-900">Checkout</h1>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                {/* Customer Info */}
                <div className="card p-6">
                  <h2 className="font-semibold text-lg mb-5 flex items-center gap-2"><User className="w-5 h-5 text-brand-500" />Informasi Pemesan</h2>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-dark-700 mb-1.5">Nama Lengkap *</label>
                      <input {...register('customerName')} className="input-field" placeholder="Budi Santoso" />
                      {errors.customerName && <p className="text-red-500 text-xs mt-1">{errors.customerName.message}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-dark-700 mb-1.5">Nomor HP *</label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input {...register('customerPhone')} className="input-field pl-10" placeholder="08123456789" />
                      </div>
                      {errors.customerPhone && <p className="text-red-500 text-xs mt-1">{errors.customerPhone.message}</p>}
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-dark-700 mb-1.5">Email (opsional)</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input {...register('customerEmail')} className="input-field pl-10" placeholder="email@contoh.com" />
                      </div>
                      {errors.customerEmail && <p className="text-red-500 text-xs mt-1">{errors.customerEmail.message}</p>}
                    </div>
                  </div>
                </div>

                {/* Order Type */}
                <div className="card p-6">
                  <h2 className="font-semibold text-lg mb-5 flex items-center gap-2"><Truck className="w-5 h-5 text-brand-500" />Jenis Pesanan</h2>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { value: 'DELIVERY', label: 'Delivery', icon: '🛵', desc: '+Rp 15.000' },
                      { value: 'PICKUP', label: 'Ambil Sendiri', icon: '🏃', desc: 'Gratis' },
                      { value: 'DINE_IN', label: 'Makan di Sini', icon: '🍽️', desc: 'Gratis' },
                    ].map((opt) => (
                      <label key={opt.value} className={`relative flex flex-col items-center gap-1 p-4 rounded-xl border-2 cursor-pointer transition-all ${orderType === opt.value ? 'border-brand-500 bg-brand-50' : 'border-cream-200 hover:border-brand-200'}`}>
                        <input type="radio" {...register('orderType')} value={opt.value} className="sr-only" />
                        <span className="text-2xl">{opt.icon}</span>
                        <span className="font-medium text-sm text-center">{opt.label}</span>
                        <span className="text-xs text-brand-600">{opt.desc}</span>
                      </label>
                    ))}
                  </div>
                  {orderType === 'DELIVERY' && (
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-dark-700 mb-1.5">Alamat Pengiriman *</label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                        <textarea {...register('deliveryAddress')} rows={3} className="input-field pl-10 resize-none" placeholder="Jl. Contoh No. 1, RT/RW, Kelurahan, Kecamatan, Kota" />
                      </div>
                    </div>
                  )}
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-dark-700 mb-1.5">Catatan (opsional)</label>
                    <textarea {...register('notes')} rows={2} className="input-field resize-none" placeholder="Tidak pedas, tanpa bawang, dll." />
                  </div>
                </div>

                {/* Payment */}
                <div className="card p-6">
                  <h2 className="font-semibold text-lg mb-5 flex items-center gap-2"><CreditCard className="w-5 h-5 text-brand-500" />Metode Pembayaran</h2>
                  <div className="space-y-3">
                    {paymentMethods.map((pm) => (
                      <label key={pm.id} className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${watch('paymentMethod') === pm.id ? 'border-brand-500 bg-brand-50' : 'border-cream-200 hover:border-brand-200'}`}>
                        <input type="radio" {...register('paymentMethod')} value={pm.id} className="sr-only" />
                        <span className="text-2xl">{pm.icon}</span>
                        <div className="flex-1">
                          <div className="font-medium text-dark-900">{pm.label}</div>
                          <div className="text-sm text-gray-500">{pm.desc}</div>
                        </div>
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${watch('paymentMethod') === pm.id ? 'border-brand-500' : 'border-gray-300'}`}>
                          {watch('paymentMethod') === pm.id && <div className="w-2.5 h-2.5 rounded-full bg-brand-500" />}
                        </div>
                      </label>
                    ))}
                  </div>
                  {errors.paymentMethod && <p className="text-red-500 text-xs mt-2">{errors.paymentMethod.message}</p>}
                </div>
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1">
                <div className="card p-6 sticky top-24">
                  <h2 className="font-semibold text-lg mb-5">Ringkasan Pesanan</h2>
                  <div className="space-y-3 mb-5 max-h-64 overflow-y-auto">
                    {items.map((item) => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span className="text-dark-700 flex-1 mr-2">{item.name} <span className="text-gray-400">×{item.quantity}</span></span>
                        <span className="font-medium flex-shrink-0">{formatRupiah(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-cream-200 pt-4 space-y-2 text-sm">
                    <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>{formatRupiah(subtotal)}</span></div>
                    <div className="flex justify-between text-gray-600"><span>Ongkos Kirim</span><span>{deliveryFee > 0 ? formatRupiah(deliveryFee) : 'Gratis'}</span></div>
                    <div className="flex justify-between font-bold text-base text-dark-900 pt-2 border-t border-cream-200">
                      <span>Total</span><span className="text-brand-600">{formatRupiah(total)}</span>
                    </div>
                  </div>
                  <button type="submit" disabled={loading} className="btn-primary w-full justify-center mt-6 disabled:opacity-60 disabled:cursor-not-allowed">
                    {loading ? <><Loader2 className="w-4 h-4 animate-spin" />Memproses...</> : <>Bayar {formatRupiah(total)}</>}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </>
  );
}
