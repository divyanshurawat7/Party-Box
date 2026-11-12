'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Disc3, Radio, Sliders, Music, Sparkles, Play, Pause, FileSpreadsheet, User, ShieldCheck } from 'lucide-react';
import { useDJ } from '@/context/DJContext';
import { CatalogueImportModal } from './CatalogueImportModal';
import { AuthModal } from './AuthModal';

export const Navbar = () => {
  const pathname = usePathname();
  const { queue, isPlaying, togglePlay, transitionState, currentUser, isAdmin } = useDJ();

  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const navLinks = [
    { href: '/', label: 'Overview', icon: Radio },
    { href: '/discover', label: 'Discover', icon: Music },
    {
      href: '/queue',
      label: 'Cue Sheet',
      icon: Disc3,
      badge: queue.length > 0 ? queue.length : undefined,
    },
    { href: '/configure', label: 'Mix Engine', icon: Sliders },
    { href: '/player', label: 'DJ Console', icon: Sparkles, highlight: true },
    { href: '/admin', label: 'Studio Archive', icon: ShieldCheck },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-[#1c1c1c] bg-[#090909]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#141414] border border-[#242424] group-hover:border-[#FF6B2C]/50 transition-colors">
              <Disc3
                className={`h-6 w-6 text-[#FF6B2C] ${isPlaying ? 'animate-spin' : ''}`}
                style={{ animationDuration: '3s' }}
              />
              <div className="absolute inset-0 rounded-xl bg-[#FF6B2C]/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div>
              <span className="text-xl font-black font-display tracking-wider text-white">
                PARTY<span className="text-[#FF6B2C]">MODE</span>
              </span>
              <div className="flex items-center gap-1.5 -mt-1">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B2C] animate-pulse" />
                <span className="text-[9px] uppercase font-mono font-bold tracking-widest text-[#999999]">
                  AI AUTOMATIC DJ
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
                  className={`relative flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-mono transition-all ${
                    isActive
                      ? 'text-white bg-[#141414] border border-[#282828] font-bold'
                      : 'text-[#999999] hover:text-white hover:bg-[#111111]'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-[#FF6B2C]' : 'text-neutral-400'}`} />
                  <span className="tracking-wide uppercase">{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="ml-0.5 rounded-full bg-[#FF6B2C] px-1.5 py-0.2 text-[10px] font-bold text-white leading-none">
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

          {/* Right Action Controls */}
          <div className="flex items-center gap-2.5">
            {/* Excel / CSV Catalogue Import Button */}
            <button
              onClick={() => setIsImportModalOpen(true)}
              title="Excel & CSV Catalogue Import/Export"
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#141414] border border-[#242424] hover:border-[#FF6B2C] text-xs font-mono text-neutral-300 hover:text-white transition-all"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-[#FF6B2C]" />
              <span>EXCEL CSV</span>
            </button>

            {/* User Account / Profile Button */}
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#141414] border border-[#242424] hover:border-[#333333] text-xs font-mono text-neutral-300 hover:text-white transition-all"
            >
              <div className="h-5 w-5 rounded-full bg-neutral-800 flex items-center justify-center text-xs">
                <User className="h-3.5 w-3.5 text-neutral-400" />
              </div>
              <span className="hidden sm:inline">{currentUser?.username || 'ACCOUNT'}</span>
              {isAdmin && (
                <span className="hidden sm:inline-block text-[9px] font-mono px-1.5 py-0.2 rounded bg-[#FF6B2C]/20 text-[#FF6B2C] font-bold">
                  ADMIN
                </span>
              )}
            </button>

            {isPlaying && (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#141414] border border-[#242424] text-xs">
                <span className="h-2 w-2 rounded-full bg-[#FF6B2C] animate-ping" />
                <span className="text-neutral-300 font-mono tracking-tight text-[10px] font-bold">
                  {transitionState.status}
                </span>
              </div>
            )}

            <button
              onClick={() => togglePlay()}
              className="flex items-center gap-2 rounded-xl bg-[#FF6B2C] px-4 py-2 text-xs font-mono font-bold text-white shadow-[0_0_20px_-3px_rgba(255,107,44,0.4)] hover:bg-[#ff7d45] active:scale-95 transition-all"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5 fill-white" />
                  <span>PAUSE</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-white" />
                  <span>START PARTY</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Global Modals */}
      <CatalogueImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
      />
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </>
  );
};