'use client';
import React, { useState } from 'react';
import { ShieldAlert, Bell, Wrench, RefreshCw } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { TivoLogo } from '@/components/TivoLogo';

export default function AdminPortalPage() {
  const [authorized, setAuthorized] = useState(false);
  const [password, setPassword] = useState('');
  const [maintenance, setMaintenance] = useState(false);
  const [appVersion, setAppVersion] = useState('1.0.0');
  const [notiTitle, setNotiTitle] = useState('');
  const [notiBody, setNotiBody] = useState('');
  const [feedback, setFeedback] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === '@nayzin.200621') {
      setAuthorized(true);
    } else {
      setFeedback('Invalid Admin Password');
    }
  };

  const toggleMaintenance = async () => {
    const next = !maintenance;
    await supabase
      .from('admin_controls')
      .upsert({ config_key: 'maintenance_mode', config_value: String(next) });
    setMaintenance(next);
    setFeedback(`Maintenance Mode: ${next ? 'ON' : 'OFF'}`);
  };

  const updateVersion = async () => {
    await supabase
      .from('admin_controls')
      .upsert({ config_key: 'app_version', config_value: appVersion });
    setFeedback(`App version updated to ${appVersion}`);
  };

  const sendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: notiTitle, body: notiBody, broadcast: true }),
    });
    setNotiTitle('');
    setNotiBody('');
    setFeedback('Broadcast push notification sent.');
  };

  if (!authorized) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#07080C] p-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm space-y-4 rounded-2xl border border-[#DC2626]/40 bg-[#10121C] p-6"
        >
          <TivoLogo size={40} />
          <h1 className="text-sm font-black tracking-wider text-[#DC2626]">ADMIN PORTAL ACCESS</h1>
          {feedback && <p className="text-xs text-[#DC2626]">{feedback}</p>}
          <input
            type="password"
            required
            placeholder="Admin Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-[#07080C] p-3 text-xs text-white focus:border-[#DC2626] focus:outline-none"
          />
          <button
            type="submit"
            className="w-full rounded-xl bg-[#DC2626] py-3 text-xs font-black text-white"
          >
            UNLOCK ADMIN
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#07080C] p-5 text-white">
      <div className="mx-auto max-w-xl space-y-5">
        <div className="flex items-center justify-between">
          <TivoLogo size={34} />
          <span className="inline-flex items-center gap-1 rounded-lg bg-[#DC2626]/20 px-3 py-1 text-xs font-black text-[#DC2626]">
            <ShieldAlert className="h-4 w-4" /> ADMIN CONTROL
          </span>
        </div>

        {feedback && (
          <div className="rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-3 text-xs text-[#F59E0B]">
            {feedback}
          </div>
        )}

        {/* Maintenance Control */}
        <section className="flex items-center justify-between rounded-2xl border border-zinc-800 bg-[#10121C] p-4">
          <div className="flex items-center gap-3">
            <Wrench className="h-5 w-5 text-[#F59E0B]" />
            <div>
              <h2 className="text-xs font-bold">Maintenance Mode</h2>
              <p className="text-[11px] text-zinc-400">Temporarily pause app access for updates.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={toggleMaintenance}
            className={`rounded-xl px-4 py-2 text-xs font-black ${
              maintenance ? 'bg-[#DC2626] text-white' : 'bg-emerald-600 text-white'
            }`}
          >
            {maintenance ? 'DISABLE' : 'ENABLE'}
          </button>
        </section>

        {/* Version Control */}
        <section className="space-y-3 rounded-2xl border border-zinc-800 bg-[#10121C] p-4">
          <div className="flex items-center gap-2 text-xs font-bold">
            <RefreshCw className="h-4 w-4 text-[#F59E0B]" /> App Version Control
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={appVersion}
              onChange={(e) => setAppVersion(e.target.value)}
              className="flex-1 rounded-xl border border-zinc-800 bg-[#07080C] px-3 py-2 text-xs text-white"
            />
            <button
              type="button"
              onClick={updateVersion}
              className="rounded-xl bg-[#F59E0B] px-4 py-2 text-xs font-black text-[#07080C]"
            >
              SAVE
            </button>
          </div>
        </section>

        {/* Push Notification Broadcast */}
        <form onSubmit={sendBroadcast} className="space-y-3 rounded-2xl border border-zinc-800 bg-[#10121C] p-4">
          <div className="flex items-center gap-2 text-xs font-bold">
            <Bell className="h-4 w-4 text-[#F59E0B]" /> Push Notification Broadcast
          </div>
          <input
            type="text"
            required
            placeholder="Notification Title"
            value={notiTitle}
            onChange={(e) => setNotiTitle(e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-[#07080C] p-2.5 text-xs text-white"
          />
          <textarea
            required
            rows={2}
            placeholder="Notification Message"
            value={notiBody}
            onChange={(e) => setNotiBody(e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-[#07080C] p-2.5 text-xs text-white"
          />
          <button
            type="submit"
            className="w-full rounded-xl bg-[#F59E0B] py-2.5 text-xs font-black text-[#07080C]"
          >
            SEND PUSH NOTIFICATION
          </button>
        </form>
      </div>
    </main>
  );
}
