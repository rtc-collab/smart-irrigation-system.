import './globals.css';
import SiteNav from '../components/SiteNav';

export const metadata = {
  title: 'Irrigation Diverter Monitor · ESP32',
  description: 'Automatic irrigation diverter gate with two-point water level monitoring.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans">
        <SiteNav />
        <main>{children}</main>
        <footer className="mx-auto mt-24 max-w-6xl border-t border-white/10 px-5 py-8 text-sm text-slate-400">
          <p className="text-slate-200">Maysahra Ramadani · NRP 2036241032</p>
          <p>Valerian Yassar Aghazy · NRP 2036241034</p>
          <p className="mt-3">
            Rekayasa Teknologi Cerdas (VH231904) · D4 Teknologi Rekayasa Konstruksi Bangunan Air ·
            Departemen Teknik Infrastruktur Sipil, Fakultas Vokasi, Institut Teknologi Sepuluh Nopember, Surabaya 2026
          </p>
        </footer>
      </body>
    </html>
  );
}
