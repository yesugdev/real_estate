import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Үл хөдлөх — Үл хөдлөх хөрөнгийн платформ',
  description: 'Худалдаа, түрээсийн зар, агентын CRM системтэй мэргэжлийн платформ',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="mn">
      <body>{children}</body>
    </html>
  );
}
