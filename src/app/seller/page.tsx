'use client';
import React, { useState } from 'react';
import { ShieldCheck, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { TivoLogo } from '@/components/TivoLogo';
import { BANK_METHODS } from '@/components/BankBadges';

export default function SellerCenterPage() {
  const [step, setStep] = useState(1);
  const [shopName, setShopName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [tgLink, setTgLink] = useState('');
  const [fbLink, setFbLink] = useState('');
  const [tiktokLink, setTiktokLink] = useState('');
  const [viberLink, setViberLink] = useState('');
  const [bankName, setBankName] = useState('KBZPay');
  const [bankAccName, setBankAccName] = useState('');
  const [bankAccNum, setBankAccNum] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const handleOpenShop = async () => {
    setError('');
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) {
      window.location.href = '/login';
      return;
    }
    const { error: insErr } = await supabase.from('sellers').upsert({
      user_id: auth.user.id,
      shop_name: shopName,
      owner_name: ownerName,
      phone,
      tg_link: tgLink,
      fb_link: fbLink,
      tiktok_link: tiktokLink,
      viber_link: viberLink,
      bank_name: bankName,
      bank_account_name: bankAccName,
      bank_account_number: bankAccNum,
      is_verified: true,
    });
    if (insErr) {
      setError(insErr.message);
      return;
    }
    await supabase.from('profiles').update({ role: 'seller' }).eq('id', auth.user.id);
    setDone(true);
  };

  return (
    <main className="min-h-screen bg-[#07080C] px-4 py-8 text-white">
      <div className="mx-auto max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <TivoLogo size={36} />
          <span className="rounded-lg border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-2.5 py-1 text-[11px] font-bold text-[#F59E0B]">
            SELLER CENTER
          </span>
        </div>

        {done ? (
          <div className="rounded-2xl border border-emerald-500/30 bg-[#10121C] p-6 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
            <h2 className="mt-3 text-lg font-black text-white">Seller Shop Activated</h2>
            <p className="mt-1 text-xs text-zinc-400">
              Your 3-step verification is complete. You can now publish MLBB/PUBG Top-Up prices and Game Accounts.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-zinc-800 bg-[#10121C] p-6">
            <div className="mb-6 flex items-center justify-between text-xs font-bold">
              {[1, 2, 3].map((s) => (
                <div
                  key={s}
                  className={`flex items-center gap-1.5 ${step >= s ? 'text-[#F59E0B]' : 'text-zinc-600'}`}
                >
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] ${
                      step >= s ? 'bg-[#F59E0B] text-[#07080C]' : 'bg-zinc-800 text-zinc-400'
                    }`}
                  >
                    {s}
                  </span>
                  <span>{s === 1 ? 'Identity' : s === 2 ? 'Socials' : 'Bank'}</span>
                </div>
              ))}
            </div>

            {error && <p className="mb-4 text-xs text-[#DC2626]">{error}</p>}

            {step === 1 && (
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Shop Name"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-[#07080C] p-3 text-xs text-white focus:border-[#F59E0B] focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Owner Full Name"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-[#07080C] p-3 text-xs text-white focus:border-[#F59E0B] focus:outline-none"
                />
                <input
                  type="tel"
                  placeholder="Verified Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-[#07080C] p-3 text-xs text-white focus:border-[#F59E0B] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F59E0B] py-3 text-xs font-black text-[#07080C]"
                >
                  Next Step <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-3">
                <input
                  type="url"
                  placeholder="Telegram Direct Link (https://t.me/...)"
                  value={tgLink}
                  onChange={(e) => setTgLink(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-[#07080C] p-3 text-xs text-white focus:border-[#F59E0B] focus:outline-none"
                />
                <input
                  type="url"
                  placeholder="Facebook Page / Profile Link"
                  value={fbLink}
                  onChange={(e) => setFbLink(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-[#07080C] p-3 text-xs text-white focus:border-[#F59E0B] focus:outline-none"
                />
                <input
                  type="url"
                  placeholder="TikTok Profile Link"
                  value={tiktokLink}
                  onChange={(e) => setTiktokLink(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-[#07080C] p-3 text-xs text-white focus:border-[#F59E0B] focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Viber Direct Link / Number"
                  value={viberLink}
                  onChange={(e) => setViberLink(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-[#07080C] p-3 text-xs text-white focus:border-[#F59E0B] focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex items-center justify-center gap-1 rounded-xl bg-zinc-800 py-3 text-xs font-bold"
                  >
                    <ArrowLeft className="h-4 w-4" /> Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="flex items-center justify-center gap-1 rounded-xl bg-[#F59E0B] py-3 text-xs font-black text-[#07080C]"
                  >
                    Next <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-3">
                <select
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-[#07080C] p-3 text-xs text-white focus:border-[#F59E0B] focus:outline-none"
                >
                  {BANK_METHODS.map((b) => (
                    <option key={b.id} value={b.name}>
                      {b.name} ({b.region})
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Account Holder Name"
                  value={bankAccName}
                  onChange={(e) => setBankAccName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-[#07080C] p-3 text-xs text-white focus:border-[#F59E0B] focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Bank Account / Wallet Number"
                  value={bankAccNum}
                  onChange={(e) => setBankAccNum(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-[#07080C] p-3 text-xs text-white focus:border-[#F59E0B] focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="flex items-center justify-center gap-1 rounded-xl bg-zinc-800 py-3 text-xs font-bold"
                  >
                    <ArrowLeft className="h-4 w-4" /> Back
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenShop}
                    className="flex items-center justify-center gap-1 rounded-xl bg-[#DC2626] py-3 text-xs font-black text-white"
                  >
                    <ShieldCheck className="h-4 w-4" /> Open Shop
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
