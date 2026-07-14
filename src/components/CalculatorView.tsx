import React, { useState } from 'react';
import { MortgageResult, CommissionResult } from '../types';
import { calculateMortgage, calculateCommission, calculatePricePerMeter } from '../utils/calculators';
import { Calculator, DollarSign, Percent, Building2 } from 'lucide-react';

interface Props { theme: 'dark' | 'light'; }

export default function CalculatorView({ theme }: Props) {
  const bg = theme === 'dark' ? 'bg-gray-900 border-gray-800 text-gray-100' : 'bg-white border-slate-200 text-slate-800';
  const inputBg = theme === 'dark' ? 'bg-gray-800 border-gray-700 text-gray-200' : 'bg-slate-50 border-slate-200 text-slate-800';
  const cardBg = theme === 'dark' ? 'bg-gray-800/50 border-gray-800' : 'bg-slate-50 border-slate-200';

  const [tab, setTab] = useState<'mortgage' | 'commission' | 'pricePerMeter'>('mortgage');

  // Mortgage calculator
  const [mortgageForm, setMortgageForm] = useState({ price: 5000000000, downPayment: 30, interestRate: 23, loanTerm: 120 });
  const [mortgageResult, setMortgageResult] = useState<MortgageResult | null>(null);

  // Commission calculator
  const [commForm, setCommForm] = useState({ price: 5000000000, percent: 0.5, taxPercent: 9 });
  const [commResult, setCommResult] = useState<CommissionResult | null>(null);

  // Price per meter
  const [ppmForm, setPpmForm] = useState({ price: 3500000000, area: 100 });
  const [ppmResult, setPpmResult] = useState<number | null>(null);

  const calcMortgage = () => {
    setMortgageResult(calculateMortgage(mortgageForm.price, mortgageForm.downPayment, mortgageForm.interestRate, mortgageForm.loanTerm));
  };

  const calcCommission = () => {
    setCommResult(calculateCommission(commForm.price, commForm.percent, commForm.taxPercent));
  };

  const calcPricePerMeter = () => {
    setPpmResult(calculatePricePerMeter(ppmForm.price, ppmForm.area));
  };

  return (
    <div>
      <h2 className={`text-lg font-black mb-4 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>🧮 ابزارهای محاسباتی</h2>

      {/* Tab Switcher */}
      <div className="flex gap-2 mb-6">
        {[
          { id: 'mortgage', label: 'محاسبه وام مسکن', icon: <Calculator size={16} /> },
          { id: 'commission', label: 'محاسبه کمیسیون', icon: <Percent size={16} /> },
          { id: 'pricePerMeter', label: 'قیمت هر متر', icon: <DollarSign size={16} /> },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id as any)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${tab === t.id ? 'bg-blue-600 text-white' : theme === 'dark' ? 'bg-gray-800 text-gray-400 hover:bg-gray-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Mortgage Calculator */}
      {tab === 'mortgage' && (
        <div className={`rounded-xl border p-6 ${bg}`}>
          <h3 className="text-sm font-bold mb-4">🏦 محاسبه وام مسکن</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div><label className="text-xs font-bold block mb-1">قیمت ملک (تومان)</label><input type="number" value={mortgageForm.price} onChange={e => setMortgageForm({ ...mortgageForm, price: Number(e.target.value) })} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
              <div><label className="text-xs font-bold block mb-1">درصد پیش‌پرداخت</label><input type="number" value={mortgageForm.downPayment} onChange={e => setMortgageForm({ ...mortgageForm, downPayment: Number(e.target.value) })} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
              <div><label className="text-xs font-bold block mb-1">نرخ سود سالانه (%)</label><input type="number" value={mortgageForm.interestRate} onChange={e => setMortgageForm({ ...mortgageForm, interestRate: Number(e.target.value) })} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
              <div><label className="text-xs font-bold block mb-1">مدت بازپرداخت (ماه)</label><input type="number" value={mortgageForm.loanTerm} onChange={e => setMortgageForm({ ...mortgageForm, loanTerm: Number(e.target.value) })} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
              <button onClick={calcMortgage} className="w-full py-3 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-all cursor-pointer">محاسبه</button>
            </div>
            <div>
              {mortgageResult && (
                <div className="space-y-3 animate-fade-in">
                  <div className={`rounded-xl p-4 ${cardBg}`}>
                    <p className="text-xs text-slate-500">مبلغ وام</p>
                    <p className="text-2xl font-black text-blue-600">{mortgageResult.loanAmount.toLocaleString('fa-IR')} تومان</p>
                  </div>
                  <div className={`rounded-xl p-4 ${cardBg}`}>
                    <p className="text-xs text-slate-500">قسط ماهیانه</p>
                    <p className="text-2xl font-black text-amber-600">{mortgageResult.monthlyPayment.toLocaleString('fa-IR')} تومان</p>
                  </div>
                  <div className={`rounded-xl p-4 ${cardBg}`}>
                    <p className="text-xs text-slate-500">کل بازپرداخت</p>
                    <p className="text-lg font-black text-green-600">{mortgageResult.totalPayment.toLocaleString('fa-IR')} تومان</p>
                  </div>
                  <div className={`rounded-xl p-4 ${cardBg}`}>
                    <p className="text-xs text-slate-500">سود کل</p>
                    <p className="text-lg font-black text-red-600">{mortgageResult.totalInterest.toLocaleString('fa-IR')} تومان</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Commission Calculator */}
      {tab === 'commission' && (
        <div className={`rounded-xl border p-6 ${bg}`}>
          <h3 className="text-sm font-bold mb-4">💰 محاسبه کمیسیون مشاور املاک</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div><label className="text-xs font-bold block mb-1">قیمت ملک (تومان)</label><input type="number" value={commForm.price} onChange={e => setCommForm({ ...commForm, price: Number(e.target.value) })} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
              <div><label className="text-xs font-bold block mb-1">درصد کمیسیون (%)</label><input type="number" value={commForm.percent} onChange={e => setCommForm({ ...commForm, percent: Number(e.target.value) })} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
              <div><label className="text-xs font-bold block mb-1">درصد مالیات (%)</label><input type="number" value={commForm.taxPercent} onChange={e => setCommForm({ ...commForm, taxPercent: Number(e.target.value) })} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
              <button onClick={calcCommission} className="w-full py-3 bg-amber-500 text-white rounded-lg text-sm font-bold hover:bg-amber-600 transition-all cursor-pointer">محاسبه</button>
            </div>
            <div>
              {commResult && (
                <div className="space-y-3 animate-fade-in">
                  <div className={`rounded-xl p-4 ${cardBg}`}>
                    <p className="text-xs text-slate-500">کمیسیون خالص</p>
                    <p className="text-2xl font-black text-amber-600">{commResult.commissionAmount.toLocaleString('fa-IR')} تومان</p>
                  </div>
                  <div className={`rounded-xl p-4 ${cardBg}`}>
                    <p className="text-xs text-slate-500">مالیات</p>
                    <p className="text-lg font-black text-red-600">{commResult.taxAmount.toLocaleString('fa-IR')} تومان</p>
                  </div>
                  <div className={`rounded-xl p-4 ${cardBg}`}>
                    <p className="text-xs text-slate-500">قابل دریافت (جمع)</p>
                    <p className="text-2xl font-black text-green-600">{commResult.totalAmount.toLocaleString('fa-IR')} تومان</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Price Per Meter */}
      {tab === 'pricePerMeter' && (
        <div className={`rounded-xl border p-6 ${bg}`}>
          <h3 className="text-sm font-bold mb-4">📏 محاسبه قیمت هر متر مربع</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div><label className="text-xs font-bold block mb-1">قیمت کل (تومان)</label><input type="number" value={ppmForm.price} onChange={e => setPpmForm({ ...ppmForm, price: Number(e.target.value) })} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
              <div><label className="text-xs font-bold block mb-1">متراژ (m²)</label><input type="number" value={ppmForm.area} onChange={e => setPpmForm({ ...ppmForm, area: Number(e.target.value) })} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
              <button onClick={calcPricePerMeter} className="w-full py-3 bg-green-600 text-white rounded-lg text-sm font-bold hover:bg-green-700 transition-all cursor-pointer">محاسبه</button>
            </div>
            <div>
              {ppmResult !== null && (
                <div className={`rounded-xl p-6 text-center animate-fade-in ${cardBg}`}>
                  <p className="text-xs text-slate-500 mb-2">قیمت هر متر مربع</p>
                  <p className="text-4xl font-black text-green-600">{ppmResult.toLocaleString('fa-IR')}</p>
                  <p className="text-xs text-slate-400 mt-2">تومان به ازای هر متر مربع</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
