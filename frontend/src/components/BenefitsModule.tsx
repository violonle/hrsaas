import React, { useState } from 'react';
import { Gift, HeartPulse, ShieldAlert, Plus, Smile, DollarSign } from 'lucide-react';
import { Employee } from '../types';

interface BenefitsProps {
  employees: Employee[];
  darkMode: boolean;
}

export default function BenefitsModule({ employees, darkMode }: BenefitsProps) {
  const [selectedEmp, setSelectedEmp] = useState('emp-1');
  const [benefitType, setBenefitType] = useState('gift');
  const [claimDate, setClaimDate] = useState('2026-07-07');

  const handleClaimBenefit = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find(e => e.id === selectedEmp);
    if (!emp) return;

    setSelectedEmp('emp-1');
    setBenefitType('gift');
    setClaimDate('2026-07-07');
  };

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
            <p className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>季度/节日慰问礼</p>
            <p className="text-[10px] opacity-60">年均 3000元/人标准</p>
          </div>
        </div>
        <div className={`p-4 rounded-xl shadow-xs flex items-center gap-3 ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
          <div className="p-2 bg-emerald-100 text-emerald-800 rounded">
            <Smile className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <p className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>暖心下午茶 & 晚餐补贴</p>
            <p className="text-[10px] opacity-60">每日配送 现磨咖啡点心</p>
          </div>
        </div>
      </div>

      {/* Interactive claims */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
            <span className={`text-sm font-bold block pb-2 ${darkMode ? 'text-white' : 'text-slate-800'}`}>
              员工弹性自选关爱福利发放登记器
            </span>
            <div className="my-3" />

            <form onSubmit={handleClaimBenefit} className="space-y-4 mt-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] opacity-60 mb-1">申领员工 *</label>
                  <select
                    value={selectedEmp}
                    onChange={(e) => setSelectedEmp(e.target.value)}
                    className={`w-full p-2.5 rounded-lg border text-xs transition-all duration-200 outline-none ${
                      darkMode
                        ? 'bg-zinc-900 border-zinc-700/60 text-white focus:border-orange-500/80 focus:ring-4 focus:ring-orange-500/10'
                        : 'bg-white border-slate-200/80 text-slate-800 focus:border-[#002FA7]/80 focus:ring-4 focus:ring-[#002FA7]/5'
                    }`}
                  >
                    {employees.filter(e => e.status !== 'inactive').map(e => (
                      <option key={e.id} value={e.id}>{e.name} ({e.positionTitle})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] opacity-60 mb-1">自选关爱项目类型 *</label>
                  <select
                    value={benefitType}
                    onChange={(e) => setBenefitType(e.target.value)}
                    className={`w-full p-2.5 rounded-lg border text-xs transition-all duration-200 outline-none ${
                      darkMode
                        ? 'bg-zinc-900 border-zinc-700/60 text-white focus:border-orange-500/80 focus:ring-4 focus:ring-orange-500/10'
                        : 'bg-white border-slate-200/80 text-slate-800 focus:border-[#002FA7]/80 focus:ring-4 focus:ring-[#002FA7]/5'
                    }`}
                  >
                    <option value="gift">节日特别精选大礼盒</option>
                    <option value="checkup">爱康国宾高级年度体检</option>
                    <option value="insurance">平安商业补充团险政策</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] opacity-60 mb-1">分发或激活时间 *</label>
                  <input
                    type="date"
                    value={claimDate}
                    onChange={(e) => setClaimDate(e.target.value)}
                    className={`w-full p-2.5 rounded-lg border text-xs transition-all duration-200 outline-none ${
                      darkMode
                        ? 'bg-zinc-900 border-zinc-700/60 text-white focus:border-orange-500/80 focus:ring-4 focus:ring-orange-500/10'
                        : 'bg-white border-slate-200/80 text-slate-800 focus:border-[#002FA7]/80 focus:ring-4 focus:ring-[#002FA7]/5'
                    }`}
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className={`px-5 py-2 rounded text-xs font-bold text-white shadow-xs ${
                    darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-[#002FA7] hover:bg-[#002585]'
                  }`}
                >
                  确立申领并投递激活电子券
                </button>
              </div>
            </form>
          </div>
        </div>

        <div>
          <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
            <span className={`text-sm font-bold block pb-2 ${darkMode ? 'text-white' : 'text-slate-800'}`}>关怀规则提示</span>
            <div className="my-3" />
            <p className="text-[11px] opacity-75 leading-relaxed">
              根据集团弹性福利规定，新员工入职且<b>通过试用期</b>当月即可登录自助服务门户自主绑定商业医疗补充险与年度体检。节日慰问大礼盒则面向所有在编和试用期全员，由HR大批量导入统一安排寄送。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
