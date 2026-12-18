'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Mail, Lock, User, Phone, ArrowRight, ShieldCheck } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { TivoLogo } from '@/components/TivoLogo';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'register') {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName, phone } },
        });
        if (signUpErr) throw signUpErr;
        if (data.user) {
          await supabase.from('profiles').upsert({
            id: data.user.id,
            email,
            full_name: fullName,
            phone,
            role: 'buyer',
          });
        }
        router.replace('/');
      } else {
        const { error: signInErr } = await supabase.auth.signInWithPassword({ email, password });
        if (signInErr) throw signInErr;
        router.replace('/');
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    const { error: gErr } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (gErr) setError(gErr.message);
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#07080C] px-4 py-10">
      <div className="mb-8 flex flex-col items-center text-center">
        <TivoLogo size={64} showText={false} />
        <h1 className="mt-4 text-2xl font-black tracking-widest text-[#F59E0B]">TIVO SHOP</h1>
        <p className="mt-1 text-xs text-zinc-400">Official MLBB & PUBG Top-Up & Game Escrow</p>
      </div>

      <div className="w-full max-w-sm rounded-2xl border border-[#F59E0B]/20 bg-[#10121C] p-6 shadow-2xl">
        <div className="mb-5 grid grid-cols-2 rounded-xl bg-[#07080C] p-1">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              mode === 'login' ? 'bg-[#F59E0B] text-[#07080C]' : 'text-zinc-400'
            }`}
          >
            SIGN IN
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              mode === 'register' ? 'bg-[#F59E0B] text-[#07080C]' : 'text-zinc-400'
            }`}
          >
            REGISTER
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-[#DC2626]/40 bg-[#DC2626]/10 p-3 text-xs text-[#DC2626]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <>
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-500" />
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-[#07080C] py-3 pl-10 pr-3 text-sm text-white focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
              <div className="relative">
                <Phone className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-500" />
                <input
                  type="tel"
                  required
                  placeholder="Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-[#07080C] py-3 pl-10 pr-3 text-sm text-white focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
            </>
          )}

          <div className="relative">
            <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-500" />
            <input
              type="email"
              required
              placeholder="Gmail / Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-[#07080C] py-3 pl-10 pr-3 text-sm text-white focus:border-[#F59E0B] focus:outline-none"
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-500" />
            <input
              type="password"
              required
              minLength={6}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-[#07080C] py-3 pl-10 pr-3 text-sm text-white focus:border-[#F59E0B] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F59E0B] py-3 text-sm font-black text-[#07080C] transition hover:bg-amber-400 disabled:opacity-50"
          >
            <span>{loading ? 'Processing...' : mode === 'login' ? 'SIGN IN' : 'CREATE ACCOUNT'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-zinc-800" />
          <span className="text-[11px] font-semibold text-zinc-500">OR</span>
          <div className="h-px flex-1 bg-zinc-800" />
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-zinc-700 bg-[#07080C] py-3 text-sm font-semibold text-white transition hover:border-[#F59E0B]"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z" />
            <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1C3.3 21.3 7.3 24 12 24z" />
            <path fill="#FBBC05" d="M5.3 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3V6.6H1.3C.5 8.2 0 10 0 12s.5 3.8 1.3 5.4l4-3.1z" />
            <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z" />
          </svg>
          <span>Continue with Google</span>
        </button>

        <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-zinc-500">
          <ShieldCheck className="h-3.5 w-3.5 text-[#F59E0B]" />
          <span>Protected by TIVO Escrow Security</span>
        </div>
      </div>
    </main>
  );
}
