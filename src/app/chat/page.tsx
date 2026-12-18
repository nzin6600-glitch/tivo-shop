'use client';
import React, { useState } from 'react';
import { Send, Image as ImageIcon, ShieldCheck } from 'lucide-react';
import { TivoLogo } from '@/components/TivoLogo';

interface ChatMsg {
  id: string;
  sender: 'buyer' | 'seller';
  text?: string;
  orderCard?: { title: string; gameId: string; price: string };
}

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'init-order',
      sender: 'buyer',
      orderCard: {
        title: 'Verified Game Account Escrow Order',
        gameId: 'Selected Account ID',
        price: 'Escrow Protected',
      },
    },
  ]);
  const [input, setInput] = useState('');

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    setMessages((prev) => [...prev, { id: String(Date.now()), sender: 'buyer', text: input }]);
    setInput('');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#07080C] text-white">
      <header className="flex items-center justify-between border-b border-zinc-800 bg-[#10121C] px-4 py-3">
        <TivoLogo size={30} />
        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#F59E0B]">
          <ShieldCheck className="h-4 w-4" /> Escrow Chat
        </span>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.sender === 'buyer' ? 'justify-end' : 'justify-start'}`}>
            {m.orderCard ? (
              <div className="w-72 rounded-2xl border border-[#F59E0B]/40 bg-[#10121C] p-3.5">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#F59E0B]">
                  AUTO ORDER CARD
                </span>
                <h4 className="mt-1 text-xs font-bold text-white">{m.orderCard.title}</h4>
                <p className="mt-1 font-mono text-[11px] text-zinc-400">{m.orderCard.gameId}</p>
                <p className="mt-2 text-xs font-black text-[#DC2626]">{m.orderCard.price}</p>
              </div>
            ) : (
              <div className="max-w-xs rounded-2xl bg-[#F59E0B] px-3.5 py-2 text-xs font-semibold text-[#07080C]">
                {m.text}
              </div>
            )}
          </div>
        ))}
      </div>

      <form onSubmit={sendMessage} className="flex items-center gap-2 border-t border-zinc-800 bg-[#10121C] p-3">
        <label className="cursor-pointer rounded-xl bg-zinc-800 p-2.5 text-zinc-300">
          <ImageIcon className="h-4 w-4" />
          <input type="file" accept="image/*" className="hidden" />
        </label>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Message seller or upload payment slip..."
          className="flex-1 rounded-xl border border-zinc-800 bg-[#07080C] px-3 py-2.5 text-xs text-white focus:border-[#F59E0B] focus:outline-none"
        />
        <button type="submit" className="rounded-xl bg-[#F59E0B] p-2.5 text-[#07080C]">
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
