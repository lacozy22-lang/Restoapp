'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingCart, Menu, X, ChefHat } from 'lucide-react';
import { useCartStore } from '@/lib/cart-store';
import { clsx } from 'clsx';

const navLinks = [
  { href: '/', label: 'Beranda' },
  { href: '/menu', label: 'Menu' },
  { href: '/gallery', label: 'Galeri' },
  { href: '/reservation', label: 'Reservasi' },
  { href: '/contact', label: 'Kontak' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const totalItems = useCartStore((s) => s.totalItems());

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={clsx(
      'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
      scrolled ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-cream-200' : 'bg-transparent'
    )}>
      <div className="container-custom">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 bg-brand-500 rounded-xl flex items-center justify-center shadow-warm group-hover:scale-105 transition-transform">
              <ChefHat className="w-5 h-5 text-white" />
            </div>
            <div className="hidden sm:block">
              <div className={clsx('font-display font-bold text-lg leading-tight transition-colors', scrolled ? 'text-dark-900' : 'text-dark-900')}>
                Warung Selera
              </div>
              <div className="text-xs text-brand-500 font-medium -mt-0.5">Nusantara</div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={clsx(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                  pathname === link.href
                    ? 'bg-brand-50 text-brand-600'
                    : 'text-dark-700 hover:bg-cream-100 hover:text-dark-900'
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            <Link href="/cart" className="relative p-2.5 rounded-xl bg-brand-50 hover:bg-brand-100 transition-colors">
              <ShoppingCart className="w-5 h-5 text-brand-600" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-brand-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {totalItems > 9 ? '9+' : totalItems}
                </span>
              )}
            </Link>
            <Link href="/menu" className="hidden md:flex btn-primary text-sm py-2 px-5">
              Pesan Sekarang
            </Link>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2.5 rounded-xl hover:bg-cream-100 transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-cream-200 bg-white/95 backdrop-blur-md pb-4 animate-fade-in">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={clsx(
                  'block px-4 py-3 text-sm font-medium rounded-lg mx-2 my-0.5 transition-colors',
                  pathname === link.href ? 'bg-brand-50 text-brand-600' : 'text-dark-700 hover:bg-cream-100'
                )}
              >
                {link.label}
              </Link>
            ))}
            <div className="mx-2 mt-2">
              <Link href="/menu" onClick={() => setMobileOpen(false)} className="btn-primary w-full justify-center text-sm">
                Pesan Sekarang
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
