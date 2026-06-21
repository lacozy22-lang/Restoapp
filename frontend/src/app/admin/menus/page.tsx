'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Plus, Search, Edit, Trash2, Loader2, X } from 'lucide-react';
import api, { formatRupiah } from '@/lib/api';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';

const LABELS = ['BEST_SELLER', 'SPICY', 'PROMO', 'NEW', 'VEGETARIAN'];
const LABEL_NAMES: Record<string, string> = { BEST_SELLER: 'Best Seller', SPICY: 'Pedas', PROMO: 'Promo', NEW: 'Baru', VEGETARIAN: 'Vegetarian' };

const emptyForm = { name: '', description: '', price: '', categoryId: '', image: '', labels: [] as string[], isActive: true, isFeatured: false, stock: '', sortOrder: 0 };

export default function AdminMenusPage() {
  const [menus, setMenus] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState('');

  const fetchMenus = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/menus/admin?search=${search}`);
      setMenus(data.data);
    } finally { setLoading(false); }
  };

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.data));
  }, []);

  useEffect(() => { fetchMenus(); }, [search]);

  const openCreate = () => { setForm(emptyForm); setEditId(null); setShowForm(true); };
  const openEdit = (menu: any) => {
    setForm({ name: menu.name, description: menu.description || '', price: String(menu.price), categoryId: menu.categoryId, image: menu.image || '', labels: menu.labels?.map((l: any) => l.label) || [], isActive: menu.isActive, isFeatured: menu.isFeatured, stock: menu.stock ? String(menu.stock) : '', sortOrder: menu.sortOrder });
    setEditId(menu.id);
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.price || !form.categoryId) { toast.error('Nama, harga, dan kategori wajib diisi'); return; }
    setSaving(true);
    try {
      const payload = { ...form, price: parseFloat(form.price), stock: form.stock ? parseInt(form.stock) : null };
      if (editId) await api.put(`/menus/${editId}`, payload);
      else await api.post('/menus', payload);
      toast.success(editId ? 'Menu diperbarui!' : 'Menu ditambahkan!');
      setShowForm(false);
      fetchMenus();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Gagal menyimpan'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Hapus menu "${name}"?`)) return;
    setDeleting(id);
    try {
      await api.delete(`/menus/${id}`);
      toast.success('Menu dihapus');
      fetchMenus();
    } catch { toast.error('Gagal menghapus'); }
    finally { setDeleting(''); }
  };

  const toggleLabel = (label: string) => {
    setForm((f) => ({ ...f, labels: f.labels.includes(label) ? f.labels.filter((l) => l !== label) : [...f.labels, label] }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-dark-900">Manajemen Menu</h1>
          <p className="text-gray-500 text-sm mt-1">{menus.length} menu terdaftar</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="w-4 h-4" />Tambah Menu
        </button>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-card">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} className="input-field pl-10 py-2.5" placeholder="Cari menu..." />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {loading ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="bg-white rounded-2xl shadow-card overflow-hidden animate-pulse"><div className="aspect-[4/3] bg-gray-200" /><div className="p-3 space-y-2"><div className="h-4 bg-gray-200 rounded w-3/4" /><div className="h-3 bg-gray-200 rounded w-1/2" /></div></div>)
          : menus.map((menu) => (
            <div key={menu.id} className="bg-white rounded-2xl shadow-card overflow-hidden group">
              <div className="relative aspect-[4/3] bg-cream-100">
                {menu.image ? <Image src={menu.image} alt={menu.name} fill className="object-cover" sizes="280px" /> : <div className="w-full h-full flex items-center justify-center text-3xl">🍛</div>}
                {!menu.isActive && <div className="absolute inset-0 bg-black/40 flex items-center justify-center"><span className="text-white text-xs font-bold bg-red-500 px-2 py-1 rounded-lg">Nonaktif</span></div>}
              </div>
              <div className="p-3">
                <h3 className="font-semibold text-sm text-dark-900 truncate">{menu.name}</h3>
                <p className="text-xs text-gray-400 mt-0.5 truncate">{menu.category?.name}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="font-bold text-brand-600 text-sm">{formatRupiah(Number(menu.price))}</span>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(menu)} className="p-1.5 rounded-lg bg-blue-50 text-blue-500 hover:bg-blue-100 transition-colors"><Edit className="w-3.5 h-3.5" /></button>
                    <button onClick={() => handleDelete(menu.id, menu.name)} disabled={deleting === menu.id} className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors">
                      {deleting === menu.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center p-4 overflow-y-auto" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-2xl p-6 max-w-xl w-full my-8" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-semibold text-lg">{editId ? 'Edit Menu' : 'Tambah Menu Baru'}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium mb-1.5">Nama Menu *</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" placeholder="Nasi Goreng Spesial" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Harga (Rp) *</label>
                  <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input-field" placeholder="35000" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Kategori *</label>
                  <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="input-field">
                    <option value="">Pilih kategori</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium mb-1.5">Deskripsi</label>
                  <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field resize-none" placeholder="Deskripsi singkat menu..." />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium mb-1.5">URL Gambar</label>
                  <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="input-field" placeholder="https://..." />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Stok</label>
                  <input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="input-field" placeholder="Kosongkan = tidak terbatas" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Urutan</label>
                  <input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: parseInt(e.target.value) })} className="input-field" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium mb-2">Label</label>
                  <div className="flex flex-wrap gap-2">
                    {LABELS.map((label) => (
                      <button key={label} type="button" onClick={() => toggleLabel(label)}
                        className={clsx('px-3 py-1.5 rounded-lg text-xs font-medium transition-all', form.labels.includes(label) ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200')}>
                        {LABEL_NAMES[label]}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="w-4 h-4 rounded accent-brand-500" />
                    <span className="text-sm font-medium">Aktif</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} className="w-4 h-4 rounded accent-brand-500" />
                    <span className="text-sm font-medium">Featured</span>
                  </label>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowForm(false)} className="btn-secondary flex-1 justify-center">Batal</button>
                <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 justify-center">
                  {saving ? <><Loader2 className="w-4 h-4 animate-spin" />Menyimpan...</> : 'Simpan'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
