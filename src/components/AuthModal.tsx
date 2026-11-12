'use client';

import React, { useState } from 'react';
import { X, User, Lock, Mail, Shield, CheckCircle2, AlertCircle, LogOut, ArrowRight } from 'lucide-react';
import { useDJ } from '@/context/DJContext';
import { UserRole } from '@/lib/auth/AuthService';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { currentUser, login, register, logout, switchRole } = useDJ();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [role, setRole] = useState<UserRole>('user');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    try {
      if (mode === 'login') {
        login(email, password);
        setSuccess('Logged in successfully!');
        setTimeout(onClose, 800);
      } else {
        register(username, email, password, role);
        setSuccess('Account created and logged in!');
        setTimeout(onClose, 800);
      }
    } catch (err: unknown) {
      setError((err as Error).message);
    }
  };

  const handleQuickAdmin = () => {
    try {
      login('admin@partymode.fm', 'admin123');
      setSuccess('Logged in as Administrator!');
      setTimeout(onClose, 800);
    } catch (err: unknown) {
      setError((err as Error).message);
    }
  };

  const handleQuickUser = () => {
    try {
      login('user@partymode.fm', 'user123');
      setSuccess('Logged in as Standard User!');
      setTimeout(onClose, 800);
    } catch (err: unknown) {
      setError((err as Error).message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-md rounded-2xl bg-[#141414] border border-[#262626] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#222222] bg-[#111111]">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-[#1c1c1c] border border-[#2a2a2a] flex items-center justify-center text-[#FF6B2C]">
              <User className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                {currentUser ? 'Your Profile' : mode === 'login' ? 'Sign In to PARTYMODE' : 'Create Account'}
              </h3>
              <p className="text-[11px] text-neutral-400">
                {currentUser ? `Signed in as ${currentUser.email}` : 'Access DJ sessions and admin controls'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="h-8 w-8 rounded-lg bg-[#1a1a1a] hover:bg-[#252525] flex items-center justify-center text-neutral-400 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Logged in state */}
        {currentUser ? (
          <div className="p-6 space-y-5">
            <div className="flex items-center gap-4 p-4 rounded-xl bg-[#171717] border border-[#262626]">
              <div className="h-12 w-12 rounded-full overflow-hidden bg-neutral-800 border-2 border-[#FF6B2C]">
                <img
                  src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                  alt={currentUser.username}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-white">{currentUser.username}</h4>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                      currentUser.role === 'admin'
                        ? 'bg-[#FF6B2C]/20 text-[#FF6B2C] border border-[#FF6B2C]/40'
                        : 'bg-neutral-800 text-neutral-300'
                    }`}
                  >
                    {currentUser.role}
                  </span>
                </div>
                <p className="text-xs text-neutral-400">{currentUser.email}</p>
              </div>
            </div>

            {/* Role Switcher (for testing convenience) */}
            <div className="p-4 rounded-xl bg-[#171717] border border-[#262626] space-y-2">
              <span className="text-[11px] font-mono uppercase text-neutral-400 font-bold block">
                Testing Role Switcher:
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => switchRole('admin')}
                  className={`py-2 rounded-lg text-xs font-bold transition-all border ${
                    currentUser.role === 'admin'
                      ? 'bg-[#FF6B2C] text-white border-[#FF6B2C]'
                      : 'bg-[#222222] text-neutral-400 border-[#2e2e2e] hover:text-white'
                  }`}
                >
                  Admin Role
                </button>
                <button
                  onClick={() => switchRole('user')}
                  className={`py-2 rounded-lg text-xs font-bold transition-all border ${
                    currentUser.role === 'user'
                      ? 'bg-[#FF6B2C] text-white border-[#FF6B2C]'
                      : 'bg-[#222222] text-neutral-400 border-[#2e2e2e] hover:text-white'
                  }`}
                >
                  User Role
                </button>
              </div>
            </div>

            <button
              onClick={() => {
                logout();
                onClose();
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-red-950/40 border border-red-800/40 hover:bg-red-900/50 text-red-300 font-bold text-xs transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span>Log Out</span>
            </button>
          </div>
        ) : (
          /* Form for Login / Register */
          <div className="p-6 space-y-5">
            {/* Quick Demo Login Presets */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono uppercase text-neutral-500 font-bold block">
                Quick One-Click Test Accounts:
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleQuickAdmin}
                  className="py-2 px-3 rounded-xl bg-[#1a1a1a] hover:bg-[#222222] border border-[#2e2e2e] text-left transition-colors"
                >
                  <span className="text-xs font-bold text-[#FF6B2C] block">⚡ Login as Admin</span>
                  <span className="text-[10px] text-neutral-400 font-mono">admin@partymode.fm</span>
                </button>
                <button
                  type="button"
                  onClick={handleQuickUser}
                  className="py-2 px-3 rounded-xl bg-[#1a1a1a] hover:bg-[#222222] border border-[#2e2e2e] text-left transition-colors"
                >
                  <span className="text-xs font-bold text-white block">👤 Login as User</span>
                  <span className="text-[10px] text-neutral-400 font-mono">user@partymode.fm</span>
                </button>
              </div>
            </div>

            <div className="flex border-b border-[#222222]">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`flex-1 py-2 text-xs font-bold border-b-2 transition-all ${
                  mode === 'login' ? 'border-[#FF6B2C] text-[#FF6B2C]' : 'border-transparent text-neutral-400'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`flex-1 py-2 text-xs font-bold border-b-2 transition-all ${
                  mode === 'register' ? 'border-[#FF6B2C] text-[#FF6B2C]' : 'border-transparent text-neutral-400'
                }`}
              >
                Register
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/50 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/50 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'register' && (
                <div>
                  <label className="text-[11px] font-mono text-neutral-400 block mb-1">Username</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. dj_sonic"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full rounded-xl bg-[#181818] border border-[#2a2a2a] pl-9 pr-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#FF6B2C]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="text-[11px] font-mono text-neutral-400 block mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
                  <input
                    type="email"
                    required
                    placeholder="you@partymode.fm"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl bg-[#181818] border border-[#2a2a2a] pl-9 pr-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#FF6B2C]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-mono text-neutral-400 block mb-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl bg-[#181818] border border-[#2a2a2a] pl-9 pr-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#FF6B2C]"
                  />
                </div>
              </div>

              {mode === 'register' && (
                <div>
                  <label className="text-[11px] font-mono text-neutral-400 block mb-1">Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full rounded-xl bg-[#181818] border border-[#2a2a2a] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
                  >
                    <option value="user">Standard User (Select & Play Mixes)</option>
                    <option value="admin">Administrator (Upload & Manage Catalogue)</option>
                  </select>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#FF6B2C] hover:bg-[#ff7d45] text-white font-bold text-xs shadow-[0_0_15px_-3px_rgba(255,107,44,0.4)] transition-all flex items-center justify-center gap-2"
              >
                <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

