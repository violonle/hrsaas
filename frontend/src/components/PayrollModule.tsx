import React, { useState } from 'react';
import { DollarSign, CheckCircle2, Calculator, Settings, Send, HelpCircle, Eye, AlertTriangle } from 'lucide-react';
import { PaySlipRecord, Employee, AttendanceRecord } from '../types';

interface PayrollProps {
  payslips: PaySlipRecord[];
  employees: Employee[];
  attendance: AttendanceRecord[];
  onAddPayslip: (slip: Partial<PaySlipRecord>) => void;
  onUpdatePayslip: (id: string, slip: Partial<PaySlipRecord>) => void;
  darkMode: boolean;
}

export default function PayrollModule({
  payslips,
  employees,
  attendance,
  onAddPayslip,
  onUpdatePayslip,
  darkMode
}: PayrollProps) {
  const [subTab, setSubTab] = useState<'calc' | 'struct' | 'disburse' | 'appeals'>('calc');
  const [selectedMonth, setSelectedMonth] = useState('2026-07');
  
  // Salary structure rates state
  const [socialSecRate, setSocialSecRate] = useState(0.08); // 8% personal pension
  const [housingFundRate, setHousingFundRate] = useState(0.07); // 7% personal housing fund
  const [mealAllowance, setMealAllowance] = useState(500);

  // Auto Calculation engine
  const handleAutoRunCalculation = () => {
    // 1. Loop through all active employees
    // 2. Count attendance irregularities
    // 3. Deduct if late
    // 4. Calculate Net pay
    // 5. Save to database

    let addedCount = 0;
    employees.filter(e => e.status !== 'inactive').forEach(emp => {
      // Check if payslip already exists for this month and employee
      const exists = payslips.some(p => p.employeeId === emp.id && p.month === selectedMonth);
      if (exists) return;

      // Lateness deduction calculation
      const empAttendance = attendance.filter(a => a.employeeId === emp.id && a.date.startsWith(selectedMonth));
      const lateCount = empAttendance.filter(a => a.status === 'late').length;
      const lateDeduction = lateCount * 100; // 100 RMB per lateness

      const base = emp.baseSalary;
      const bonus = emp.bonusSalary;
      
      const pensionDeduction = Math.round(base * socialSecRate);
      const housingDeduction = Math.round(base * housingFundRate);
      const personalTax = Math.round((base + bonus + mealAllowance - pensionDeduction - housingDeduction - 5000) * 0.1); // Simple brackets
      const finalTax = personalTax > 0 ? personalTax : 0;

      const net = base + bonus + mealAllowance - pensionDeduction - housingDeduction - finalTax - lateDeduction;

      onAddPayslip({
        employeeId: emp.id,
        employeeName: emp.name,
        month: selectedMonth,
        base: base,
        bonus: bonus,
        socialSecDeduction: pensionDeduction + housingDeduction,
        taxDeduction: finalTax,
        netPay: net > 0 ? net : base,
        status: 'draft'
      });
      addedCount++;
    });

    alert(`计薪套算成功！已基于 ${socialSecRate * 100}% 社保、${housingFundRate * 100}% 公积金比率及考勤扣减项，为 ${addedCount} 位符合条件的正式与试用期在职员工核算出本月应发薪资并保存为草稿账目。`);
  };

  const handleDisburseAll = () => {
    // Mark all drafts in selected month as disbursed
    let updateCount = 0;
    payslips.filter(p => p.month === selectedMonth && p.status === 'draft').forEach(p => {
      onUpdatePayslip(p.id, { status: 'paid' });
      updateCount++;
    });
    alert(`成功将 ${selectedMonth} 账期内所有的 ${updateCount} 条工资草稿状态，批量一键变更为已银行托收发放！`);
  };

  return (
    <div className="space-y-6">
      {/* Top Selector Nav */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pb-2">
        <div>
          <h2 className={`text-lg font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-800'}`}>
            集团智能薪酬与发放
          </h2>
          <p className="text-xs md:text-sm opacity-70 mt-1">根据各岗位算薪套包及实际当期出勤异常指标，进行综合精准计发。</p>
        </div>

        <div className="flex gap-2">
          {/* Sub menu tabs */}
          {[
            { id: 'calc', label: '算薪核算套套', icon: Calculator },
            { id: 'struct', label: '薪资带宽架构', icon: Settings },
            { id: 'disburse', label: '工资条确认及一键计发', icon: DollarSign },
            { id: 'appeals', label: '员工异议申诉处理', icon: HelpCircle }
          ].map(t => {
            const Icon = t.icon;
            const isSel = subTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setSubTab(t.id as any)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-semibold rounded-lg border ${
                  isSel
                    ? darkMode ? 'bg-orange-600 border-orange-500 text-white font-bold' : 'bg-[#002FA7] border-[#002FA7] text-white font-bold'
                    : darkMode ? 'bg-zinc-800 border-zinc-700 hover:bg-zinc-700 text-zinc-300' : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden md:inline">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="my-3" />

      {/* RENDER ACTIVE TAB */}

      {/* 7.2 考勤薪资核算 */}
      {subTab === 'calc' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl shadow-xs bg-blue-50/10 dark:bg-zinc-900/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="text-xs">
              <span className="font-extrabold text-blue-500 dark:text-orange-400">【自动综合算薪核算套套】</span>
              <p className="opacity-75 mt-1">
                系统将一键自动调取所选月份下的<b>在职员工底薪标准</b>、<b>季度绩效系数</b>以及<b>考勤异常(迟到1次扣100元)</b>进行智能核算套算，自动抵消扣除并生成工资单草稿。
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className={`text-xs px-3 py-2 rounded-lg border focus:outline-none ${
                  darkMode ? 'bg-zinc-900 border-zinc-700/50 text-white' : 'bg-white border-slate-200/60 text-slate-800'
                }`}
              >
                <option value="2026-07">2026年07月账期</option>
                <option value="2026-08">2026年08月账期</option>
              </select>

              <button
                onClick={handleAutoRunCalculation}
                className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white rounded-lg shadow-xs transition-all ${
                  darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-[#002FA7] hover:bg-[#002585]'
                }`}
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>一键执行智能考勤计薪</span>
              </button>
            </div>
          </div>

          {/* Table display */}
          <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
            <span className={`text-sm font-bold block pb-2 ${darkMode ? 'text-white' : 'text-slate-800'}`}>
              {selectedMonth} 账期内生成的工资条列表 ({payslips.filter(p => p.month === selectedMonth).length} 笔)
            </span>
            <div className="my-3" />

            <div className="overflow-x-auto mt-4 text-xs">
              <table className="w-full text-left">
                <thead>
                  <tr className={`border-b border-slate-100/40 dark:border-zinc-800/20 ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                    <th className="pb-3 px-3">员工名称</th>
                    <th className="pb-3">核定基本月薪</th>
                    <th className="pb-3">核定季度加给</th>
                    <th className="pb-3 text-red-500">五险一金/税扣减</th>
                    <th className="pb-3 font-semibold text-blue-500 dark:text-orange-400">实发到手薪资 (Net)</th>
                    <th className="pb-3">审批发放进度</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-zinc-700/60">
                  {payslips.filter(p => p.month === selectedMonth).map(slip => (
                    <tr key={slip.id} className={darkMode ? 'hover:bg-zinc-900/20' : 'hover:bg-slate-50/50'}>
                      <td className="py-3 px-3 font-semibold dark:text-white">{slip.employeeName}</td>
                      <td className="py-3 font-mono">￥{(slip.base).toLocaleString()}</td>
                      <td className="py-3 font-mono text-emerald-600">￥{(slip.bonus).toLocaleString()}</td>
                      <td className="py-3 font-mono text-red-500">
                        -￥{(slip.socialSecDeduction + slip.taxDeduction).toLocaleString()}
                      </td>
                      <td className="py-3 font-mono font-extrabold text-blue-500 dark:text-orange-400 text-sm">
                        ￥{(slip.netPay).toLocaleString()} 元
                      </td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          slip.status === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {slip.status === 'paid' ? '已一键银行付迄' : '待确认拟定稿'}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {payslips.filter(p => p.month === selectedMonth).length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center opacity-40 py-8 text-xs">
                        该月份尚未执行工资套套，请点击上方右侧的【一键执行智能考勤计薪】！
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 7.1 薪资结构设置 */}
      {subTab === 'struct' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
              <div className="pb-2 mb-2">
                <span className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>国家标准及集团薪包套套参数核算</span>
              </div>
              <div className="my-3" />
              
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] opacity-60 mb-1">个人养老保险与公积金自扣比例 (养老险) *</label>
                    <input
                      type="number"
                      step="0.01"
                      value={socialSecRate}
                      onChange={(e) => setSocialSecRate(parseFloat(e.target.value) || 0)}
                      className={`w-full p-2.5 rounded border focus:outline-none focus:ring-1 ${darkMode ? 'bg-zinc-900 border-zinc-700/50 focus:border-orange-500 focus:ring-orange-500/20 text-white' : 'bg-white border-slate-200/60 focus:border-[#002FA7] focus:ring-[#002FA7]/10'}`}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] opacity-60 mb-1">个人住房公积金比例 (公积金) *</label>
                    <input
                      type="number"
                      step="0.01"
                      value={housingFundRate}
                      onChange={(e) => setHousingFundRate(parseFloat(e.target.value) || 0)}
                      className={`w-full p-2.5 rounded border focus:outline-none focus:ring-1 ${darkMode ? 'bg-zinc-900 border-zinc-700/50 focus:border-orange-500 focus:ring-orange-500/20 text-white' : 'bg-white border-slate-200/60 focus:border-[#002FA7] focus:ring-[#002FA7]/10'}`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] opacity-60 mb-1">企业固定全员午餐补贴 (元/月) *</label>
                  <input
                    type="number"
                    value={mealAllowance}
                    onChange={(e) => setMealAllowance(parseInt(e.target.value) || 0)}
                    className={`w-full p-2.5 rounded border focus:outline-none focus:ring-1 ${darkMode ? 'bg-zinc-900 border-zinc-700/50 focus:border-orange-500 focus:ring-orange-500/20 text-white' : 'bg-white border-slate-200/60 focus:border-[#002FA7] focus:ring-[#002FA7]/10'}`}
                  />
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
              <div className="pb-2 mb-2 flex items-center gap-1.5 text-xs font-bold">
                <AlertTriangle className="w-4 h-4 text-amber-500 animate-bounce" />
                <span>合规税务指南</span>
              </div>
              <div className="my-3" />
              <p className="text-xs opacity-75 leading-relaxed">
                依据我国《个人所得税法》标准，集团薪资发放已默认设置扣税起征点（5,000元）。系统会自动计算出本季度内该员工应缴的个人所得税，并自动从工资条总额中扣除。
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 7.3 薪资发放 */}
      {subTab === 'disburse' && (
        <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
          <div className="pb-2 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
            <div>
              <span className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                工资发放确认书 & 银企直连通道
              </span>
              <p className="text-[10px] opacity-60 mt-0.5">确认无误后点击下方按钮，资金将通过银企接口秒级发放至员工银行卡中。</p>
            </div>

            <button
              onClick={handleDisburseAll}
              className={`px-4 py-2 text-xs font-bold text-white rounded transition-all ${
                darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-[#002FA7] hover:bg-[#002585]'
              }`}
            >
              一键执行银企直连发放 (Disburse)
            </button>
          </div>
          <div className="my-3" />

          <div className="divide-y divide-slate-100 dark:divide-zinc-700/60 mt-2 text-xs">
            {payslips.filter(p => p.month === selectedMonth).map(slip => (
              <div key={slip.id} className="py-3 flex justify-between items-center">
                <div>
                  <span className="font-bold">{slip.employeeName}</span>
                  <span className="opacity-50 ml-2 font-mono">￥{slip.netPay.toLocaleString()}元</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                    slip.status === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {slip.status === 'paid' ? '已汇款发放' : '未付拟定状态'}
                  </span>
                  
                  <button
                    onClick={() => {
                      onUpdatePayslip(slip.id, { status: slip.status === 'paid' ? 'draft' : 'paid' });
                    }}
                    className="text-blue-500 font-semibold"
                  >
                    转换付款状态
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7.4 薪资异议申诉 */}
      {subTab === 'appeals' && (
        <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
          <span className={`text-sm font-bold block pb-2 ${darkMode ? 'text-white' : 'text-slate-800'}`}>
            员工匿名及记名计薪申诉与驳回箱
          </span>
          <div className="my-3" />
          <div className="space-y-3 mt-4 text-xs">
            <div className="p-3.5 rounded bg-slate-50 dark:bg-zinc-900/30 flex justify-between items-center">
              <div>
                <p className="font-semibold">王舒雅 提请 7月加班餐补贴遗漏申诉</p>
                <p className="text-[10px] opacity-60 mt-1">理由：7月10日和12日加班超过21:00，餐补贴100元未在工资单中体现。</p>
              </div>
              <div className="flex gap-1.5">
                <button
                  onClick={() => console.log("已核实并发送更正工单")}
                  className="px-2 py-1 bg-emerald-600 text-white font-bold rounded text-[10px]"
                >
                  复核并退补100元
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
