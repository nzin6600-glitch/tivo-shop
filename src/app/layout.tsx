import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'TIVO SHOP — MLBB & PUBG Top-Up & Escrow',
  description: 'Official MLBB & PUBG Mobile Top-Up & Verified Game Account Escrow Marketplace',
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  themeColor: '#07080C',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="my" className="dark">
      <body className="min-h-screen bg-[#07080C] text-white antialiased">{children}</body>
    </html>
  );
}
