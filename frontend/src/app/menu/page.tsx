'use client';
import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import MenuCard from '@/components/menu/MenuCard';
import api from '@/lib/api';
import { clsx } from 'clsx';

interface Category { id: string; name: string; slug: string; icon: string; _count: { menus: number } }
interface Menu { id: string; name: string; description: string; price: number; image: string; labels: any[]; category: Category }

export default function MenuPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [menus, setMenus] = useState<Menu[]>([]);
  const [activeCategory, setActiveCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ limit: '50' });
    if (activeCategory) params.set('category', activeCategory);
    if (search) params.set('search', search);
    api.get(`/menus?${params}`).then(({ data }) => {
      setMenus(data.data);
    }).finally(() => setLoading(false));
  }, [activeCategory, search]);

  const skeletons = Array.from({ length: 6 });

  return (
    <>
      <Navbar />
      <main className="pt-20 min-h-screen bg-cream-50">
        {/* Header */}
        <div className="bg-dark-900 text-white py-14">
          <div className="container-custom text-center">
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-3">Menu Kami</h1>
            <p className="text-gray-400 text-lg">Temukan kelezatan pilihan dari dapur terbaik kami</p>
          </div>
        </div>

        <div className="container-custom py-10">
          {/* Search */}
          <div className="relative max-w-md mx-auto mb-8">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Cari menu..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-12"
            />
          </div>

          {/* Category Tabs */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-8 justify-center flex-wrap">
            <button
              onClick={() => setActiveCategory('')}
              className={clsx('flex-shrink-0 px-5 py-2.5 rounded-xl text-sm font-medium transition-all', activeCategory === '' ? 'bg-brand-500 text-white shadow-warm' : 'bg-white text-dark-700 hover:bg-cream-100 border border-cream-200')}
            >
              Semua
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.slug)}
                className={clsx('flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all', activeCategory === cat.slug ? 'bg-brand-500 text-white shadow-warm' : 'bg-white text-dark-700 hover:bg-cream-100 border border-cream-200')}
              >
                <span>{cat.icon}</span>
                {cat.name}
                <span className={clsx('text-xs px-1.5 py-0.5 rounded-full', activeCategory === cat.slug ? 'bg-white/20 text-white' : 'bg-cream-200 text-gray-500')}>
                  {cat._count?.menus || 0}
                </span>
              </button>
            ))}
          </div>

          {/* Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {skeletons.map((_, i) => (
                <div key={i} className="rounded-2xl overflow-hidden bg-white shadow-card">
                  <div className="aspect-[4/3] skeleton" />
                  <div className="p-4 space-y-2">
                    <div className="h-5 skeleton rounded w-3/4" />
                    <div className="h-4 skeleton rounded w-full" />
                    <div className="h-4 skeleton rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : menus.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-5xl mb-4">🍽️</div>
              <h3 className="font-semibold text-lg text-dark-700">Menu tidak ditemukan</h3>
              <p className="text-gray-500 mt-2">Coba kata kunci atau kategori lain</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {menus.map((menu) => (
                <MenuCard key={menu.id} {...menu} price={Number(menu.price)} />
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
