'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Disc3, Radio, Sliders, Music, Sparkles, Play, Pause } from 'lucide-react';
import { useDJ } from '@/context/DJContext';

export const Navbar = () => {
  const pathname = usePathname();
  const { queue, isPlaying, togglePlay, transitionState } = useDJ();

  const navLinks = [
    { href: '/', label: 'Home', icon: Radio },
    { href: '/discover', label: 'Discover', icon: Music },
    {
      href: '/queue',
      label: 'My Queue',
      icon: Disc3,
      badge: queue.length > 0 ? queue.length : undefined,
    },
    { href: '/configure', label: 'Mix Settings', icon: Sliders },
    { href: '/player', label: 'AI DJ Deck', icon: Sparkles, highlight: true },
    { href: '/admin', label: 'Catalogue & Stems', icon: Sliders },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#222222] bg-[#090909]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#171717] border border-[#262626] group-hover:border-[#FF6B2C]/50 transition-colors">
            <Disc3 className={`h-6 w-6 text-[#FF6B2C] ${isPlaying ? 'animate-spin' : ''}`} style={{ animationDuration: '3s' }} />
            <div className="absolute inset-0 rounded-xl bg-[#FF6B2C]/10 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
          <div>
            <span className="text-xl font-black tracking-wider text-white">
              PARTY<span className="text-[#FF6B2C]">MODE</span>
            </span>
            <div className="flex items-center gap-1.5 -mt-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B2C] animate-pulse" />
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#9CA3AF]">
                AI DJ Engine
              </span>
            </div>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-all ${
                  isActive
                    ? 'text-white bg-[#171717] border border-[#2e2e2e]'
                    : 'text-[#9CA3AF] hover:text-white hover:bg-[#141414]'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-[#FF6B2C]' : 'text-neutral-400'}`} />
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span className="ml-1 rounded-full bg-[#FF6B2C] px-1.5 py-0.2 text-[11px] font-bold text-white leading-none">
                    {item.badge}
                  </span>
                )}
                {item.highlight && !isActive && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B2C] shadow-[0_0_8px_#FF6B2C]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right CTA & Mini Player Status */}
        <div className="flex items-center gap-3">
          {isPlaying && (
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#171717] border border-[#2e2e2e] text-xs">
              <span className="h-2 w-2 rounded-full bg-[#FF6B2C] animate-ping" />
              <span className="text-neutral-300 font-mono tracking-tight">
                {transitionState.status}
              </span>
            </div>
          )}

          <button
            onClick={() => togglePlay()}
            className="flex items-center gap-2 rounded-xl bg-[#FF6B2C] px-4 py-2 text-sm font-bold text-white shadow-[0_0_20px_-3px_rgba(255,107,44,0.4)] hover:bg-[#ff7d45] active:scale-95 transition-all"
          >
            {isPlaying ? (
              <>
                <Pause className="h-4 w-4 fill-white" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-white" />
                <span>Start Party</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
