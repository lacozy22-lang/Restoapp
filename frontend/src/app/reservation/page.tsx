'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { CalendarCheck, User, Phone, Mail, Users, Clock, Loader2, CheckCircle } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import api from '@/lib/api';

const schema = z.object({
  customerName: z.string().min(2, 'Nama minimal 2 karakter'),
  customerPhone: z.string().min(10, 'Nomor HP tidak valid'),
  customerEmail: z.string().email().optional().or(z.literal('')),
  date: z.string().min(1, 'Pilih tanggal'),
  time: z.string().min(1, 'Pilih waktu'),
  guests: z.string().min(1, 'Pilih jumlah tamu'),
  notes: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

const times = ['11:00','11:30','12:00','12:30','13:00','13:30','14:00','17:00','17:30','18:00','18:30','19:00','19:30','20:00','20:30','21:00'];
const guestOptions = ['1','2','3','4','5','6','7','8','9','10+'];

const today = new Date().toISOString().split('T')[0];

export default function ReservationPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      await api.post('/reservations', { ...data, guests: parseInt(data.guests) });
      setSubmitted(true);
      reset();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal membuat reservasi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="pt-20 min-h-screen bg-cream-50">
        <div className="bg-dark-900 text-white py-14">
          <div className="container-custom text-center">
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-3">Reservasi Meja</h1>
            <p className="text-gray-400 text-lg">Pastikan meja Anda sudah siap sebelum datang</p>
          </div>
        </div>

        <div className="container-custom py-14">
          <div className="max-w-2xl mx-auto">
            {submitted ? (
              <div className="card p-10 text-center animate-fade-up">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h2 className="font-display text-2xl font-bold mb-2">Reservasi Berhasil!</h2>
                <p className="text-gray-500 mb-6">Tim kami akan menghubungi Anda dalam 30 menit untuk konfirmasi reservasi.</p>
                <button onClick={() => setSubmitted(false)} className="btn-primary">Buat Reservasi Baru</button>
              </div>
            ) : (
              <div className="card p-8 animate-fade-up">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-10 h-10 bg-brand-500 rounded-xl flex items-center justify-center">
                    <CalendarCheck className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-lg">Form Reservasi</h2>
                    <p className="text-gray-500 text-sm">Isi data diri dan pilih waktu yang diinginkan</p>
                  </div>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-dark-700 mb-1.5">Nama Lengkap *</label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input {...register('customerName')} className="input-field pl-10" placeholder="Budi Santoso" />
                      </div>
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
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-dark-700 mb-1.5">Email (opsional)</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input {...register('customerEmail')} className="input-field pl-10" placeholder="email@contoh.com" />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-1">
                      <label className="block text-sm font-medium text-dark-700 mb-1.5">Tanggal *</label>
                      <input type="date" min={today} {...register('date')} className="input-field" />
                      {errors.date && <p className="text-red-500 text-xs mt-1">{errors.date.message}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-dark-700 mb-1.5">Waktu *</label>
                      <div className="relative">
                        <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                        <select {...register('time')} className="input-field pl-10 appearance-none">
                          <option value="">Pilih waktu</option>
                          {times.map((t) => <option key={t} value={t}>{t} WIB</option>)}
                        </select>
                      </div>
                      {errors.time && <p className="text-red-500 text-xs mt-1">{errors.time.message}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-dark-700 mb-1.5">Jumlah Tamu *</label>
                      <div className="relative">
                        <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                        <select {...register('guests')} className="input-field pl-10 appearance-none">
                          <option value="">Jumlah tamu</option>
                          {guestOptions.map((g) => <option key={g} value={g}>{g} orang</option>)}
                        </select>
                      </div>
                      {errors.guests && <p className="text-red-500 text-xs mt-1">{errors.guests.message}</p>}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-dark-700 mb-1.5">Catatan Khusus</label>
                    <textarea {...register('notes')} rows={3} className="input-field resize-none" placeholder="Contoh: Ulang tahun, ada kursi roda, dll." />
                  </div>

                  <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-4 text-base">
                    {loading ? <><Loader2 className="w-5 h-5 animate-spin" />Memproses...</> : <><CalendarCheck className="w-5 h-5" />Buat Reservasi</>}
                  </button>
                </form>
              </div>
            )}

            {/* Info */}
            <div className="mt-8 grid sm:grid-cols-3 gap-4">
              {[
                { emoji: '📅', title: 'Konfirmasi Cepat', desc: 'Konfirmasi dalam 30 menit' },
                { emoji: '🔄', title: 'Bisa Diubah', desc: 'Ganti jadwal kapan saja' },
                { emoji: '📞', title: 'Hubungi Kami', desc: '+62 812-3456-7890' },
              ].map((item) => (
                <div key={item.title} className="card p-4 text-center">
                  <div className="text-3xl mb-2">{item.emoji}</div>
                  <div className="font-medium text-sm text-dark-900">{item.title}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{item.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
