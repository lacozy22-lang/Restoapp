'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Plus, Trash2, Loader2, X, Image as ImageIcon } from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';

const galleryCategories = [
  { value: 'FOOD', label: '🍛 Makanan' },
  { value: 'INTERIOR', label: '🏠 Interior' },
  { value: 'EVENT', label: '🎉 Event' },
];

const emptyForm = { imageUrl: '', title: '', category: 'FOOD', sortOrder: 0, isActive: true };

export default function AdminGalleryPage() {
  const [images, setImages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState('');
  const [filterCat, setFilterCat] = useState('');

  const fetchImages = async () => {
    setLoading(true);
    try {
      const params = filterCat ? `?category=${filterCat}` : '';
      const { data } = await api.get(`/gallery${params}`);
      setImages(data.data);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchImages(); }, [filterCat]);

  const handleSave = async () => {
    if (!form.imageUrl.trim()) { toast.error('URL gambar wajib diisi'); return; }
    setSaving(true);
    try {
      await api.post('/gallery', form);
      toast.success('Gambar ditambahkan!');
      setShowForm(false);
      setForm(emptyForm);
      fetchImages();
    } catch { toast.error('Gagal menambahkan gambar'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus gambar ini?')) return;
    setDeleting(id);
    try {
      await api.delete(`/gallery/${id}`);
      toast.success('Gambar dihapus');
      fetchImages();
    } catch { toast.error('Gagal menghapus'); }
    finally { setDeleting(''); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-dark-900">Manajemen Galeri</h1>
          <p className="text-gray-500 text-sm mt-1">{images.length} foto</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary"><Plus className="w-4 h-4" />Tambah Foto</button>
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => setFilterCat('')} className={clsx('px-4 py-2 rounded-xl text-sm font-medium transition-all', filterCat === '' ? 'bg-brand-500 text-white' : 'bg-white text-dark-700 border border-cream-200 hover:border-brand-300')}>Semua</button>
        {galleryCategories.map((c) => (
          <button key={c.value} onClick={() => setFilterCat(c.value)} className={clsx('px-4 py-2 rounded-xl text-sm font-medium transition-all', filterCat === c.value ? 'bg-brand-500 text-white' : 'bg-white text-dark-700 border border-cream-200 hover:border-brand-300')}>{c.label}</button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-square bg-white rounded-2xl animate-pulse shadow-card" />)}
        </div>
      ) : images.length === 0 ? (
        <div className="bg-white rounded-2xl p-16 text-center shadow-card">
          <ImageIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">Belum ada foto. Tambahkan gambar pertama!</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((img) => (
            <div key={img.id} className="group relative aspect-square rounded-2xl overflow-hidden bg-cream-100 shadow-card">
              <Image src={img.imageUrl} alt={img.title || 'Gallery'} fill className="object-cover" sizes="280px" />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-all flex flex-col items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                {img.title && <span className="text-white text-xs font-medium px-2 text-center">{img.title}</span>}
                <span className="text-white/70 text-xs">{img.category}</span>
                <button onClick={() => handleDelete(img.id)} disabled={deleting === img.id} className="mt-1 p-2 bg-red-500 hover:bg-red-600 text-white rounded-xl transition-colors">
                  {deleting === img.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-2xl p-6 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold text-lg">Tambah Foto Galeri</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">URL Gambar *</label>
                <input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className="input-field" placeholder="https://..." />
                {form.imageUrl && (
                  <div className="mt-2 relative aspect-video rounded-xl overflow-hidden bg-cream-100">
                    <Image src={form.imageUrl} alt="Preview" fill className="object-cover" sizes="400px" onError={() => {}} />
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Judul (opsional)</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" placeholder="Deskripsi foto..." />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Kategori</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field">
                  {galleryCategories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Urutan Tampil</label>
                <input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: parseInt(e.target.value) || 0 })} className="input-field" min="0" />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowForm(false)} className="btn-secondary flex-1 justify-center">Batal</button>
                <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 justify-center">
                  {saving ? <><Loader2 className="w-4 h-4 animate-spin" />Menyimpan...</> : 'Tambahkan'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
