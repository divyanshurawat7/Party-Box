import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'PARTYMODE — Personal DJ Controller',
  description: 'Load your music folder, choose your tracks and start mixing.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#08090c] text-[#f1f5f9] antialiased selection:bg-[#38bdf8]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
