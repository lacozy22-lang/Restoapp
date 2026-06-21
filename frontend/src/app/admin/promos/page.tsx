'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Plus, Edit, Trash2, Loader2, X, Tag, ToggleLeft, ToggleRight } from 'lucide-react';
import api, { formatDate } from '@/lib/api';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';

const emptyForm = { title: '', description: '', imageUrl: '', discount: '', code: '', isActive: true, startDate: '', endDate: '' };

export default function AdminPromosPage() {
  const [promos, setPromos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState('');

  const fetchPromos = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/promos/all');
      setPromos(data.data);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchPromos(); }, []);

  const openCreate = () => { setForm(emptyForm); setEditId(null); setShowForm(true); };
  const openEdit = (promo: any) => {
    setForm({
      title: promo.title, description: promo.description || '', imageUrl: promo.imageUrl || '',
      discount: promo.discount ? String(promo.discount) : '', code: promo.code || '',
      isActive: promo.isActive, startDate: promo.startDate ? promo.startDate.split('T')[0] : '',
      endDate: promo.endDate ? promo.endDate.split('T')[0] : '',
    });
    setEditId(promo.id); setShowForm(true);
  };

  const handleSave = async () => {
    if (!form.title.trim()) { toast.error('Judul promo wajib diisi'); return; }
    setSaving(true);
    try {
      const payload = {
        ...form,
        discount: form.discount ? parseFloat(form.discount) : null,
        startDate: form.startDate || null,
        endDate: form.endDate || null,
        code: form.code || null,
      };
      if (editId) await api.put(`/promos/${editId}`, payload);
      else await api.post('/promos', payload);
      toast.success(editId ? 'Promo diperbarui!' : 'Promo ditambahkan!');
      setShowForm(false);
      fetchPromos();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Gagal menyimpan'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Hapus promo "${title}"?`)) return;
    setDeleting(id);
    try {
      await api.delete(`/promos/${id}`);
      toast.success('Promo dihapus');
      fetchPromos();
    } catch { toast.error('Gagal menghapus'); }
    finally { setDeleting(''); }
  };

  const toggleActive = async (id: string, current: boolean) => {
    try {
      await api.put(`/promos/${id}`, { isActive: !current });
      toast.success(!current ? 'Promo diaktifkan' : 'Promo dinonaktifkan');
      fetchPromos();
    } catch { toast.error('Gagal mengubah status'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-dark-900">Manajemen Promo</h1>
          <p className="text-gray-500 text-sm mt-1">{promos.filter((p) => p.isActive).length} promo aktif</p>
        </div>
        <button onClick={openCreate} className="btn-primary"><Plus className="w-4 h-4" />Tambah Promo</button>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-48 bg-white rounded-2xl animate-pulse shadow-card" />)}
        </div>
      ) : promos.length === 0 ? (
        <div className="bg-white rounded-2xl p-16 text-center shadow-card">
          <Tag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">Belum ada promo. Buat promo pertama Anda!</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {promos.map((promo) => (
            <div key={promo.id} className={clsx('bg-white rounded-2xl shadow-card overflow-hidden transition-all', !promo.isActive && 'opacity-60')}>
              {promo.imageUrl && (
                <div className="relative aspect-video bg-cream-100">
                  <Image src={promo.imageUrl} alt={promo.title} fill className="object-cover" sizes="400px" />
                </div>
              )}
              <div className="p-5">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-semibold text-dark-900 leading-tight">{promo.title}</h3>
                  <button onClick={() => toggleActive(promo.id, promo.isActive)} className="flex-shrink-0 text-gray-400 hover:text-brand-500 transition-colors">
                    {promo.isActive ? <ToggleRight className="w-6 h-6 text-green-500" /> : <ToggleLeft className="w-6 h-6" />}
                  </button>
                </div>
                {promo.description && <p className="text-sm text-gray-500 line-clamp-2 mb-3">{promo.description}</p>}
                <div className="flex flex-wrap gap-2 mb-4">
                  {promo.discount && (
                    <span className="text-xs bg-brand-50 text-brand-600 font-semibold px-2.5 py-1 rounded-full">
                      Diskon {promo.discount}%
                    </span>
                  )}
                  {promo.code && (
                    <span className="text-xs bg-dark-900 text-white font-mono px-2.5 py-1 rounded-full">
                      {promo.code}
                    </span>
                  )}
                  <span className={clsx('text-xs px-2.5 py-1 rounded-full font-medium', promo.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500')}>
                    {promo.isActive ? 'Aktif' : 'Nonaktif'}
                  </span>
                </div>
                {(promo.startDate || promo.endDate) && (
                  <p className="text-xs text-gray-400 mb-3">
                    {promo.startDate && `${formatDate(promo.startDate)} `}
                    {promo.endDate && `→ ${formatDate(promo.endDate)}`}
                  </p>
                )}
                <div className="flex gap-2">
                  <button onClick={() => openEdit(promo)} className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-xl transition-colors">
                    <Edit className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button onClick={() => handleDelete(promo.id, promo.title)} disabled={deleting === promo.id} className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium bg-red-50 text-red-500 hover:bg-red-100 rounded-xl transition-colors">
                    {deleting === promo.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <><Trash2 className="w-3.5 h-3.5" /> Hapus</>}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center p-4 overflow-y-auto" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full my-8" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold text-lg">{editId ? 'Edit Promo' : 'Tambah Promo Baru'}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Judul Promo *</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" placeholder="Promo Makan Siang" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Deskripsi</label>
                <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field resize-none" placeholder="Deskripsi promo..." />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">URL Gambar Banner</label>
                <input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className="input-field" placeholder="https://..." />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Diskon (%)</label>
                  <input type="number" min="0" max="100" value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} className="input-field" placeholder="20" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Kode Promo</label>
                  <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="input-field font-mono" placeholder="SIANG20" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Mulai</label>
                  <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Berakhir</label>
                  <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="input-field" />
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="w-4 h-4 accent-brand-500" />
                <span className="text-sm font-medium">Promo Aktif</span>
              </label>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowForm(false)} className="btn-secondary flex-1 justify-center">Batal</button>
                <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 justify-center">
                  {saving ? <><Loader2 className="w-4 h-4 animate-spin" />Menyimpan...</> : 'Simpan Promo'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
