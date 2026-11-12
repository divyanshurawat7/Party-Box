import type { Metadata } from 'next';
import './globals.css';
import { DJProvider } from '@/context/DJContext';
import { Navbar } from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'PARTYMODE — AI Automatic DJ Platform',
  description:
    'Continuous hybrid hook-based DJ mixes from user-selected, licensed music. You pick your favourite tracks. Let AI mix the party.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#090909] text-white antialiased selection:bg-[#FF6B2C] selection:text-white flex flex-col">
        <DJProvider>
          <div className="relative min-h-screen flex flex-col bg-[#090909]">
            {/* Subtle Orange Ambient Glow in upper background */}
            <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-[#FF6B2C]/10 blur-[130px] rounded-full z-0" />
            <Navbar />
            <main className="relative z-10 flex-1">{children}</main>
          </div>
        </DJProvider>
      </body>
    </html>
  );
}

