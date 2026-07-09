import React, { useState } from 'react';
import { Gift, HeartPulse, ShieldAlert, Plus, Smile, DollarSign } from 'lucide-react';
import { Employee } from '../types';

interface BenefitsProps {
  employees: Employee[];
  welfareRecords: Array<{ id: string; name: string; type: string; amount: number }>;
  onClaimWelfare: (dto: { employeeId: string; type: string; name: string; amount: number; date: string; description?: string }) => void;
  darkMode: boolean;
}

export default function BenefitsModule({ employees, welfareRecords, onClaimWelfare, darkMode }: BenefitsProps) {
  const [selectedEmp, setSelectedEmp] = useState('');
  const [benefitType, setBenefitType] = useState('GIFT');
  const [claimDate, setClaimDate] = useState(new Date().toISOString().split('T')[0]);

  const handleClaimBenefit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmp) { alert('请选择员工'); return; }
    const emp = employees.find(e => e.id === selectedEmp);
    if (!emp) return;
    const amount = benefitType === 'GIFT' ? 500 : benefitType === 'CHECKUP' ? 1500 : 300;
    onClaimWelfare({
      employeeId: selectedEmp,
      type: benefitType,
      name: benefitType === 'GIFT' ? '节日礼盒' : benefitType === 'CHECKUP' ? '年度体检' : '商业保险',
      amount,
      date: claimDate,
    });
    setSelectedEmp('');
    setBenefitType('GIFT');
  };

  const totalWelfareAmount = welfareRecords.reduce((s, r) => s + r.amount, 0);

  return (
    <div className="space-y-6">
      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className={`p-4 rounded-xl shadow-xs flex items-center gap-3 ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
          <div className="p-2 bg-rose-100 text-rose-800 rounded">
            <HeartPulse className="w-5 h-5 text-rose-600" />
          </div>
          <div>
            <p className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>全员商业意外险</p>
            <p className="text-[10px] opacity-60">保额 100万元/人 (在保)</p>
          </div>
        </div>
        <div className={`p-4 rounded-xl shadow-xs flex items-center gap-3 ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
          <div className="p-2 bg-indigo-100 text-indigo-800 rounded">
            <Gift className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <p className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>福利发放总额</p>
            <p className="text-[10px] opacity-60">累计 ¥{totalWelfareAmount.toLocaleString()}</p>
          </div>
        </div>
        <div className={`p-4 rounded-xl shadow-xs flex items-center gap-3 ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
          <div className="p-2 bg-emerald-100 text-emerald-800 rounded">
            <Smile className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <p className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>发放记录数</p>
            <p className="text-[10px] opacity-60">{welfareRecords.length} 条记录</p>
          </div>
        </div>
      </div>

      {/* Interactive claims */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
            <span className={`text-sm font-bold block pb-2 ${darkMode ? 'text-white' : 'text-slate-800'}`}>
              员工福利发放登记
            </span>
            <div className="my-3" />

            <form onSubmit={handleClaimBenefit} className="space-y-4 mt-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] opacity-60 mb-1">申领员工 *</label>
                  <select value={selectedEmp} onChange={(e) => setSelectedEmp(e.target.value)}
                    className={`w-full p-2.5 rounded-lg border text-xs outline-none ${
                      darkMode ? 'bg-zinc-900 border-zinc-700/60 text-white focus:border-orange-500' : 'bg-white border-slate-200 text-slate-800 focus:border-[#002FA7]'
                    }`}>
                    <option value="">选择员工...</option>
                    {employees.filter(e => e.status !== 'inactive').map(e => (
                      <option key={e.id} value={e.id}>{e.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] opacity-60 mb-1">福利类型 *</label>
                  <select value={benefitType} onChange={(e) => setBenefitType(e.target.value)}
                    className={`w-full p-2.5 rounded-lg border text-xs outline-none ${
                      darkMode ? 'bg-zinc-900 border-zinc-700/60 text-white focus:border-orange-500' : 'bg-white border-slate-200 text-slate-800 focus:border-[#002FA7]'
                    }`}>
                    <option value="GIFT">节日礼盒</option>
                    <option value="CHECKUP">年度体检</option>
                    <option value="INSURANCE">商业保险</option>
                    <option value="SUBSIDY">餐补/车补</option>
                    <option value="BONUS">专项奖金</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] opacity-60 mb-1">发放日期 *</label>
                  <input type="date" value={claimDate} onChange={(e) => setClaimDate(e.target.value)}
                    className={`w-full p-2.5 rounded-lg border text-xs outline-none ${
                      darkMode ? 'bg-zinc-900 border-zinc-700/60 text-white focus:border-orange-500' : 'bg-white border-slate-200 text-slate-800 focus:border-[#002FA7]'
                    }`} />
                </div>
              </div>
              <div className="flex justify-end pt-2">
                <button type="submit"
                  className={`px-5 py-2 rounded text-xs font-bold text-white shadow-xs ${
                    darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-[#002FA7] hover:bg-[#002585]'
                  }`}>确认发放</button>
              </div>
            </form>
          </div>
        </div>

        <div>
          <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
            <span className={`text-sm font-bold block pb-2 ${darkMode ? 'text-white' : 'text-slate-800'}`}>福利发放记录</span>
            <div className="my-3" />
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {welfareRecords.length === 0 && <p className="text-[11px] opacity-60">暂无发放记录</p>}
              {welfareRecords.slice(-10).reverse().map((r, i) => (
                <div key={r.id || i} className={`text-[11px] p-2 rounded flex justify-between ${darkMode ? 'bg-zinc-900/50' : 'bg-slate-50'}`}>
                  <span>{r.name}</span>
                  <span className="font-mono font-bold">¥{r.amount.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
