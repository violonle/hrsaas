import React, { useState } from 'react';
import { motion } from 'motion/react';
import EmptyState from './EmptyState';
import {
  Users,
  CheckCircle,
  Clock,
  ArrowUpRight,
  TrendingUp,
  AlertTriangle,
  FileSpreadsheet,
  PartyPopper,
  Zap,
  CalendarDays,
  UserPlus,
  Compass
} from 'lucide-react';
import {
  Employee,
  OnboardingTask,
  RegularizationRequest,
  PromotionRequest,
  ResignationRequest
} from '../types';

interface WorkbenchProps {
  employees: Employee[];
  onboarding: OnboardingTask[];
  regularization: RegularizationRequest[];
  promotion: PromotionRequest[];
  resignation: ResignationRequest[];
  onApproveRegularization: (id: string, approve: boolean) => void;
  onApprovePromotion: (id: string, approve: boolean) => void;
  onApproveResignation: (id: string, approve: boolean) => void;
  onApproveOnboarding: (id: string) => void;
  darkMode: boolean;
  setActiveTab: (tab: string) => void;
}

export default function Workbench({
  employees,
  onboarding,
  regularization,
  promotion,
  resignation,
  onApproveRegularization,
  onApprovePromotion,
  onApproveResignation,
  onApproveOnboarding,
  darkMode,
  setActiveTab
}: WorkbenchProps) {
  const [todoList, setTodoList] = useState([
    { id: 1, text: '审阅《研发部前端架构师P4晋升答辩材料》', done: false, priority: 'high', due: '今天 18:00' },
    { id: 2, text: '发送王菲（资深HRBP候选人）Offer函件', done: false, priority: 'medium', due: '明天 12:00' },
    { id: 3, text: '配置2026年Q3度考核KPI/OKR标准方案', done: true, priority: 'low', due: '已完成' },
    { id: 4, text: '与财务部进行本月社保基数、公积金比例对账', done: false, priority: 'medium', due: '后天' }
  ]);

  const [newTodoText, setNewTodoText] = useState('');

  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodoText.trim()) return;
    setTodoList([
      ...todoList,
      {
        id: Date.now(),
        text: newTodoText,
        done: false,
        priority: 'medium',
        due: '暂无期限'
      }
    ]);
    setNewTodoText('');
  };

  const toggleTodo = (id: number) => {
    setTodoList(todoList.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  // Compute stats
  const activeCount = employees.filter(e => e.status === 'active').length;
  const probationCount = employees.filter(e => e.status === 'probation').length;
  const pendingApprovalsCount = 
    regularization.filter(r => r.status === 'pending').length +
    promotion.filter(p => p.status === 'pending').length +
    resignation.filter(rs => rs.status === 'pending').length;

  const getGreetingAndIcon = () => {
    const hr = new Date().getHours();
    if (hr >= 5 && hr < 12) {
      return {
        greeting: '早上好',
        text: '早安，元气满满的一天开始了',
        sub: '上午好！愿您今天的工作充满智慧与高效成果。',
        bgGradient: darkMode 
          ? 'from-amber-500/10 via-zinc-900 to-zinc-900 border-amber-500/20' 
          : 'from-amber-50/60 via-white to-orange-50/20 border-amber-200/50',
        textColor: 'text-amber-600 dark:text-amber-400',
        svg: (
          <svg className="w-14 h-14" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="sunGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
            </defs>
            <motion.circle 
              cx="50" 
              cy="50" 
              r="28" 
              stroke="url(#sunGlow)" 
              strokeWidth="2" 
              strokeDasharray="6 8"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 25, ease: "linear" }}
            />
            <motion.circle 
              cx="50" 
              cy="50" 
              r="20" 
              fill="url(#sunGlow)" 
              opacity="0.15"
              animate={{ scale: [1, 1.12, 1] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            />
            <circle cx="50" cy="50" r="16" fill="url(#sunGlow)" />
            <motion.path 
              d="M50 15V8M50 92V85M15 50H8M92 50H85" 
              stroke="#fbbf24" 
              strokeWidth="2.5" 
              strokeLinecap="round"
              animate={{ scale: [0.95, 1.05, 0.95] }}
              transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
            />
          </svg>
        )
      };
    } else if (hr >= 12 && hr < 14) {
      return {
        greeting: '中午好',
        text: '中午好，工作辛苦了',
        sub: '适当的午休能让下午的工作更高效，记得按时就餐。',
        bgGradient: darkMode 
          ? 'from-orange-500/10 via-zinc-900 to-zinc-900 border-orange-500/20' 
          : 'from-orange-50/50 via-white to-blue-50/20 border-orange-200/50',
        textColor: 'text-orange-600 dark:text-orange-400',
        svg: (
          <svg className="w-14 h-14" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="noonGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f97316" />
                <stop offset="100%" stopColor="#ea580c" />
              </linearGradient>
            </defs>
            <motion.circle 
              cx="50" 
              cy="50" 
              r="30" 
              stroke="url(#noonGlow)" 
              strokeWidth="1.5" 
              strokeDasharray="4 6"
              animate={{ rotate: -360 }}
              transition={{ repeat: Infinity, duration: 30, ease: "linear" }}
            />
            <motion.circle 
              cx="50" 
              cy="50" 
              r="18" 
              fill="url(#noonGlow)" 
              animate={{ scale: [1, 1.1, 1], opacity: [0.2, 0.35, 0.2] }}
              transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
            />
            <circle cx="50" cy="50" r="13" fill="url(#noonGlow)" />
          </svg>
        )
      };
    } else if (hr >= 14 && hr < 18) {
      return {
        greeting: '下午好',
        text: '下午好，一杯热咖啡，激发无限创意',
        sub: '来杯红茶或拿铁，继续保持敏捷思维与高效执行力。',
        bgGradient: darkMode 
          ? 'from-blue-500/10 via-zinc-900 to-zinc-900 border-blue-500/20' 
          : 'from-blue-50/50 via-white to-indigo-50/30 border-blue-200/50',
        textColor: 'text-blue-600 dark:text-blue-400',
        svg: (
          <svg className="w-14 h-14" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="afternoonGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#1d4ed8" />
              </linearGradient>
            </defs>
            <motion.circle 
              cx="50" 
              cy="50" 
              r="26" 
              stroke="url(#afternoonGlow)" 
              strokeWidth="2" 
              strokeDasharray="10 4"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
            />
            <motion.path 
              d="M38 45 Q50 35 62 45" 
              stroke="url(#afternoonGlow)" 
              strokeWidth="3.5" 
              strokeLinecap="round"
              animate={{ y: [-1.5, 1.5, -1.5] }}
              transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
            />
            <circle cx="50" cy="54" r="9" fill="url(#afternoonGlow)" />
          </svg>
        )
      };
    } else if (hr >= 18 && hr < 23) {
      return {
        greeting: '晚上好',
        text: '晚上好，今天的汗水浇灌明天的成就',
        sub: '夜幕低垂，辛苦忙碌了一天，请放松疲惫的心情。',
        bgGradient: darkMode 
          ? 'from-indigo-500/15 via-zinc-900 to-zinc-900 border-indigo-500/20' 
          : 'from-indigo-50/60 via-white to-purple-50/30 border-indigo-200/50',
        textColor: 'text-indigo-600 dark:text-indigo-400',
        svg: (
          <svg className="w-14 h-14" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="eveningGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#4f46e5" />
              </linearGradient>
            </defs>
            <motion.path 
              d="M40 32 C52 32 62 42 62 54 C62 64 56 70 48 73 C38 73 32 64 32 50 C32 40 35 34 40 32 Z" 
              fill="url(#eveningGlow)"
              animate={{ scale: [1, 1.05, 1], rotate: [0, 5, 0] }}
              transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
            />
            <motion.circle 
              cx="72" 
              cy="34" 
              r="1.5" 
              fill="#e0e7ff"
              animate={{ opacity: [0.2, 1, 0.2] }}
              transition={{ repeat: Infinity, duration: 2, delay: 0.5 }}
            />
            <motion.circle 
              cx="26" 
              cy="30" 
              r="1" 
              fill="#e0e7ff"
              animate={{ opacity: [0.2, 1, 0.2] }}
              transition={{ repeat: Infinity, duration: 2, delay: 1 }}
            />
          </svg>
        )
      };
    } else {
      return {
        greeting: '夜深了',
        text: '夜深了，注意休息，明天会更好',
        sub: '深夜寂静，请妥善保存工作内容并适时休息，祝您好梦。',
        bgGradient: darkMode 
          ? 'from-violet-500/15 via-zinc-900 to-zinc-900 border-violet-500/20' 
          : 'from-violet-50/60 via-white to-purple-50/30 border-violet-200/50',
        textColor: 'text-violet-600 dark:text-violet-400',
        svg: (
          <svg className="w-14 h-14" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="nightGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#6d28d9" />
              </linearGradient>
            </defs>
            <motion.path 
              d="M38 34 C48 34 58 42 58 52 C58 60 52 66 46 69 C38 69 32 60 32 50 C32 42 34 38 38 34 Z" 
              fill="url(#nightGlow)"
              animate={{ scale: [1, 1.06, 1], rotate: [0, 8, 0] }}
              transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
            />
            <motion.circle cx="68" cy="38" r="1" fill="#fff" animate={{ opacity: [0.1, 0.9, 0.1] }} transition={{ repeat: Infinity, duration: 1.5 }} />
            <motion.circle cx="52" cy="22" r="1.2" fill="#fff" animate={{ opacity: [0.1, 1, 0.1] }} transition={{ repeat: Infinity, duration: 2, delay: 0.7 }} />
          </svg>
        )
      };
    }
  };

  const currentWelcome = getGreetingAndIcon();

  return (
    <div className="space-y-6">
      {/* Personalized Welcome Banner with Entering SVG Animation */}
      <motion.div 
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 350, damping: 30 }}
        className={`p-6 rounded-2xl border shadow-xs transition-all relative overflow-hidden bg-gradient-to-r ${currentWelcome.bgGradient}`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 relative z-10">
          <div className="flex items-center gap-4">
            {/* Animating Dynamic SVG Icon */}
            <motion.div 
              initial={{ scale: 0.8, rotate: -15 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 400, damping: 20, delay: 0.1 }}
              className="p-1.5 rounded-xl bg-white/40 dark:bg-zinc-800/40 border border-white/40 dark:border-zinc-700/30 backdrop-blur-xs flex items-center justify-center shrink-0 shadow-xs"
            >
              {currentWelcome.svg}
            </motion.div>
            
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className={`text-[10px] uppercase tracking-widest font-extrabold px-2.5 py-0.5 rounded-full font-sans bg-white/80 dark:bg-zinc-800/80 border border-slate-100 dark:border-zinc-700/50 shadow-2xs ${currentWelcome.textColor}`}>
                  {currentWelcome.greeting}
                </span>
                <span className="text-xs opacity-50 font-mono">2026年7月7日</span>
              </div>
              <h2 className={`text-lg font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                王舒雅 (HR总监)，{currentWelcome.text}
              </h2>
              <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                {currentWelcome.sub} 当前有 <span className="font-semibold text-red-500">{pendingApprovalsCount}</span> 项待签批事项，以及 <span className="font-bold text-orange-500 cursor-pointer hover:underline" onClick={() => setActiveTab('risk-radar')}>3 项活跃组织风险信号</span>，祝您工作顺利！
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setActiveTab('ai-assistant')}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded-xl shadow-xs hover:shadow-md transition-all cursor-pointer ${
                darkMode 
                  ? 'bg-orange-500 hover:bg-orange-600 text-white shadow-orange-500/10' 
                  : 'bg-[#002FA7] hover:bg-[#002585] text-white shadow-blue-500/10'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>AI 快速问策</span>
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded-xl border shadow-2xs transition-all cursor-pointer ${
                darkMode 
                  ? 'bg-zinc-800 border-zinc-700 hover:bg-zinc-750 text-zinc-200' 
                  : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>数据大盘</span>
            </button>
            <button
              onClick={() => setActiveTab('risk-radar')}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded-xl border shadow-2xs transition-all cursor-pointer ${
                darkMode 
                  ? 'bg-rose-950/40 border-rose-900/50 hover:bg-rose-900/40 text-rose-300' 
                  : 'bg-rose-50 border-rose-200 hover:bg-rose-100 text-rose-700'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
              <span>组织风险雷达</span>
            </button>
          </div>
        </div>
      </motion.div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: '在职员工总数',
            value: employees.length,
            sub: `正式: ${activeCount} | 试用: ${probationCount}`,
            icon: Users,
            color: darkMode ? 'text-orange-400 bg-orange-950/20' : 'text-blue-700 bg-blue-50',
            trend: '+12.4% MoM'
          },
          {
            title: '试用期管理',
            value: probationCount,
            sub: `${regularization.filter(r => r.status === 'pending').length} 人提交转正申请`,
            icon: UserPlus,
            color: 'text-emerald-500 bg-emerald-500/10',
            trend: '运转正常'
          },
          {
            title: '待处理审批流',
            value: pendingApprovalsCount,
            sub: '急需决策',
            icon: Clock,
            color: 'text-amber-500 bg-amber-500/10',
            trend: '15分钟平均时效'
          },
          {
            title: '月度考勤异常率',
            value: '2.4%',
            sub: '环比上月下降 0.8%',
            icon: AlertTriangle,
            color: 'text-red-400 bg-red-400/10',
            trend: '极低预警'
          }
        ].map((m, idx) => (
          <motion.div
            key={idx}
            whileHover={{ scale: 1.025, y: -2 }}
            whileTap={{ scale: 0.985 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className={`p-5 rounded-xl shadow-xs hover:shadow-md transition-all cursor-pointer ${
              darkMode ? 'bg-zinc-800 hover:bg-zinc-850' : 'bg-white hover:bg-slate-50/50'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>{m.title}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${darkMode ? 'bg-zinc-700 text-zinc-300' : 'bg-slate-100 text-slate-600'}`}>
                {m.trend}
              </span>
            </div>
            <div className="flex items-center gap-4 mt-3">
              <div className={`p-2 rounded-lg ${m.color}`}>
                <m.icon className="w-5 h-5" />
              </div>
              <div>
                <p className={`text-2xl font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                  {m.value}
                </p>
                <p className={`text-[10px] mt-0.5 ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`}>
                  {m.sub}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column - Todo & Reminders (Span 2) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Actionable Approvals */}
          <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
            <div className="flex items-center justify-between pb-2">
              <div className="flex items-center gap-2">
                <span className={`w-1.5 h-3.5 rounded-full ${darkMode ? 'bg-orange-500' : 'bg-[#002FA7]'}`}></span>
                <h3 className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-slate-800'}`}>审批任务排队</h3>
              </div>
              <span className="text-[10px] text-red-500 font-bold bg-red-100 dark:bg-red-950/40 px-2 py-0.5 rounded-full">
                实时流程
              </span>
            </div>
            <div className="my-3" />

            <div className="divide-y divide-slate-100 dark:divide-zinc-700/60 mt-2">
              {/* Regularization pending */}
              {regularization.filter(r => r.status === 'pending').map(req => (
                <div key={req.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-amber-500">【转正申请】</span>
                      <span className={`font-semibold ${darkMode ? 'text-white' : 'text-slate-800'}`}>{req.employeeName}</span>
                      <span className="opacity-60">{req.departmentName} · {req.positionTitle}</span>
                    </div>
                    <p className={`mt-1 text-[11px] italic line-clamp-1 ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                      “{req.selfEvaluation}”
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => onApproveRegularization(req.id, false)}
                      className={`px-2.5 py-1 rounded border text-[10px] font-medium transition-all ${
                        darkMode ? 'border-zinc-700 hover:bg-zinc-700 text-zinc-300' : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      驳回
                    </button>
                    <button
                      onClick={() => onApproveRegularization(req.id, true)}
                      className={`px-2.5 py-1 rounded text-[10px] font-medium text-white transition-all ${
                        darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-[#002FA7] hover:bg-[#002585]'
                      }`}
                    >
                      同意转正
                    </button>
                  </div>
                </div>
              ))}

              {/* Promotion pending */}
              {promotion.filter(p => p.status === 'pending').map(req => (
                <div key={req.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-purple-500">【晋升审批】</span>
                      <span className={`font-semibold ${darkMode ? 'text-white' : 'text-slate-800'}`}>{req.employeeName}</span>
                      <span className="opacity-60">
                        申请晋升为：<span className="text-purple-400 font-medium">{req.targetTitle} ({req.targetGrade})</span>
                      </span>
                    </div>
                    <p className={`mt-1 text-[11px] line-clamp-1 ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                      原因: {req.reason}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => onApprovePromotion(req.id, false)}
                      className={`px-2.5 py-1 rounded border text-[10px] font-medium transition-all ${
                        darkMode ? 'border-zinc-700 hover:bg-zinc-700 text-zinc-300' : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      驳回
                    </button>
                    <button
                      onClick={() => onApprovePromotion(req.id, true)}
                      className={`px-2.5 py-1 rounded text-[10px] font-medium text-white transition-all ${
                        darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-[#002FA7] hover:bg-[#002585]'
                      }`}
                    >
                      批准晋升
                    </button>
                  </div>
                </div>
              ))}

              {/* Resignation pending */}
              {resignation.filter(r => r.status === 'pending').map(req => (
                <div key={req.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-rose-500">【离职申请】</span>
                      <span className={`font-semibold ${darkMode ? 'text-white' : 'text-slate-800'}`}>{req.employeeName}</span>
                      <span className="opacity-60">{req.departmentName} · {req.positionTitle}</span>
                    </div>
                    <p className={`mt-1 text-[11px] line-clamp-1 ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                      原因: {req.reason} | 离职日期: {req.lastDate}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => onApproveResignation(req.id, false)}
                      className={`px-2.5 py-1 rounded border text-[10px] font-medium transition-all ${
                        darkMode ? 'border-zinc-700 hover:bg-zinc-700 text-zinc-300' : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      驳回留用
                    </button>
                    <button
                      onClick={() => onApproveResignation(req.id, true)}
                      className="px-2.5 py-1 rounded text-[10px] font-medium text-white bg-rose-600 hover:bg-rose-700 transition-all"
                    >
                      准予离职
                    </button>
                  </div>
                </div>
              ))}

              {pendingApprovalsCount === 0 && (
                <div className="py-8 text-center text-xs opacity-60 flex flex-col items-center justify-center gap-2">
                  <CheckCircle className="w-8 h-8 text-emerald-500" />
                  <span>太棒了！所有行政审批均已处理完毕</span>
                </div>
              )}
            </div>
          </div>

          {/* Interactive Todo List */}
          <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
            <div className="flex items-center justify-between pb-2">
              <div className="flex items-center gap-2">
                <span className={`w-1.5 h-3.5 rounded-full ${darkMode ? 'bg-orange-500' : 'bg-[#002FA7]'}`}></span>
                <h3 className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-slate-800'}`}>我的备忘待办</h3>
              </div>
              <span className="text-[10px] opacity-60">
                双击可划掉任务
              </span>
            </div>
            <div className="my-3" />

            {/* Add Todo Form */}
            <form onSubmit={handleAddTodo} className="flex gap-2 mt-4">
              <input
                type="text"
                value={newTodoText}
                onChange={(e) => setNewTodoText(e.target.value)}
                placeholder="添加一条行政或事务备忘录..."
                className={`flex-1 text-xs px-3 py-2 rounded-lg border transition-all ${
                  darkMode
                    ? 'bg-zinc-900 border-zinc-700 text-white focus:border-orange-500 focus:outline-none'
                    : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-[#002FA7] focus:outline-none'
                }`}
              />
              <button
                type="submit"
                className={`px-4 py-2 text-xs font-semibold rounded-lg text-white transition-all ${
                  darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-[#002FA7] hover:bg-[#002585]'
                }`}
              >
                添加
              </button>
            </form>

            <div className="space-y-2.5 mt-4">
              {todoList.map(todo => (
                <div
                  key={todo.id}
                  onClick={() => toggleTodo(todo.id)}
                  className={`p-3 rounded-lg flex items-center justify-between cursor-pointer transition-all ${
                    todo.done
                      ? 'opacity-40 line-through bg-transparent border-transparent'
                      : darkMode
                        ? 'bg-zinc-900/40 hover:bg-zinc-900/60'
                        : 'bg-slate-50/50 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={todo.done}
                      readOnly
                      className={`w-3.5 h-3.5 rounded border ${
                        darkMode ? 'accent-orange-500 border-zinc-600' : 'accent-blue-600 border-slate-300'
                      }`}
                    />
                    <span className={`text-xs ${darkMode ? 'text-zinc-200' : 'text-slate-700'}`}>{todo.text}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {todo.priority === 'high' && (
                      <span className="text-[9px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded-full font-bold">紧急</span>
                    )}
                    {todo.priority === 'medium' && (
                      <span className="text-[9px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full">常规</span>
                    )}
                    <span className="text-[9px] opacity-60 font-mono shrink-0">{todo.due}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column - Reminders, Anniversaries & Links */}
        <div className="space-y-6">
          
          {/* Quick Onboarding Tracking */}
          <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
            <div className="flex items-center justify-between pb-2">
              <h3 className={`text-xs font-semibold ${darkMode ? 'text-zinc-300' : 'text-slate-700'}`}>待跟进入职人员</h3>
              <button onClick={() => setActiveTab('personnel')} className="text-[10px] text-blue-500 dark:text-orange-400 hover:underline">
                去人事管理
              </button>
            </div>
            <div className="my-3" />
            <div className="space-y-3 mt-3">
              {onboarding.filter(o => o.status === 'pending').map(onb => {
                const total = onb.tasks.length;
                const completed = onb.tasks.filter(t => t.done).length;
                const percent = Math.round((completed / total) * 100);

                return (
                  <div key={onb.id} className="text-xs space-y-1.5 p-3 rounded-lg bg-zinc-50/50 dark:bg-zinc-900/20">
                    <div className="flex justify-between items-center">
                      <span className={`font-semibold ${darkMode ? 'text-white' : 'text-slate-800'}`}>{onb.employeeName}</span>
                      <span className="opacity-60">{onb.positionTitle}</span>
                    </div>
                    <div className="flex justify-between text-[10px] opacity-50">
                      <span>物料与环境部署</span>
                      <span>{completed}/{total} 任务</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-zinc-700 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-500 ${
                          darkMode ? 'bg-orange-500' : 'bg-[#002FA7]'
                        }`}
                        style={{ width: `${percent}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between items-center pt-1.5">
                      <span className="text-[9px] opacity-60">收集资料: {onb.collectedDocs.length}份已齐备</span>
                      <button
                        onClick={() => onApproveOnboarding(onb.id)}
                        className={`text-[9px] font-semibold tracking-wide px-1.5 py-0.5 rounded ${
                          percent === 100
                            ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                            : 'bg-slate-200 dark:bg-zinc-700 text-slate-600 dark:text-zinc-300 hover:bg-slate-300'
                        }`}
                      >
                        {percent === 100 ? '批准入职归档' : '强行归档'}
                      </button>
                    </div>
                  </div>
                );
              })}
              {onboarding.filter(o => o.status === 'pending').length === 0 && (
                <EmptyState
                  title="暂无新晋入职队列"
                  description="当前所有新员工档案材料与入职检查均已闭环归档。"
                  darkMode={darkMode}
                />
              )}
            </div>
          </div>

          {/* Anniversaries & Announce */}
          <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
            <div className="flex items-center gap-2 pb-2">
              <PartyPopper className={`w-4 h-4 ${darkMode ? 'text-orange-400' : 'text-blue-700'}`} />
              <h3 className={`text-xs font-semibold ${darkMode ? 'text-white' : 'text-slate-800'}`}>员工关怀 & 备忘</h3>
            </div>
            <div className="my-3" />
            <div className="space-y-3.5 mt-3 text-xs">
              <div className="flex items-start gap-2.5">
                <span className="bg-orange-100 text-orange-700 p-1 rounded font-bold font-mono text-[10px] shrink-0">07-09</span>
                <div>
                  <p className={`font-semibold ${darkMode ? 'text-white' : 'text-slate-800'}`}>周杰伦 生日快乐 🎂</p>
                  <p className="text-[10px] opacity-60 mt-0.5">研发中心·前端高级开发 28岁。记得在钉钉/飞书推送贺卡与蛋糕券。</p>
                </div>
              </div>
              
              <div className="flex items-start gap-2.5">
                <span className="bg-blue-100 text-blue-700 p-1 rounded font-bold font-mono text-[10px] shrink-0">07-15</span>
                <div>
                  <p className={`font-semibold ${darkMode ? 'text-white' : 'text-slate-800'}`}>苏格拉 入职3周年纪念 🏅</p>
                  <p className="text-[10px] opacity-60 mt-0.5">产品与设计部·高级产品经理。即将触发“金牌老员工荣誉假”提醒。</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="bg-rose-100 text-rose-700 p-1 rounded font-bold font-mono text-[10px] shrink-0">07-30</span>
                <div>
                  <p className={`font-semibold ${darkMode ? 'text-white' : 'text-slate-800'}`}>劳动合同续签预警 ⚠️</p>
                  <p className="text-[10px] opacity-60 mt-0.5">苏格拉的《保密与竞业限制协议》到期，需提请法务起草续签文件。</p>
                </div>
              </div>
            </div>
          </div>

          {/* System Announcement Panel */}
          <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
            <div className="flex items-center gap-2 pb-2">
              <Compass className={`w-4 h-4 ${darkMode ? 'text-orange-400' : 'text-blue-700'}`} />
              <h3 className={`text-xs font-semibold ${darkMode ? 'text-white' : 'text-slate-800'}`}>组织公告公告栏</h3>
            </div>
            <div className="my-3" />
            <div className="mt-3 text-xs space-y-2.5">
              <div className="p-2.5 rounded bg-slate-50 dark:bg-zinc-900/40 border-l-2 border-amber-500">
                <p className={`font-medium ${darkMode ? 'text-zinc-200' : 'text-slate-700'}`}>《关于2026年高温津贴发放标准的通知》</p>
                <p className="text-[10px] opacity-50 mt-1">发文部门: 财务部 | 2026-07-01</p>
              </div>
              <div className="p-2.5 rounded bg-slate-50 dark:bg-zinc-900/40 border-l-2 border-blue-600">
                <p className={`font-medium ${darkMode ? 'text-zinc-200' : 'text-slate-700'}`}>《HR智慧管理系统正式部署上线通知》</p>
                <p className="text-[10px] opacity-50 mt-1">发文部门: 信息技术部 | 2026-06-25</p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
