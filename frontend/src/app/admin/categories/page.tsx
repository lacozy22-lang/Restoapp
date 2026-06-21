'use client';
import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Loader2, X, Tag } from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

const emptyForm = { name: '', icon: '', description: '', sortOrder: 0, isActive: true };

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState('');

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/categories');
      setCategories(data.data);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchCategories(); }, []);

  const openCreate = () => { setForm(emptyForm); setEditId(null); setShowForm(true); };
  const openEdit = (cat: any) => {
    setForm({ name: cat.name, icon: cat.icon || '', description: cat.description || '', sortOrder: cat.sortOrder, isActive: cat.isActive });
    setEditId(cat.id); setShowForm(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) { toast.error('Nama kategori wajib diisi'); return; }
    setSaving(true);
    try {
      if (editId) await api.put(`/categories/${editId}`, form);
      else await api.post('/categories', form);
      toast.success(editId ? 'Kategori diperbarui!' : 'Kategori ditambahkan!');
      setShowForm(false);
      fetchCategories();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Gagal menyimpan'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Hapus kategori "${name}"?`)) return;
    setDeleting(id);
    try {
      await api.delete(`/categories/${id}`);
      toast.success('Kategori dihapus');
      fetchCategories();
    } catch { toast.error('Gagal menghapus. Pastikan tidak ada menu di kategori ini.'); }
    finally { setDeleting(''); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-dark-900">Manajemen Kategori</h1>
          <p className="text-gray-500 text-sm mt-1">{categories.length} kategori terdaftar</p>
        </div>
        <button onClick={openCreate} className="btn-primary"><Plus className="w-4 h-4" />Tambah Kategori</button>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-28 bg-white rounded-2xl animate-pulse shadow-card" />)}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <div key={cat.id} className="bg-white rounded-2xl p-5 shadow-card hover:shadow-card-hover transition-shadow group">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-brand-50 rounded-xl flex items-center justify-center text-2xl">
                    {cat.icon || '🍽️'}
                  </div>
                  <div>
                    <h3 className="font-semibold text-dark-900">{cat.name}</h3>
                    <p className="text-xs text-gray-400 mt-0.5">{cat._count?.menus || 0} menu • Urutan {cat.sortOrder}</p>
                  </div>
                </div>
                <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(cat)} className="p-1.5 rounded-lg bg-blue-50 text-blue-500 hover:bg-blue-100 transition-colors"><Edit className="w-3.5 h-3.5" /></button>
                  <button onClick={() => handleDelete(cat.id, cat.name)} disabled={deleting === cat.id} className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors">
                    {deleting === cat.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
              {cat.description && <p className="text-xs text-gray-500 mt-3 leading-relaxed">{cat.description}</p>}
              {!cat.isActive && <span className="mt-2 inline-block text-xs bg-red-50 text-red-500 px-2 py-0.5 rounded-full">Nonaktif</span>}
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-2xl p-6 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold text-lg">{editId ? 'Edit Kategori' : 'Tambah Kategori'}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Nama Kategori *</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" placeholder="Makanan Utama" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Emoji Icon</label>
                <input value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} className="input-field" placeholder="🍛" maxLength={4} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Deskripsi</label>
                <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field resize-none" placeholder="Deskripsi singkat..." />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Urutan Tampil</label>
                <input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: parseInt(e.target.value) || 0 })} className="input-field" min="0" />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="w-4 h-4 accent-brand-500" />
                <span className="text-sm font-medium">Kategori Aktif</span>
              </label>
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
