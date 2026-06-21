'use client';
import Image from 'next/image';
import { ShoppingCart, Flame, Star, Tag } from 'lucide-react';
import { useCartStore } from '@/lib/cart-store';
import { formatRupiah } from '@/lib/api';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';

interface MenuLabel {
  label: 'BEST_SELLER' | 'SPICY' | 'PROMO' | 'NEW' | 'VEGETARIAN';
}

interface MenuCardProps {
  id: string;
  name: string;
  description?: string;
  price: number;
  image?: string;
  labels?: MenuLabel[];
  category?: { name: string };
}

const labelConfig = {
  BEST_SELLER: { icon: Star, text: 'Best Seller', className: 'bg-amber-100 text-amber-700' },
  SPICY:       { icon: Flame, text: 'Pedas', className: 'bg-red-100 text-red-600' },
  PROMO:       { icon: Tag, text: 'Promo', className: 'bg-green-100 text-green-700' },
  NEW:         { icon: Star, text: 'Baru', className: 'bg-blue-100 text-blue-700' },
  VEGETARIAN:  { icon: Star, text: 'Vegetarian', className: 'bg-emerald-100 text-emerald-700' },
};

export default function MenuCard({ id, name, description, price, image, labels = [] }: MenuCardProps) {
  const addItem = useCartStore((s) => s.addItem);

  const handleAddToCart = () => {
    addItem({ id, name, price, image });
    toast.success(`${name} ditambahkan ke keranjang!`);
  };

  return (
    <div className="card group overflow-hidden flex flex-col">
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-cream-100">
        {image ? (
          <Image
            src={image}
            alt={name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">🍛</div>
        )}
        {/* Labels overlay */}
        {labels.length > 0 && (
          <div className="absolute top-2 left-2 flex flex-wrap gap-1">
            {labels.slice(0, 2).map(({ label }) => {
              const cfg = labelConfig[label];
              if (!cfg) return null;
              const Icon = cfg.icon;
              return (
                <span key={label} className={clsx('label-badge shadow-sm', cfg.className)}>
                  <Icon className="w-3 h-3" />
                  {cfg.text}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-semibold text-dark-900 text-base leading-tight mb-1 line-clamp-1">{name}</h3>
        {description && (
          <p className="text-gray-500 text-sm line-clamp-2 leading-relaxed flex-1 mb-3">{description}</p>
        )}
        <div className="flex items-center justify-between mt-auto pt-2 border-t border-cream-100">
          <span className="font-bold text-brand-600 text-base">{formatRupiah(price)}</span>
          <button
            onClick={handleAddToCart}
            className="flex items-center gap-1.5 bg-brand-500 hover:bg-brand-600 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-all duration-200 hover:shadow-warm active:scale-95"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            Tambah
          </button>
        </div>
      </div>
    </div>
  );
}
