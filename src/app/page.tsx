import Link from 'next/link';
import { Disc3 } from 'lucide-react';

export default function WelcomePage() {
  return (
    <main className="min-h-screen bg-[#08090c] flex items-center justify-center px-6">
      <div className="w-full max-w-xl rounded-2xl hardware-chassis border border-white/[0.08] px-8 py-12 sm:px-12 text-center space-y-8">
        <div className="inline-flex items-center justify-center gap-3 px-4 py-2 rounded-full bg-[#0a0c10] border border-white/[0.1] shadow-[inset_0_1px_4px_rgba(0,0,0,0.85)]">
          <Disc3 className="h-4 w-4 text-[#38bdf8]" />
          <span className="font-mono text-xs font-bold tracking-[0.26em] text-[#e2e8f0] uppercase">
            PARTYMODE
          </span>
        </div>

        <div className="space-y-4">
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#f8fafc]">
            Your Music. Your Mix. Your Control.
          </h1>
          <p className="text-base sm:text-lg text-[#8b94a3] max-w-md mx-auto">
            Load your music folder, choose your tracks and start mixing.
          </p>
        </div>

        <div className="pt-1">
          <Link
            href="/dj"
            className="inline-flex items-center justify-center px-9 py-3.5 rounded-lg bg-[#16202c] hover:bg-[#1c2b3c] border border-[#38bdf8]/55 hover:border-[#38bdf8] text-[#f8fafc] font-mono text-sm font-bold tracking-[0.2em] uppercase shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_10px_28px_rgba(0,0,0,0.6)] transition-all"
          >
            START DJ
          </Link>
        </div>
      </div>
    </main>
  );
}
