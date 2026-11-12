import type { Metadata } from 'next';
import './globals.css';
import { DJProvider } from '@/context/DJContext';
import { Navbar } from '@/components/Navbar';
import { PlayerDock } from '@/components/PlayerDock';

export const metadata: Metadata = {
  title: 'PARTYMODE — The Intelligent Automatic DJ Platform',
  description:
    'You pick the tracks. We make the mix. Continuous hybrid hook-based DJ mixes from user-selected, licensed music.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#090909] text-white antialiased selection:bg-[#FF6B2C] selection:text-white flex flex-col bg-studio-grid">
        <DJProvider>
          <div className="relative min-h-screen flex flex-col bg-[#090909]">
            {/* Subtle Studio Ambient Light */}
            <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[700px] h-[280px] bg-[#FF6B2C]/8 blur-[140px] rounded-full z-0" />
            <Navbar />
            <main className="relative z-10 flex-1 pb-16">{children}</main>
            <PlayerDock />
          </div>
        </DJProvider>
      </body>
    </html>
  );
}
