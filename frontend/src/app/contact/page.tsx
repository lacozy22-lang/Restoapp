import { MapPin, Phone, Clock, MessageCircle, Mail, Instagram } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export default function ContactPage() {
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '6281234567890';
  const mapsEmbed = process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED || 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d126916.27723831235!2d106.7591988!3d-6.2297465!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69f3e945e34b9d%3A0x5371bf0fdad786a2!2sJakarta%20Selatan!5e0!3m2!1sid!2sid!4v1712345678901';

  return (
    <>
      <Navbar />
      <main className="pt-20 min-h-screen bg-cream-50">
        <div className="bg-dark-900 text-white py-14">
          <div className="container-custom text-center">
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-3">Kontak Kami</h1>
            <p className="text-gray-400 text-lg">Kami siap membantu Anda</p>
          </div>
        </div>

        <div className="container-custom py-14">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Info */}
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold mb-6">Informasi Restoran</h2>
                <div className="space-y-5">
                  <div className="flex gap-4 p-5 bg-white rounded-2xl shadow-card">
                    <div className="w-12 h-12 bg-brand-50 rounded-xl flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-6 h-6 text-brand-500" />
                    </div>
                    <div>
                      <div className="font-semibold text-dark-900 mb-1">Alamat</div>
                      <div className="text-gray-600 text-sm leading-relaxed">Jl. Nusantara No. 88, Kebayoran Baru,<br />Jakarta Selatan 12345, Indonesia</div>
                    </div>
                  </div>
                  <div className="flex gap-4 p-5 bg-white rounded-2xl shadow-card">
                    <div className="w-12 h-12 bg-brand-50 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Clock className="w-6 h-6 text-brand-500" />
                    </div>
                    <div>
                      <div className="font-semibold text-dark-900 mb-1">Jam Operasional</div>
                      <div className="text-gray-600 text-sm space-y-0.5">
                        <div className="flex justify-between gap-8"><span>Senin – Jumat</span><span className="font-medium">10.00 – 22.00 WIB</span></div>
                        <div className="flex justify-between gap-8"><span>Sabtu – Minggu</span><span className="font-medium">09.00 – 23.00 WIB</span></div>
                        <div className="flex justify-between gap-8 text-red-500"><span>Hari Besar</span><span className="font-medium">Tutup</span></div>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-4 p-5 bg-white rounded-2xl shadow-card">
                    <div className="w-12 h-12 bg-brand-50 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Phone className="w-6 h-6 text-brand-500" />
                    </div>
                    <div>
                      <div className="font-semibold text-dark-900 mb-1">Telepon</div>
                      <div className="text-gray-600 text-sm">+62 812-3456-7890</div>
                    </div>
                  </div>
                  <div className="flex gap-4 p-5 bg-white rounded-2xl shadow-card">
                    <div className="w-12 h-12 bg-brand-50 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Mail className="w-6 h-6 text-brand-500" />
                    </div>
                    <div>
                      <div className="font-semibold text-dark-900 mb-1">Email</div>
                      <div className="text-gray-600 text-sm">info@warungselera.id</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Social & WA */}
              <div className="grid grid-cols-2 gap-4">
                <a href={`https://wa.me/${whatsapp}?text=Halo%20Warung%20Selera%2C%20saya%20ingin%20bertanya`} target="_blank" rel="noopener"
                  className="flex items-center gap-3 p-4 bg-green-500 hover:bg-green-600 text-white rounded-2xl transition-colors shadow-lg">
                  <MessageCircle className="w-6 h-6" />
                  <div><div className="font-semibold">WhatsApp</div><div className="text-xs text-green-100">Chat langsung</div></div>
                </a>
                <a href="https://instagram.com" target="_blank" rel="noopener"
                  className="flex items-center gap-3 p-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-2xl transition-all shadow-lg">
                  <Instagram className="w-6 h-6" />
                  <div><div className="font-semibold">Instagram</div><div className="text-xs text-pink-100">@warungselera</div></div>
                </a>
              </div>
            </div>

            {/* Map */}
            <div>
              <h2 className="font-display text-2xl font-bold mb-6">Lokasi Kami</h2>
              <div className="rounded-2xl overflow-hidden shadow-card-hover h-[420px]">
                <iframe
                  src={mapsEmbed}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Lokasi Warung Selera Nusantara"
                />
              </div>
              <a href={`https://maps.google.com/?q=Warung+Selera+Nusantara`} target="_blank" rel="noopener"
                className="btn-secondary w-full justify-center mt-4">
                <MapPin className="w-4 h-4" />
                Buka di Google Maps
              </a>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
