import type { Metadata } from 'next';
import { Playfair_Display, DM_Sans } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import WhatsAppButton from '@/components/ui/WhatsAppButton';
import '../styles/globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: { default: 'Warung Selera Nusantara', template: '%s | Warung Selera Nusantara' },
  description: 'Cita rasa autentik nusantara. Pesan online, reservasi meja, dan nikmati pengalaman kuliner terbaik.',
  keywords: ['restoran', 'nusantara', 'masakan indonesia', 'delivery', 'reservasi'],
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    siteName: 'Warung Selera Nusantara',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${playfair.variable} ${dmSans.variable}`}>
      <body>
        {children}
        <WhatsAppButton />
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3000,
            style: { fontFamily: 'var(--font-dm-sans)', borderRadius: '12px', padding: '12px 16px' },
            success: { iconTheme: { primary: '#f97316', secondary: '#fff' } },
          }}
        />
      </body>
    </html>
  );
}
