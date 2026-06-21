import Link from 'next/link';
import { ChefHat, MapPin, Phone, Clock, Instagram, Facebook, MessageCircle } from 'lucide-react';

export default function Footer() {
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '6281234567890';
  return (
    <footer className="bg-dark-900 text-white">
      <div className="container-custom py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-brand-500 rounded-xl flex items-center justify-center">
                <ChefHat className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="font-display font-bold text-lg leading-tight">Warung Selera</div>
                <div className="text-xs text-brand-400">Nusantara</div>
              </div>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              Cita rasa autentik nusantara yang memanjakan lidah. Dari dapur kami untuk meja Anda.
            </p>
            <div className="flex items-center gap-3 mt-5">
              <a href="https://instagram.com" target="_blank" rel="noopener" className="w-9 h-9 bg-dark-700 hover:bg-brand-500 rounded-lg flex items-center justify-center transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="https://facebook.com" target="_blank" rel="noopener" className="w-9 h-9 bg-dark-700 hover:bg-brand-500 rounded-lg flex items-center justify-center transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
              <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener" className="w-9 h-9 bg-dark-700 hover:bg-green-500 rounded-lg flex items-center justify-center transition-colors">
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Links */}
          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wider text-gray-400 mb-4">Menu</h3>
            <ul className="space-y-2.5">
              {['Makanan', 'Minuman', 'Dessert', 'Promo'].map((item) => (
                <li key={item}>
                  <Link href={`/menu?category=${item.toLowerCase()}`} className="text-gray-300 hover:text-brand-400 text-sm transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wider text-gray-400 mb-4">Layanan</h3>
            <ul className="space-y-2.5">
              {[
                { label: 'Pesan Online', href: '/menu' },
                { label: 'Reservasi Meja', href: '/reservation' },
                { label: 'Galeri', href: '/gallery' },
                { label: 'Kontak', href: '/contact' },
              ].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-gray-300 hover:text-brand-400 text-sm transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wider text-gray-400 mb-4">Informasi</h3>
            <ul className="space-y-3">
              <li className="flex gap-3 text-sm text-gray-300">
                <MapPin className="w-4 h-4 text-brand-400 flex-shrink-0 mt-0.5" />
                <span>Jl. Nusantara No. 88, Jakarta Selatan 12345</span>
              </li>
              <li className="flex gap-3 text-sm text-gray-300">
                <Phone className="w-4 h-4 text-brand-400 flex-shrink-0 mt-0.5" />
                <span>+62 812-3456-7890</span>
              </li>
              <li className="flex gap-3 text-sm text-gray-300">
                <Clock className="w-4 h-4 text-brand-400 flex-shrink-0 mt-0.5" />
                <div>
                  <div>Senin – Jumat: 10.00 – 22.00</div>
                  <div>Sabtu – Minggu: 09.00 – 23.00</div>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-dark-700">
        <div className="container-custom py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-gray-500">
          <span>© {new Date().getFullYear()} Warung Selera Nusantara. Hak Cipta Dilindungi.</span>
          <span>Dibuat dengan ❤️ untuk kuliner Indonesia</span>
        </div>
      </div>
    </footer>
  );
}
