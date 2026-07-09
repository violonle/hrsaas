import React, { useState } from 'react';
import { ShieldCheck, UserCheck, AlertCircle, RefreshCw, ThumbsUp, ThumbsDown } from 'lucide-react';
import { OnboardingTask, RegularizationRequest, PromotionRequest, ResignationRequest } from '../types';
import EmptyState from './EmptyState';

interface WorkflowProps {
  onboarding: OnboardingTask[];
  regularization: RegularizationRequest[];
  promotion: PromotionRequest[];
  resignation: ResignationRequest[];
  
  onUpdateOnboarding: (id: string, onb: Partial<OnboardingTask>) => void;
  onUpdateRegularization: (id: string, reg: Partial<RegularizationRequest>) => void;
  onUpdatePromotion: (id: string, prom: Partial<PromotionRequest>) => void;
  onUpdateResignation: (id: string, resign: Partial<ResignationRequest>) => void;

  onApproveRegularization: (reqId: string) => void;
  onApprovePromotion: (reqId: string) => void;
  onApproveResignation: (reqId: string) => void;

  darkMode: boolean;
}

export default function WorkflowModule({
  onboarding,
  regularization,
  promotion,
  resignation,
  onUpdateOnboarding,
  onUpdateRegularization,
  onUpdatePromotion,
  onUpdateResignation,
  onApproveRegularization,
  onApprovePromotion,
  onApproveResignation,
  darkMode
}: WorkflowProps) {
  const [activeWorkflowTab, setActiveWorkflowTab] = useState<'regular' | 'promotion' | 'resignation'>('regular');

  return (
    <div className="space-y-6">
      {/* Tab select */}
      <div className="flex justify-between items-center pb-2">
        <div>
          <h2 className={`text-xl font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-800'}`}>
            多级行政审批与流转工作流
          </h2>
          <p className="text-xs md:text-sm opacity-70 mt-1">
            人事变动、试用转正、高管调薪、辞职遣回等多维全业务线的多层签批追踪。
          </p>
        </div>

        {/* Filter subTabs */}
        <div className={`p-1 rounded-lg flex gap-1 ${darkMode ? 'bg-zinc-900' : 'bg-slate-100'}`}>
          {[
            { id: 'regular', label: `试用转正审核 (${regularization.filter(r => r.status === 'pending').length})` },
            { id: 'promotion', label: `调岗晋升审阅 (${promotion.filter(p => p.status === 'pending').length})` },
            { id: 'resignation', label: `离职与退伙核实 (${resignation.filter(r => r.status === 'pending').length})` }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setActiveWorkflowTab(t.id as any)}
              className={`px-3.5 py-2 text-sm font-semibold rounded-md transition-all ${
                activeWorkflowTab === t.id
                  ? darkMode ? 'bg-zinc-800 text-orange-400 font-bold shadow' : 'bg-white text-[#002FA7] font-bold shadow'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <div className="my-3" />

      {/* RENDER GRID */}
      <div className="space-y-4">
        
        {/* 1. Regularization workflow */}
        {activeWorkflowTab === 'regular' && (
          <div className="space-y-3">
            {regularization.filter(r => r.status === 'pending').map(reg => (
              <div key={reg.id} className={`p-5 rounded-xl shadow-xs flex flex-col sm:flex-row justify-between sm:items-center gap-4 ${
                darkMode ? 'bg-zinc-800' : 'bg-white'
              }`}>
                <div className="text-xs space-y-1.5">
                  <p className="font-bold">【试用转正终审】 {reg.employeeName} ➔ 申请转正正式在职</p>
                  <p className="opacity-60">用人科室：{reg.departmentName} | 对应职位：{reg.positionTitle}</p>
                  <p className="italic bg-slate-50 dark:bg-zinc-900/40 p-2.5 rounded text-[11px]">员工陈述：“{reg.selfEvaluation}”</p>
                </div>

                <div className="flex gap-2 shrink-0 self-end sm:self-center">
                  <button
                    onClick={() => onApproveRegularization(reg.id)}
                    className="flex items-center gap-1 px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>同意转正</span>
                  </button>
                  <button
                    onClick={() => {
                      onUpdateRegularization(reg.id, { status: 'rejected' });
                      console.log("已驳回转正申请");
                    }}
                    className="flex items-center gap-1 px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm"
                  >
                    <ThumbsDown className="w-3.5 h-3.5" />
                    <span>驳回延期</span>
                  </button>
                </div>
              </div>
            ))}
            {regularization.filter(r => r.status === 'pending').length === 0 && (
              <EmptyState
                title="暂无待转正提请"
                description="目前所有试用期员工均已顺利流转，暂未收到新的转正审核审批。"
                darkMode={darkMode}
              />
            )}
          </div>
        )}

        {/* 2. Promotion workflow */}
        {activeWorkflowTab === 'promotion' && (
          <div className="space-y-3">
            {promotion.filter(p => p.status === 'pending').map(prom => (
              <div key={prom.id} className={`p-5 rounded-xl shadow-xs flex flex-col sm:flex-row justify-between sm:items-center gap-4 ${
                darkMode ? 'bg-zinc-800' : 'bg-white'
              }`}>
                <div className="text-xs space-y-1">
                  <p className="font-bold">【调岗调薪审批】 {prom.employeeName}</p>
                  <p className="opacity-60">调动职位: {prom.currentTitle} ➔ <b className="text-blue-500">{prom.targetTitle}</b></p>
                  <p className="opacity-60">调动职级: {prom.currentGrade} ➔ <b className="text-blue-500">{prom.targetGrade}</b></p>
                  <p className="italic bg-slate-50 dark:bg-zinc-900/40 p-2 rounded text-[11px]">理由：{prom.reason}</p>
                </div>

                <div className="flex gap-2 shrink-0 self-end sm:self-center">
                  <button
                    onClick={() => onApprovePromotion(prom.id)}
                    className="flex items-center gap-1 px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>核准异动</span>
                  </button>
                  <button
                    onClick={() => {
                       onUpdatePromotion(prom.id, { status: 'rejected' });
                       console.log("已驳回该晋升调动提请");
                    }}
                    className="flex items-center gap-1 px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm"
                  >
                    <ThumbsDown className="w-3.5 h-3.5" />
                    <span>驳回</span>
                  </button>
                </div>
              </div>
            ))}
            {promotion.filter(p => p.status === 'pending').length === 0 && (
              <EmptyState
                title="暂无待晋升申请"
                description="目前没有收到各科室提交的调薪、调岗或职务晋升申请审批案。"
                darkMode={darkMode}
              />
            )}
          </div>
        )}

        {/* 3. Resignation workflow */}
        {activeWorkflowTab === 'resignation' && (
          <div className="space-y-3">
            {resignation.filter(r => r.status === 'pending').map(resign => (
              <div key={resign.id} className={`p-5 rounded-xl shadow-xs flex flex-col sm:flex-row justify-between sm:items-center gap-4 ${
                darkMode ? 'bg-zinc-800' : 'bg-white'
              }`}>
                <div className="text-xs space-y-1">
                  <p className="font-bold text-rose-500">【离职申请终审】 {resign.employeeName}</p>
                  <p className="opacity-60">部门科室：{resign.departmentName} | 对应职位：{resign.positionTitle}</p>
                  <p className="opacity-60 text-red-500">预定离任工作截止日期：{resign.lastDate}</p>
                  <p className="italic bg-slate-50 dark:bg-zinc-900/40 p-2 rounded text-[11px]">辞职原因：“{resign.reason}”</p>
                </div>

                <div className="flex gap-2 shrink-0 self-end sm:self-center">
                  <button
                    onClick={() => onApproveResignation(resign.id)}
                    className="flex items-center gap-1 px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>同意离职并生成交接工单</span>
                  </button>
                </div>
              </div>
            ))}
            {resignation.filter(r => r.status === 'pending').length === 0 && (
              <EmptyState
                title="暂无待离职辞呈"
                description="当前没有生效或流转中的员工主动离职或辞呈审批工作流。"
                darkMode={darkMode}
              />
            )}
          </div>
        )}

      </div>
    </div>
  );
}
