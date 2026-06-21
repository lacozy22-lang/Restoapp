import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, CalendarCheck, ShoppingBag, Star, Users, Clock, Award, Tag } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import MenuCard from '@/components/menu/MenuCard';
import api from '@/lib/api';

async function getFeaturedMenus() {
  try {
    const { data } = await api.get('/menus?featured=true&limit=6');
    return data.data || [];
  } catch { return []; }
}

async function getPromos() {
  try {
    const { data } = await api.get('/promos');
    return data.data || [];
  } catch { return []; }
}

export default async function HomePage() {
  const [featuredMenus, promos] = await Promise.all([getFeaturedMenus(), getPromos()]);

  return (
    <>
      <Navbar />
      <main>
        {/* ── HERO ── */}
        <section className="relative min-h-screen flex items-center overflow-hidden bg-gradient-to-br from-dark-900 via-dark-800 to-dark-700">
          {/* Decorative BG */}
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #f97316 0%, transparent 50%), radial-gradient(circle at 80% 20%, #ea6408 0%, transparent 40%)' }} />
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1920')] bg-cover bg-center opacity-20" />

          <div className="container-custom relative z-10 pt-24 pb-16">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="text-white">
                <div className="inline-flex items-center gap-2 bg-brand-500/20 text-brand-300 text-sm font-medium px-4 py-2 rounded-full mb-6 border border-brand-500/30">
                  <Star className="w-4 h-4 fill-brand-400 text-brand-400" />
                  #1 Restoran Nusantara Terbaik Jakarta
                </div>
                <h1 className="font-display text-5xl md:text-6xl xl:text-7xl font-bold leading-tight mb-6">
                  Cita Rasa
                  <span className="block text-brand-400 italic">Nusantara</span>
                  di Setiap Suapan
                </h1>
                <p className="text-gray-300 text-lg leading-relaxed mb-8 max-w-lg">
                  Dari rendang otentik Padang hingga soto hangat khas kampung — kami hadirkan kelezatan Indonesia yang sesungguhnya.
                </p>
                <div className="flex flex-wrap gap-4">
                  <Link href="/menu" className="btn-primary text-base px-8 py-4 shadow-lg">
                    <ShoppingBag className="w-5 h-5" />
                    Pesan Sekarang
                  </Link>
                  <Link href="/reservation" className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white font-medium px-8 py-4 rounded-xl border border-white/20 transition-all backdrop-blur-sm">
                    <CalendarCheck className="w-5 h-5" />
                    Reservasi Meja
                  </Link>
                </div>

                {/* Stats */}
                <div className="flex gap-8 mt-12 pt-8 border-t border-white/10">
                  {[
                    { icon: Users, value: '10.000+', label: 'Pelanggan Puas' },
                    { icon: Award, value: '50+', label: 'Menu Pilihan' },
                    { icon: Clock, value: '5 Tahun', label: 'Pengalaman' },
                  ].map(({ icon: Icon, value, label }) => (
                    <div key={label}>
                      <div className="flex items-center gap-1.5 text-brand-400 mb-1">
                        <Icon className="w-4 h-4" />
                        <span className="font-bold text-xl text-white">{value}</span>
                      </div>
                      <div className="text-gray-400 text-sm">{label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Hero Image Grid */}
              <div className="hidden lg:grid grid-cols-2 gap-4">
                {[
                  { src: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600', className: 'col-span-2 aspect-video', alt: 'Rendang Sapi' },
                  { src: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400', className: 'aspect-square', alt: 'Nasi Goreng' },
                  { src: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400', className: 'aspect-square', alt: 'Kopi Susu' },
                ].map((img) => (
                  <div key={img.src} className={`relative ${img.className} rounded-2xl overflow-hidden`}>
                    <Image src={img.src} alt={img.alt} fill className="object-cover" sizes="400px" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── PROMO BANNER ── */}
        {promos.length > 0 && (
          <section className="bg-gradient-to-r from-brand-500 to-brand-600 py-4">
            <div className="container-custom">
              <div className="flex items-center gap-4 overflow-x-auto no-scrollbar">
                {promos.map((promo: any) => (
                  <div key={promo.id} className="flex-shrink-0 flex items-center gap-3 bg-white/20 rounded-xl px-5 py-2.5 text-white">
                    <Tag className="w-4 h-4" />
                    <div>
                      <span className="font-semibold text-sm">{promo.title}</span>
                      {promo.code && <span className="ml-2 bg-white/30 px-2 py-0.5 rounded text-xs font-mono">{promo.code}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── FEATURED MENU ── */}
        <section className="py-20">
          <div className="container-custom">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 text-brand-500 text-sm font-semibold uppercase tracking-wider mb-3">
                <span className="w-8 h-px bg-brand-400" />
                Menu Unggulan
                <span className="w-8 h-px bg-brand-400" />
              </div>
              <h2 className="section-title">Menu Paling Disukai</h2>
              <p className="section-subtitle">Pilihan terbaik yang selalu habis setiap harinya</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredMenus.map((menu: any) => (
                <MenuCard key={menu.id} {...menu} price={Number(menu.price)} />
              ))}
            </div>
            <div className="text-center mt-10">
              <Link href="/menu" className="btn-secondary inline-flex">
                Lihat Semua Menu <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* ── WHY US ── */}
        <section className="py-20 bg-dark-900 text-white">
          <div className="container-custom">
            <div className="text-center mb-12">
              <h2 className="font-display text-4xl font-bold">Mengapa Memilih Kami?</h2>
              <p className="text-gray-400 text-lg mt-3">Kami berkomitmen menghadirkan pengalaman kuliner terbaik</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { emoji: '👨‍🍳', title: 'Chef Berpengalaman', desc: 'Tim chef kami memiliki pengalaman lebih dari 10 tahun memasak kuliner nusantara autentik.' },
                { emoji: '🌿', title: 'Bahan Segar', desc: 'Kami memilih bahan-bahan segar berkualitas tinggi setiap hari langsung dari petani lokal.' },
                { emoji: '⚡', title: 'Pesan & Nikmati', desc: 'Sistem pemesanan online yang mudah dan cepat — makanan sampai meja atau rumah Anda!' },
              ].map((item) => (
                <div key={item.title} className="text-center p-8 rounded-2xl bg-dark-800 border border-dark-600 hover:border-brand-500/50 transition-colors group">
                  <div className="text-5xl mb-4 group-hover:animate-float">{item.emoji}</div>
                  <h3 className="font-semibold text-lg mb-3">{item.title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA RESERVATION ── */}
        <section className="py-20">
          <div className="container-custom">
            <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-brand-500 to-brand-700 p-10 md:p-16 text-white text-center">
              <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200')] bg-cover bg-center opacity-10" />
              <div className="relative z-10">
                <h2 className="font-display text-4xl md:text-5xl font-bold mb-4">Reservasi Meja Sekarang</h2>
                <p className="text-white/80 text-lg mb-8 max-w-xl mx-auto">
                  Pastikan meja Anda tersedia untuk momen spesial bersama keluarga dan orang tersayang.
                </p>
                <Link href="/reservation" className="inline-flex items-center gap-2 bg-white text-brand-600 font-bold px-8 py-4 rounded-xl hover:bg-cream-50 transition-colors shadow-lg">
                  <CalendarCheck className="w-5 h-5" />
                  Buat Reservasi
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
