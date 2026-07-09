import React, { useState } from 'react';
import { Target, Award, Star, CheckCircle, TrendingUp, AlertCircle, Plus } from 'lucide-react';
import { Employee } from '../types';

interface PerformanceProps {
  employees: Employee[];
  onUpdateEmployee: (id: string, emp: Partial<Employee>) => void;
  onSubmitEvaluation: (employeeId: string, score: number, result: string, comment: string) => void;
  darkMode: boolean;
}

export default function PerformanceModule({
  employees,
  onUpdateEmployee,
  onSubmitEvaluation,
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

    const scoreMap: Record<string, number> = { S: 95, A: 85, B: 75, C: 65, D: 50 };
    const score = scoreMap[evalScore] || 80;

    onSubmitEvaluation(selectedEmpId, score, evalScore, evalComment);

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

  // Calculate distribution from employee history
  const distResults = { S: 0, A: 0, B: 0, C: 0, D: 0 };
  employees.forEach(emp => {
    const lastPerf = emp.history?.find(h => h.type === 'promotion');
    if (lastPerf) {
      const match = lastPerf.description?.match(/\[(\w)\]/);
      if (match && match[1] in distResults) distResults[match[1] as keyof typeof distResults]++;
    }
  });

  return (
    <div className="space-y-6">
      {/* Tab select */}
      <div className="flex justify-between items-center pb-2">
        <div>
          <h2 className={`text-base font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-800'}`}>
            KPI/OKR 绩效闭环管理
          </h2>
          <p className="text-xs opacity-70 mt-1">指标对齐、评分定档、强制分布统计。</p>
        </div>
        <div className={`p-1 rounded-lg border flex gap-1 ${darkMode ? 'bg-zinc-900 border-zinc-700/50' : 'bg-slate-100 border-slate-200/60'}`}>
          {(['okr', 'eval', 'dist'] as const).map(tab => (
            <button key={tab} onClick={() => setSubTab(tab)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                subTab === tab
                  ? darkMode ? 'bg-zinc-800 text-orange-400 shadow' : 'bg-white text-[#002FA7] shadow'
                  : 'text-slate-500 hover:text-slate-800'
              }`}>
              {tab === 'okr' ? <><Target className="w-3.5 h-3.5" />OKR</> : tab === 'eval' ? <><Star className="w-3.5 h-3.5" />评分</> : <><TrendingUp className="w-3.5 h-3.5" />分布</>}
            </button>
          ))}
        </div>
      </div>
      <div className="my-3" />

      {subTab === 'okr' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
              <span className={`text-sm font-bold block pb-2 ${darkMode ? 'text-white' : 'text-slate-800'}`}>员工 OKR 指标目标卡</span>
              <div className="my-3" />
              {employees.filter(e => e.status !== 'inactive').slice(0, 3).map(emp => (
                <div key={emp.id} className="p-4 rounded-lg bg-slate-50 dark:bg-zinc-900/20 mt-3 text-xs">
                  <p className="font-bold">{emp.name} ({emp.positionTitle})</p>
                  <p className="opacity-60 mt-1"><b>Objective:</b> 完成 {emp.departmentName} 核心工作目标</p>
                  <div className="mt-2 pl-3 border-l border-blue-500 text-[11px] space-y-1">
                    <p>● <b>KR-1:</b> 关键结果一 (进行中)</p>
                    <p>● <b>KR-2:</b> 关键结果二 (规划中)</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
            <span className={`text-sm font-bold block pb-2 ${darkMode ? 'text-white' : 'text-slate-800'}`}>快捷指南</span>
            <div className="my-3" />
            <p className="text-[11px] opacity-75 leading-relaxed">
              OKR 是一种目标管理框架。本季度公司重点推进产品迭代与团队建设，请各部门负责人根据实际情况拆解部门级目标和关键结果。
            </p>
          </div>
        </div>
      )}

      {subTab === 'eval' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
            <span className={`text-xs font-bold block pb-2 ${darkMode ? 'text-white' : 'text-slate-800'}`}>选择考核对象</span>
            <div className="my-3" />
            <div className="text-xs space-y-4">
              <div>
                <label className="block text-[10px] opacity-60 mb-1">被考核员工</label>
                <select value={selectedEmpId} onChange={e => setSelectedEmpId(e.target.value)}
                  className={`w-full p-2.5 rounded border text-xs outline-none ${
                    darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-800'
                  }`}>
                  {employees.filter(e => e.status !== 'inactive').map(e => (
                    <option key={e.id} value={e.id}>{e.name} ({e.positionTitle})</option>
                  ))}
                </select>
              </div>
              <div className={`p-3 rounded text-[11px] ${darkMode ? 'bg-zinc-900/40' : 'bg-slate-50'}`}>
                <p>当前岗位：{employees.find(e => e.id === selectedEmpId)?.positionTitle}</p>
                <p>入司：{employees.find(e => e.id === selectedEmpId)?.onboardingDate}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <form onSubmit={handleSaveEvaluation} className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
              <span className={`text-xs font-bold block pb-2 ${darkMode ? 'text-white' : 'text-slate-800'}`}>绩效评定</span>
              <div className="my-3" />
              <div className="space-y-4 text-xs">
                <div className="flex gap-3">
                  {(['S', 'A', 'B', 'C', 'D'] as const).map(grade => (
                    <button key={grade} type="button" onClick={() => setEvalScore(grade)}
                      className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                        evalScore === grade
                          ? grade === 'S' ? 'bg-purple-600 text-white' : grade === 'A' ? 'bg-blue-600 text-white' : grade === 'B' ? 'bg-green-600 text-white' : grade === 'C' ? 'bg-amber-500 text-white' : 'bg-red-500 text-white'
                          : darkMode ? 'bg-zinc-900 text-zinc-400' : 'bg-slate-100 text-slate-500'
                      }`}>{grade}</button>
                  ))}
                </div>
                <div>
                  <label className="block text-[10px] opacity-60 mb-1">评语/建议</label>
                  <textarea value={evalComment} onChange={e => setEvalComment(e.target.value)} rows={3}
                    className={`w-full p-2.5 rounded border text-xs outline-none ${
                      darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-800'
                    }`} placeholder="输入绩效评语..." />
                </div>
                <button type="submit"
                  className={`px-5 py-2 rounded text-xs font-bold text-white ${
                    darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-[#002FA7] hover:bg-[#002585]'
                  }`}>提交绩效评��</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {subTab === 'dist' && (
        <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
          <span className={`text-sm font-bold block pb-2 ${darkMode ? 'text-white' : 'text-slate-800'}`}>绩效强制分布统计</span>
          <div className="my-3" />
          <div className="grid grid-cols-5 gap-4 text-center">
            {(['S', 'A', 'B', 'C', 'D'] as const).map(grade => {
              const count = distResults[grade];
              const total = employees.filter(e => e.status !== 'inactive').length;
              const pct = total > 0 ? (count / total * 100).toFixed(1) : '0';
              return (
                <div key={grade} className="p-3 rounded-lg bg-slate-50 dark:bg-zinc-900/20">
                  <p className={`text-2xl font-bold ${
                    grade === 'S' ? 'text-purple-600' : grade === 'A' ? 'text-blue-600' : grade === 'B' ? 'text-green-600' : grade === 'C' ? 'text-amber-500' : 'text-red-500'
                  }`}>{grade}</p>
                  <p className="text-lg font-mono mt-1">{count}人</p>
                  <p className="text-[10px] opacity-60">占{pct}%</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
