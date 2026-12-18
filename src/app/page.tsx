'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Search,
  Bell,
  Copy,
  Check,
  MessageSquare,
  Store,
  Shield,
  Gamepad2,
  Gem,
  Globe,
  ExternalLink,
  X,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { TivoLogo } from '@/components/TivoLogo';
import { BankSelector } from '@/components/BankBadges';
import { DICT, Locale } from '@/lib/i18n';

interface CatalogItem {
  id: number;
  seller_id: number | null;
  game: 'mlbb' | 'pubg';
  item_key: string;
  title: string;
  subtitle: string;
  amount_label: string;
  price_mmk: number;
  price_thb: number;
  discount_pct: number;
  sold_count: number;
  sellers?: { shop_name: string } | null;
}

interface GameAccount {
  id: number;
  seller_id: number;
  game: 'mlbb' | 'pubg';
  title: string;
  description: string;
  game_id_display: string;
  video_url: string;
  image_urls: string[];
  price_mmk: number;
  sellers?: {
    shop_name: string;
    tg_link: string;
    fb_link: string;
    tiktok_link: string;
    viber_link: string;
  };
}

export default function BuyerHomePage() {
  const [locale, setLocale] = useState<Locale>('my');
  const [tab, setTab] = useState<'mlbb' | 'pubg' | 'accounts'>('mlbb');
  const [search, setSearch] = useState('');
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [accounts, setAccounts] = useState<GameAccount[]>([]);
  const [selectedItem, setSelectedItem] = useState<CatalogItem | null>(null);
  const [gameId, setGameId] = useState('');
  const [zoneId, setZoneId] = useState('');
  const [bankId, setBankId] = useState('kbzpay');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [delivering, setDelivering] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [maintenance, setMaintenance] = useState(false);
  const [zoomImg, setZoomImg] = useState<string | null>(null);

  const t = DICT[locale];

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    loadData();
  }, []);

  async function loadData() {
    const { data: ctrl } = await supabase
      .from('admin_controls')
      .select('config_value')
      .eq('config_key', 'maintenance_mode')
      .single();
    if (ctrl?.config_value === 'true') {
      setMaintenance(true);
      return;
    }

    const { data: cat } = await supabase
      .from('topup_catalogs')
      .select('*, sellers(shop_name)')
      .eq('is_active', true)
      .order('price_mmk', { ascending: true });
    if (cat) setCatalog(cat as any);

    const { data: accs } = await supabase
      .from('game_accounts')
      .select('*, sellers(shop_name, tg_link, fb_link, tiktok_link, viber_link)')
      .eq('is_sold', false)
      .eq('is_suspended', false)
      .order('created_at', { ascending: false });
    if (accs) setAccounts(accs as any);
  }

  const enableNotifications = async () => {
    if (!('Notification' in window)) return;
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      setStatusMsg('Push Notifications Enabled');
      setTimeout(() => setStatusMsg(''), 3000);
    }
  };

  const handleCopy = (idText: string) => {
    navigator.clipboard.writeText(idText);
    setCopiedId(idText);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleDeliverTopUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;
    setDelivering(true);
    setStatusMsg('');
    try {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) {
        window.location.href = '/login';
        return;
      }
      const res = await fetch('/api/topup/deliver', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          buyer_id: auth.user.id,
          seller_id: selectedItem.seller_id,
          game: selectedItem.game,
          game_id: gameId,
          zone_id: selectedItem.game === 'mlbb' ? zoneId : '',
          item_key: selectedItem.item_key,
          item_title: selectedItem.title,
          amount_mmk: selectedItem.price_mmk,
          payment_method: bankId,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Top-up failed');
      setStatusMsg(`Delivered! Order: ${json.orderNumber}`);
      setSelectedItem(null);
      setGameId('');
      setZoneId('');
    } catch (err: any) {
      setStatusMsg(err.message);
    } finally {
      setDelivering(false);
    }
  };

  if (maintenance) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#07080C] p-6 text-center">
        <TivoLogo size={64} />
        <p className="mt-6 max-w-xs text-sm text-zinc-300">{t.maintenance}</p>
      </div>
    );
  }

  const filteredCatalog = catalog.filter(
    (item) =>
      item.game === tab &&
      (item.title.toLowerCase().includes(search.toLowerCase()) ||
        (item.sellers?.shop_name || 'TIVO Official').toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-[#07080C] pb-24 text-white">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 border-b border-zinc-800/80 bg-[#07080C]/95 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-lg items-center justify-between">
          <TivoLogo size={34} />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLocale(locale === 'my' ? 'en' : locale === 'en' ? 'th' : 'my')}
              className="flex items-center gap-1 rounded-lg border border-zinc-800 bg-[#10121C] px-2.5 py-1.5 text-[11px] font-bold uppercase text-zinc-200"
            >
              <Globe className="h-3.5 w-3.5 text-[#F59E0B]" />
              {locale}
            </button>
            <button
              type="button"
              onClick={enableNotifications}
              className="rounded-lg border border-zinc-800 bg-[#10121C] p-2 text-zinc-300 hover:border-[#F59E0B]"
              aria-label={t.enableNoti}
            >
              <Bell className="h-4 w-4 text-[#F59E0B]" />
            </button>
          </div>
        </div>

        {/* Search & Category Tabs */}
        <div className="mx-auto mt-3 max-w-lg space-y-2.5">
          <div className="relative">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-xl border border-zinc-800 bg-[#10121C] py-2.5 pl-10 pr-3 text-xs text-white placeholder-zinc-500 focus:border-[#F59E0B] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(['mlbb', 'pubg', 'accounts'] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`rounded-xl py-2 text-xs font-black tracking-wide transition ${
                  tab === key
                    ? 'bg-[#F59E0B] text-[#07080C]'
                    : 'border border-zinc-800 bg-[#10121C] text-zinc-300'
                }`}
              >
                {t[key]}
              </button>
            ))}
          </div>
        </div>
      </header>

      {statusMsg && (
        <div className="mx-auto mt-3 max-w-lg px-4">
          <div className="rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-3 text-xs font-semibold text-[#F59E0B]">
            {statusMsg}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="mx-auto max-w-lg px-4 pt-4">
        {tab === 'accounts' ? (
          <div className="space-y-5">
            {accounts.length === 0 ? (
              <div className="rounded-2xl border border-zinc-800 bg-[#10121C] p-8 text-center text-xs text-zinc-400">
                No verified game accounts listed yet. Sellers can post accounts in Seller Center.
              </div>
            ) : (
              accounts.map((acc) => (
                <article
                  key={acc.id}
                  className="overflow-hidden rounded-2xl border border-zinc-800 bg-[#10121C]"
                >
                  {acc.video_url ? (
                    <video
                      src={acc.video_url}
                      controls
                      className="h-64 w-full bg-black object-cover"
                    />
                  ) : acc.image_urls?.[0] ? (
                    <img
                      src={acc.image_urls[0]}
                      alt={acc.title}
                      onClick={() => setZoomImg(acc.image_urls[0])}
                      className="h-64 w-full cursor-zoom-in object-cover"
                    />
                  ) : null}

                  <div className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="rounded bg-[#DC2626]/20 px-2 py-0.5 text-[10px] font-bold uppercase text-[#DC2626]">
                          {acc.game}
                        </span>
                        <h3 className="mt-1 text-sm font-bold text-white">{acc.title}</h3>
                        <p className="text-xs text-zinc-400">{acc.sellers?.shop_name}</p>
                      </div>
                      <span className="text-base font-black text-[#F59E0B]">
                        {Number(acc.price_mmk).toLocaleString()} MMK
                      </span>
                    </div>

                    <p className="text-xs leading-relaxed text-zinc-300">{acc.description}</p>

                    {/* Copyable Game ID */}
                    <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-[#07080C] px-3 py-2">
                      <span className="text-xs font-mono text-[#F59E0B]">ID: {acc.game_id_display}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(acc.game_id_display)}
                        className="inline-flex items-center gap-1 rounded-lg bg-zinc-800 px-2.5 py-1 text-[11px] font-semibold text-white"
                      >
                        {copiedId === acc.game_id_display ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        {copiedId === acc.game_id_display ? t.copied : t.copyId}
                      </button>
                    </div>

                    {/* Seller Social Direct Links */}
                    <div className="flex flex-wrap gap-2">
                      {acc.sellers?.tg_link && (
                        <a
                          href={acc.sellers.tg_link}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 px-2.5 py-1 text-[11px] text-sky-400"
                        >
                          Telegram <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      {acc.sellers?.fb_link && (
                        <a
                          href={acc.sellers.fb_link}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 px-2.5 py-1 text-[11px] text-blue-400"
                        >
                          Facebook <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      {acc.sellers?.tiktok_link && (
                        <a
                          href={acc.sellers.tiktok_link}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 px-2.5 py-1 text-[11px] text-zinc-200"
                        >
                          TikTok <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      {acc.sellers?.viber_link && (
                        <a
                          href={acc.sellers.viber_link}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 px-2.5 py-1 text-[11px] text-purple-400"
                        >
                          Viber <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>

                    <Link
                      href={`/chat?sellerId=${acc.seller_id}&accountId=${acc.id}`}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#DC2626] py-2.5 text-xs font-black text-white transition hover:bg-red-500"
                    >
                      <MessageSquare className="h-4 w-4" />
                      {t.buyNow}
                    </Link>
                  </div>
                </article>
              ))
            )}
          </div>
        ) : (
          /* MLBB & PUBG Top-Up Multi-Seller Grid */
          <div className="grid grid-cols-2 gap-3">
            {filteredCatalog.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedItem(item)}
                className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-[#10121C] p-3.5 text-left transition hover:border-[#F59E0B]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#07080C] text-[#F59E0B]">
                      {item.game === 'mlbb' ? <Gem className="h-4 w-4" /> : <Gamepad2 className="h-4 w-4" />}
                    </span>
                    {item.discount_pct > 0 && (
                      <span className="rounded bg-[#DC2626] px-1.5 py-0.5 text-[10px] font-black text-white">
                        -{item.discount_pct}%
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2.5 text-xs font-bold text-white">{item.title}</h3>
                  <p className="mt-0.5 text-[10px] text-zinc-400">{item.subtitle}</p>
                  <p className="mt-1 text-[10px] font-semibold text-zinc-500">
                    {item.sellers?.shop_name || 'TIVO Official'} • {item.sold_count.toLocaleString()} sold
                  </p>
                </div>
                <div className="mt-3 flex items-baseline justify-between border-t border-zinc-800/80 pt-2">
                  <span className="text-sm font-black text-[#F59E0B]">
                    {Number(item.price_mmk).toLocaleString()} MMK
                  </span>
                  <span className="text-[10px] text-zinc-400">{item.price_thb} THB</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </main>

      {/* Top-Up Checkout Drawer */}
      {selectedItem && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleDeliverTopUp}
            className="w-full max-w-lg space-y-4 rounded-2xl border border-[#F59E0B]/30 bg-[#10121C] p-5"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-black text-[#F59E0B]">{selectedItem.title}</h2>
                <p className="text-xs text-zinc-400">
                  {Number(selectedItem.price_mmk).toLocaleString()} MMK ({selectedItem.price_thb} THB)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="rounded-lg bg-zinc-800 p-1.5 text-zinc-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className={selectedItem.game === 'mlbb' ? 'grid grid-cols-3 gap-2' : ''}>
              <input
                type="text"
                required
                placeholder={selectedItem.game === 'mlbb' ? t.userId : t.charId}
                value={gameId}
                onChange={(e) => setGameId(e.target.value)}
                className={`${
                  selectedItem.game === 'mlbb' ? 'col-span-2' : 'w-full'
                } rounded-xl border border-zinc-800 bg-[#07080C] px-3 py-2.5 text-xs text-white focus:border-[#F59E0B] focus:outline-none`}
              />
              {selectedItem.game === 'mlbb' && (
                <input
                  type="text"
                  required
                  placeholder={t.zoneId}
                  value={zoneId}
                  onChange={(e) => setZoneId(e.target.value)}
                  className="rounded-xl border border-zinc-800 bg-[#07080C] px-3 py-2.5 text-xs text-white focus:border-[#F59E0B] focus:outline-none"
                />
              )}
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold text-zinc-300">{t.selectBank}</p>
              <BankSelector selected={bankId} onSelect={setBankId} />
            </div>

            <button
              type="submit"
              disabled={delivering}
              className="w-full rounded-xl bg-[#DC2626] py-3 text-xs font-black text-white transition hover:bg-red-500 disabled:opacity-50"
            >
              {delivering ? 'Delivering to Game Account...' : t.topUpNow}
            </button>
          </form>
        </div>
      )}

      {/* Image Zoom Modal */}
      {zoomImg && (
        <div
          onClick={() => setZoomImg(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
        >
          <img src={zoomImg} alt="Preview" className="max-h-[85vh] max-w-full rounded-xl object-contain" />
        </div>
      )}

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-zinc-800 bg-[#07080C]/95 backdrop-blur-md">
        <div className="mx-auto grid max-w-lg grid-cols-4 py-2 text-center text-[10px] font-bold">
          <Link href="/" className="flex flex-col items-center gap-1 text-[#F59E0B]">
            <Gem className="h-4 w-4" />
            <span>Shop</span>
          </Link>
          <Link href="/chat" className="flex flex-col items-center gap-1 text-zinc-400 hover:text-white">
            <MessageSquare className="h-4 w-4" />
            <span>{t.chat}</span>
          </Link>
          <Link href="/seller" className="flex flex-col items-center gap-1 text-zinc-400 hover:text-white">
            <Store className="h-4 w-4" />
            <span>{t.seller}</span>
          </Link>
          <Link href="/login" className="flex flex-col items-center gap-1 text-zinc-400 hover:text-white">
            <Shield className="h-4 w-4" />
            <span>{t.login}</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
