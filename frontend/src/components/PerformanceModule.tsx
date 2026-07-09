import React, { useState } from 'react';
import { Target, Award, Star, CheckCircle, TrendingUp, AlertCircle, Plus } from 'lucide-react';
import { Employee } from '../types';

interface PerformanceProps {
  employees: Employee[];
  onUpdateEmployee: (id: string, emp: Partial<Employee>) => void;
  darkMode: boolean;
}

export default function PerformanceModule({
  employees,
  onUpdateEmployee,
  darkMode
}: PerformanceProps) {
  const [subTab, setSubTab] = useState<'okr' | 'eval' | 'dist'>('okr');
  const [selectedEmpId, setSelectedEmpId] = useState('emp-1');
  const [evalScore, setEvalScore] = useState<'S' | 'A' | 'B' | 'C' | 'D'>('A');
  const [evalComment, setEvalComment] = useState('');

  const handleSaveEvaluation = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find(e => e.id === selectedEmpId);
    if (!emp) return;

    onUpdateEmployee(selectedEmpId, {
      history: [
        ...emp.history,
        {
          date: new Date().toISOString().split('T')[0],
          type: 'promotion',
          description: `季度绩效复核完成。考核评定级别为: [${evalScore}]。评语：${evalComment || '表现符合预期。'}`
        }
      ]
    });

    setEvalComment('');
    alert(`成功为 ${emp.name} 完成了季度绩效评估定档，已记入其员工档案历史轨迹中！`);
  };

  return (
    <div className="space-y-6">
      {/* Tab select */}
      <div className="flex justify-between items-center pb-2">
        <div>
          <h2 className={`text-lg font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-800'}`}>
            KPI/OKR 绩效闭环管理
          </h2>
          <p className="text-xs md:text-sm opacity-70 mt-1">指标对齐、期中审视、期末评分、绩效申诉、强制分布与定档。</p>
        </div>

        <div className={`p-1 rounded-lg border flex gap-1 ${darkMode ? 'bg-zinc-900 border-zinc-700/50' : 'bg-slate-100 border-slate-200/60'}`}>
          <button
            onClick={() => setSubTab('okr')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-semibold rounded-md transition-all ${
              subTab === 'okr'
                ? darkMode ? 'bg-zinc-800 text-orange-400 font-bold shadow' : 'bg-white text-[#002FA7] font-bold shadow'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            <span>员工 OKR 对齐</span>
          </button>
          <button
            onClick={() => setSubTab('eval')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-semibold rounded-md transition-all ${
              subTab === 'eval'
                ? darkMode ? 'bg-zinc-800 text-orange-400 font-bold shadow' : 'bg-white text-[#002FA7] font-bold shadow'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Star className="w-3.5 h-3.5" />
            <span>考核打分评档</span>
          </button>
          <button
            onClick={() => setSubTab('dist')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-semibold rounded-md transition-all ${
              subTab === 'dist'
                ? darkMode ? 'bg-zinc-800 text-orange-400 font-bold shadow' : 'bg-white text-[#002FA7] font-bold shadow'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>绩效强制分布统计</span>
          </button>
        </div>
      </div>
      <div className="my-3" />

      {/* RENDER CHANNELS */}
      {subTab === 'okr' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
              <span className={`text-sm font-bold block pb-2 ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                研发与市场核心骨干 7月份 OKR 指标目标卡
              </span>
              <div className="my-3" />

              <div className="space-y-4 mt-4 text-xs">
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-zinc-900/20">
                  <p className="font-bold">刘卓越 (资深前端专家) · OKR-Q2</p>
                  <p className="opacity-60 mt-1"><b>[Objective]</b> 极速重构核心HR管理后台，通过前端分包加载，将首屏白屏时间(LCP)压缩至 1.2 秒内。</p>
                  <div className="mt-2.5 space-y-1.5 pl-3 border-l border-blue-500 text-[11px]">
                    <p>● <b>KR-1:</b> 使用 ESBuild 对 server.ts 编译架构打包，降低多源依赖打包体积。 (进度: 85%)</p>
                    <p>● <b>KR-2:</b> 完成在职员工、合同、考勤等 12 个模块组件懒加载改造。 (进度: 60%)</p>
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-slate-50 dark:bg-zinc-900/20">
                  <p className="font-bold">张傲天 (资深后端专家) · OKR-Q2</p>
                  <p className="opacity-60 mt-1"><b>[Objective]</b> 搭建高可用的薪酬计税和银行托付底层服务，确保1万人并发计薪不丢包、无延迟。</p>
                  <div className="mt-2.5 space-y-1.5 pl-3 border-l border-amber-500 text-[11px]">
                    <p>● <b>KR-1:</b> 重写自动综合薪酬算薪底层SQL流，并发压测达到 2000 QPS。 (进度: 100% 已达标)</p>
                    <p>● <b>KR-2:</b> 接入安全合规双层鉴权，防止外部越权读取敏感工资明细。 (进度: 90%)</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
              <h4 className="text-sm font-bold pb-2">目标设定规则 (Aligned OKRs)</h4>
              <div className="my-3" />
              <p className="text-[11px] leading-relaxed opacity-75 space-y-2">
                1. <b>公开透明</b>: 全员OKR卡在全司范围内对齐公开，部门上下级自动关联层层分解。<br /><br />
                2. <b>季中审阅</b>: 主管和导师需每月进行1对1(1on1)谈话，进行进度纠偏与赋能，并在绩效大卡中留底。
              </p>
            </div>
          </div>
        </div>
      )}

      {subTab === 'eval' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
              <span className={`text-sm font-bold block pb-2 ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                期末考核评分定档签批单
              </span>
              <div className="my-3" />

              <form onSubmit={handleSaveEvaluation} className="space-y-4 mt-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] opacity-60 mb-1">选择受评考员工 *</label>
                    <select
                      value={selectedEmpId}
                      onChange={(e) => setSelectedEmpId(e.target.value)}
                      className={`w-full p-2.5 rounded border focus:outline-none ${
                        darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-800'
                      }`}
                    >
                      {employees.filter(e => e.status !== 'inactive').map(e => (
                        <option key={e.id} value={e.id}>{e.name} ({e.positionTitle})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] opacity-60 mb-1">本季度最终考核评定档位 *</label>
                    <select
                      value={evalScore}
                      onChange={(e) => setEvalScore(e.target.value as any)}
                      className={`w-full p-2.5 rounded border focus:outline-none ${
                        darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-800'
                      }`}
                    >
                      <option value="S">S级 - 突破预期，全司典范 (Top 5%)</option>
                      <option value="A">A级 - 明显超出预期 (Top 20%)</option>
                      <option value="B">B级 - 符合核心期望 (Normal 70%)</option>
                      <option value="C">C级 - 亟需重点改善 (Bottom 5%)</option>
                      <option value="D">D级 - 不胜任/不达标</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] opacity-60 mb-1">主管考核述评意见与绩效谈话记录 *</label>
                  <textarea
                    rows={4}
                    required
                    value={evalComment}
                    onChange={(e) => setEvalComment(e.target.value)}
                    placeholder="请输入针对该员工本季度内的贡献输出、行为价值观、专业度、带教方面的综合主管评语（不低于15字）"
                    className={`w-full p-2.5 rounded border focus:outline-none ${
                      darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-800'
                    }`}
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className={`px-5 py-2 rounded text-xs font-bold text-white shadow-xs ${
                      darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-[#002FA7] hover:bg-[#002585]'
                    }`}
                  >
                    保存评估并记入履历大卡
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div>
            <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
              <div className="pb-2 flex items-center gap-1.5 text-xs font-bold">
                <Award className="w-4 h-4 text-orange-500 animate-pulse" />
                <span>绩效定档激励对应机制</span>
              </div>
              <div className="my-3" />
              <div className="text-[11px] opacity-80 space-y-2.5">
                <p>● <b>获评 S/A 级:</b> 自动进入本季度晋升或调薪大池。在职期间优先考虑股权、期权激励分发计划。</p>
                <p>● <b>获评 C/D 级:</b> 自动亮出黄牌警示，HRBP将与带教导师配合，共同草拟《PIP(业绩提升辅导协定)》。</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 8.3 强制分布 */}
      {subTab === 'dist' && (
        <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
          <span className={`text-sm font-bold block pb-2 ${darkMode ? 'text-white' : 'text-slate-800'}`}>
            集团高阶绩效等级强制分布曲线图 (防止主管打人情分)
          </span>
          <div className="my-3" />

          <div className="grid grid-cols-5 gap-3 mt-4 text-center">
            <div className="p-3 rounded bg-blue-50/30 dark:bg-zinc-900/30 border-slate-200/40">
              <span className="text-lg font-bold font-mono text-indigo-500 block">S (5%)</span>
              <span className="text-[10px] opacity-50 block mt-1">顶尖标杆</span>
            </div>
            <div className="p-3 rounded bg-blue-50/30 dark:bg-zinc-900/30 border-slate-200/40">
              <span className="text-lg font-bold font-mono text-blue-500 block">A (20%)</span>
              <span className="text-[10px] opacity-50 block mt-1">优秀骨干</span>
            </div>
            <div className="p-3 rounded bg-emerald-50/30 dark:bg-zinc-900/30 border-slate-200/40">
              <span className="text-lg font-bold font-mono text-emerald-500 block">B (70%)</span>
              <span className="text-[10px] opacity-50 block mt-1">中坚支柱</span>
            </div>
            <div className="p-3 rounded bg-amber-50/30 dark:bg-zinc-900/30 border-slate-200/40">
              <span className="text-lg font-bold font-mono text-amber-500 block">C (5%)</span>
              <span className="text-[10px] opacity-50 block mt-1">提能改善</span>
            </div>
            <div className="p-3 rounded bg-rose-50/30 dark:bg-zinc-900/30 border-slate-200/40">
              <span className="text-lg font-bold font-mono text-rose-500 block">D (0%)</span>
              <span className="text-[10px] opacity-50 block mt-1">不达标准</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
