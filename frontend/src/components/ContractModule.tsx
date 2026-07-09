import React, { useState } from 'react';
import { FileText, Plus, AlertCircle, CheckCircle, ShieldAlert, FileClock } from 'lucide-react';
import { ContractRecord, Employee } from '../types';

interface ContractModuleProps {
  contracts: ContractRecord[];
  employees: Employee[];
  onAddContract: (cnt: Partial<ContractRecord>) => void;
  onUpdateContract: (id: string, cnt: Partial<ContractRecord>) => void;
  darkMode: boolean;
}

export default function ContractModule({
  contracts,
  employees,
  onAddContract,
  onUpdateContract,
  darkMode
}: ContractModuleProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [newCode, setNewCode] = useState('');
  const [newEmpId, setNewEmpId] = useState('');
  const [newType, setNewType] = useState<'labor' | 'confidentiality' | 'training' | 'consultancy'>('labor');
  const [newStart, setNewStart] = useState('2026-07-07');
  const [newEnd, setNewEnd] = useState('2029-07-06');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmpId || !newCode.trim()) return;
    const emp = employees.find(e => e.id === newEmpId);
    onAddContract({
      employeeId: newEmpId,
      employeeName: emp ? emp.name : '未知员工',
      code: newCode,
      type: newType,
      startDate: newStart,
      endDate: newEnd,
      status: 'active'
    });
    setNewCode('');
    setNewEmpId('');
    setShowAdd(false);
  };

  const expiringCount = contracts.filter(c => c.status === 'expiring_soon').length;

  return (
    <div className="space-y-6">
      {/* Top statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className={`p-4 rounded-xl shadow-xs flex items-center gap-3 ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
          <div className="p-2 bg-blue-100 text-blue-800 rounded">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <p className={`text-lg font-bold font-mono ${darkMode ? 'text-white' : 'text-slate-800'}`}>{contracts.length}</p>
            <p className="text-[10px] opacity-60">总签署履约合同</p>
          </div>
        </div>
        <div className={`p-4 rounded-xl shadow-xs flex items-center gap-3 ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
          <div className="p-2 bg-red-100 text-red-800 rounded">
            <ShieldAlert className="w-5 h-5 text-red-600 animate-pulse" />
          </div>
          <div>
            <p className={`text-lg font-bold font-mono text-red-500`}>{expiringCount}</p>
            <p className="text-[10px] opacity-60">30天内到期警报</p>
          </div>
        </div>
        <div className={`p-4 rounded-xl shadow-xs flex items-center gap-3 ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
          <div className="p-2 bg-emerald-100 text-emerald-800 rounded">
            <CheckCircle className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <p className={`text-lg font-bold font-mono text-emerald-600`}>{contracts.filter(c => c.status === 'active').length}</p>
            <p className="text-[10px] opacity-60">安全履约中</p>
          </div>
        </div>
      </div>

      {/* Main List */}
      <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
        <div className="flex justify-between items-center pb-2">
          <span className={`text-xs font-semibold ${darkMode ? 'text-white' : 'text-slate-700'}`}>
            全员电子合规合同明细库
          </span>
          <button
            onClick={() => setShowAdd(!showAdd)}
            className={`flex items-center gap-1 px-3 py-1 text-xs text-white rounded transition-all ${
              darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-[#002FA7] hover:bg-[#002585]'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>起草新法务合同</span>
          </button>
        </div>
        <div className="my-3" />

        {/* Form */}
        {showAdd && (
          <form onSubmit={handleCreate} className="p-4 rounded-lg bg-slate-50 dark:bg-zinc-900/40 text-xs space-y-3 mt-4">
            <h4 className="font-bold">新增员工法务合同卡片</h4>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[10px] opacity-60 mb-1">选择签约员工 *</label>
                <select
                  required
                  value={newEmpId}
                  onChange={(e) => setNewEmpId(e.target.value)}
                  className={`w-full p-2 rounded border ${darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white'}`}
                >
                  <option value="">-- 选择员工 --</option>
                  {employees.map(e => (
                    <option key={e.id} value={e.id}>{e.name} ({e.positionTitle})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] opacity-60 mb-1">合同文本编号 *</label>
                <input
                  type="text"
                  required
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  placeholder="e.g. 劳动合同-DEV-2026"
                  className={`w-full p-2 rounded border ${darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white'}`}
                />
              </div>
              <div>
                <label className="block text-[10px] opacity-60 mb-1">合同大类分类</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as any)}
                  className={`w-full p-2 rounded border ${darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white'}`}
                >
                  <option value="labor">劳动固定合同</option>
                  <option value="confidentiality">NDA 保密协议</option>
                  <option value="training">专项出资培训合同</option>
                  <option value="consultancy">资深业务顾问协议</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] opacity-60 mb-1">签署生效 *</label>
                  <input
                    type="date"
                    required
                    value={newStart}
                    onChange={(e) => setNewStart(e.target.value)}
                    className={`w-full p-1.5 rounded border text-[10px] ${darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white'}`}
                  />
                </div>
                <div>
                  <label className="block text-[10px] opacity-60 mb-1">终止期限 *</label>
                  <input
                    type="date"
                    required
                    value={newEnd}
                    onChange={(e) => setNewEnd(e.target.value)}
                    className={`w-full p-1.5 rounded border text-[10px] ${darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white'}`}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-1.5">
              <button type="button" onClick={() => setShowAdd(false)} className="px-2 py-1 border rounded dark:text-zinc-300">取消</button>
              <button type="submit" className={`px-3 py-1 rounded text-white ${darkMode ? 'bg-orange-600' : 'bg-[#002FA7]'}`}>确认盖章落库</button>
            </div>
          </form>
        )}

        {/* Contract Table List */}
        <div className="overflow-x-auto mt-4 text-xs">
          <table className="w-full text-left">
            <thead>
              <tr className={`border-b border-slate-100/40 dark:border-zinc-800/20 ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                <th className="pb-3 pt-2 px-3">合同标的编号</th>
                <th className="pb-3 pt-2">归属员工</th>
                <th className="pb-3 pt-2">合同类型</th>
                <th className="pb-3 pt-2">履约期限</th>
                <th className="pb-3 pt-2">当前履约状态</th>
                <th className="pb-3 pt-2 text-right">快捷预警操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-700/60">
              {contracts.map(cnt => (
                <tr key={cnt.id} className={darkMode ? 'hover:bg-zinc-900/20' : 'hover:bg-slate-50/50'}>
                  <td className="py-3 px-3 font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                    <FileText className="w-4 h-4 opacity-50 text-blue-500" />
                    <span>{cnt.code}</span>
                  </td>
                  <td className="py-3 text-slate-700 dark:text-zinc-200">{cnt.employeeName}</td>
                  <td className="py-3">
                    <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                      cnt.type === 'labor' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {cnt.type === 'labor' ? '正式劳动合同' : cnt.type === 'confidentiality' ? 'NDA保密协议' : '培训协定'}
                    </span>
                  </td>
                  <td className="py-3 font-mono text-[11px] text-slate-500">
                    {cnt.startDate} ~ {cnt.endDate}
                  </td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] border font-medium ${
                      cnt.status === 'active'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-red-50 text-red-700 border-red-200 animate-pulse'
                    }`}>
                      {cnt.status === 'active' ? '正常履约中' : '30日内即将到期'}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => onUpdateContract(cnt.id, { status: cnt.status === 'active' ? 'expiring_soon' : 'active' })}
                      className="text-blue-500 hover:underline hover:text-blue-600"
                    >
                      {cnt.status === 'active' ? '触发人工警报' : '解除警报/标记安全'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
