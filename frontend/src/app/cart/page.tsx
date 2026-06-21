'use client';
import Link from 'next/link';
import Image from 'next/image';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useCartStore } from '@/lib/cart-store';
import { formatRupiah } from '@/lib/api';

export default function CartPage() {
  const { items, updateQuantity, removeItem, totalPrice } = useCartStore();
  const subtotal = totalPrice();
  const deliveryFee = 15000;
  const total = subtotal + deliveryFee;

  if (items.length === 0) {
    return (
      <>
        <Navbar />
        <main className="pt-20 min-h-screen bg-cream-50 flex items-center">
          <div className="container-custom text-center py-20">
            <div className="text-7xl mb-6">🛒</div>
            <h2 className="font-display text-3xl font-bold mb-3 text-dark-900">Keranjang Kosong</h2>
            <p className="text-gray-500 mb-8">Belum ada item di keranjang. Yuk mulai pesan!</p>
            <Link href="/menu" className="btn-primary">
              <ShoppingBag className="w-5 h-5" />
              Lihat Menu
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="pt-20 min-h-screen bg-cream-50">
        <div className="container-custom py-10">
          <h1 className="font-display text-3xl font-bold mb-8 text-dark-900">Keranjang Belanja</h1>
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Items */}
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => (
                <div key={item.id} className="card p-4 flex gap-4">
                  <div className="relative w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-cream-100">
                    {item.image ? (
                      <Image src={item.image} alt={item.name} fill className="object-cover" sizes="80px" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">🍛</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-dark-900 truncate">{item.name}</h3>
                    <p className="text-brand-600 font-bold mt-1">{formatRupiah(item.price)}</p>
                    <div className="flex items-center gap-3 mt-3">
                      <div className="flex items-center gap-2 bg-cream-100 rounded-lg p-1">
                        <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="w-7 h-7 rounded-md bg-white hover:bg-brand-50 flex items-center justify-center transition-colors">
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center font-semibold text-sm">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="w-7 h-7 rounded-md bg-brand-500 hover:bg-brand-600 text-white flex items-center justify-center transition-colors">
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="text-gray-500 text-sm">= {formatRupiah(item.price * item.quantity)}</span>
                    </div>
                  </div>
                  <button onClick={() => removeItem(item.id)} className="text-gray-400 hover:text-red-500 transition-colors p-1">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Summary */}
            <div className="lg:col-span-1">
              <div className="card p-6 sticky top-24">
                <h2 className="font-semibold text-lg mb-5 text-dark-900">Ringkasan Pesanan</h2>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} item)</span>
                    <span>{formatRupiah(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Ongkos Kirim</span>
                    <span>{formatRupiah(deliveryFee)}</span>
                  </div>
                  <div className="border-t border-cream-200 pt-3 flex justify-between font-bold text-base text-dark-900">
                    <span>Total</span>
                    <span className="text-brand-600">{formatRupiah(total)}</span>
                  </div>
                </div>
                <Link href="/checkout" className="btn-primary w-full justify-center mt-6">
                  Lanjut ke Checkout
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link href="/menu" className="btn-secondary w-full justify-center mt-3 text-sm">
                  Tambah Menu Lain
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
