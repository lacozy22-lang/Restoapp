'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import api from '@/lib/api';
import { clsx } from 'clsx';

const categories = [
  { value: '', label: 'Semua' },
  { value: 'FOOD', label: '🍛 Makanan' },
  { value: 'INTERIOR', label: '🏠 Interior' },
  { value: 'EVENT', label: '🎉 Event' },
];

export default function GalleryPage() {
  const [images, setImages] = useState<any[]>([]);
  const [activeCategory, setActiveCategory] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = activeCategory ? `?category=${activeCategory}` : '';
    api.get(`/gallery${params}`).then(({ data }) => {
      setImages(data.data || []);
    }).finally(() => setLoading(false));
  }, [activeCategory]);

  return (
    <>
      <Navbar />
      <main className="pt-20 min-h-screen bg-cream-50">
        <div className="bg-dark-900 text-white py-14">
          <div className="container-custom text-center">
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-3">Galeri</h1>
            <p className="text-gray-400 text-lg">Sekilas pandang suasana dan hidangan terbaik kami</p>
          </div>
        </div>

        <div className="container-custom py-10">
          {/* Filter */}
          <div className="flex gap-2 justify-center mb-8 flex-wrap">
            {categories.map((cat) => (
              <button key={cat.value} onClick={() => setActiveCategory(cat.value)}
                className={clsx('px-5 py-2 rounded-xl text-sm font-medium transition-all', activeCategory === cat.value ? 'bg-brand-500 text-white shadow-warm' : 'bg-white text-dark-700 border border-cream-200 hover:border-brand-300')}>
                {cat.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-square skeleton rounded-2xl" />)}
            </div>
          ) : (
            <div className="columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
              {images.map((img) => (
                <div key={img.id} className="break-inside-avoid cursor-pointer group" onClick={() => setSelected(img.imageUrl)}>
                  <div className="relative rounded-2xl overflow-hidden bg-cream-100">
                    <Image src={img.imageUrl} alt={img.title || 'Gallery'} width={400} height={300} className="w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    {img.title && (
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                        <span className="text-white text-sm font-medium">{img.title}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Lightbox */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div className="relative max-w-4xl max-h-[90vh] w-full" onClick={(e) => e.stopPropagation()}>
            <Image src={selected} alt="Gallery" width={1200} height={800} className="w-full h-auto max-h-[85vh] object-contain rounded-xl" />
            <button onClick={() => setSelected(null)} className="absolute top-3 right-3 w-9 h-9 bg-white/20 hover:bg-white/40 rounded-full flex items-center justify-center text-white text-xl transition-colors">×</button>
          </div>
        </div>
      )}
      <Footer />
    </>
  );
}
