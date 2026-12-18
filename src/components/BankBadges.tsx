'use client';
import React from 'react';

export interface BankMethod {
  id: string;
  name: string;
  region: 'MM' | 'TH' | 'INTL';
  color: string;
  accent: string;
  code: string;
}

export const BANK_METHODS: BankMethod[] = [
  { id: 'kbzpay', name: 'KBZPay', region: 'MM', color: '#0056A3', accent: '#FFFFFF', code: 'KBZ' },
  { id: 'wavepay', name: 'WavePay', region: 'MM', color: '#FACC15', accent: '#0F172A', code: 'WAVE' },
  { id: 'ayapay', name: 'AYA Pay', region: 'MM', color: '#B91C1C', accent: '#FFFFFF', code: 'AYA' },
  { id: 'cbpay', name: 'CB Pay', region: 'MM', color: '#1D4ED8', accent: '#FFFFFF', code: 'CB' },
  { id: 'uabpay', name: 'uab pay', region: 'MM', color: '#15803D', accent: '#FFFFFF', code: 'UAB' },
  { id: 'promptpay', name: 'PromptPay', region: 'TH', color: '#1E3A8A', accent: '#FFFFFF', code: 'PP' },
  { id: 'kbank', name: 'KBank', region: 'TH', color: '#16A34A', accent: '#FFFFFF', code: 'KBANK' },
  { id: 'scb', name: 'SCB', region: 'TH', color: '#4C1D95', accent: '#FFFFFF', code: 'SCB' },
  { id: 'bbl', name: 'Bangkok Bank', region: 'TH', color: '#1E40AF', accent: '#FFFFFF', code: 'BBL' },
  { id: 'truemoney', name: 'TrueMoney', region: 'TH', color: '#EA580C', accent: '#FFFFFF', code: 'TRUE' },
  { id: 'visa', name: 'Visa', region: 'INTL', color: '#1A1F71', accent: '#FFFFFF', code: 'VISA' },
  { id: 'mastercard', name: 'Mastercard', region: 'INTL', color: '#EB001B', accent: '#FFFFFF', code: 'MC' },
];

export function BankSelector({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {BANK_METHODS.map((bank) => {
        const active = selected === bank.id;
        return (
          <button
            key={bank.id}
            type="button"
            onClick={() => onSelect(bank.id)}
            className={`flex flex-col items-center justify-center rounded-xl border p-2.5 transition ${
              active
                ? 'border-[#F59E0B] bg-[#F59E0B]/15 shadow-sm shadow-[#F59E0B]/20'
                : 'border-zinc-800 bg-[#07080C] hover:border-zinc-700'
            }`}
          >
            <span
              className="mb-1.5 inline-flex h-7 w-14 items-center justify-center rounded-md text-[10px] font-black tracking-wider"
              style={{ backgroundColor: bank.color, color: bank.accent }}
            >
              {bank.code}
            </span>
            <span className="text-[11px] font-semibold text-zinc-200">{bank.name}</span>
          </button>
        );
      })}
    </div>
  );
}
