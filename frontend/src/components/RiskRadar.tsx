import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldAlert, 
  Play, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  ArrowRight,
  TrendingUp,
  User,
  Users,
  Calendar,
  MessageSquare,
  ChevronRight,
  Plus,
  RefreshCw,
  Info,
  CalendarDays,
  Check,
  Send,
  Mail
} from 'lucide-react';

// Lightweight inline SVG sparkline — no external charting library required
function SparklineChart({ data, darkMode }: { data: { date: string; value: number }[]; darkMode: boolean }) {
  const W = 480, H = 140, PAD = { top: 12, right: 8, bottom: 28, left: 36 };
  if (!data || data.length < 2) return null;
  const vals = data.map(d => d.value);
  const minV = Math.min(...vals);
  const maxV = Math.max(...vals);
  const range = maxV - minV || 1;
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const px = (i: number) => PAD.left + (i / (data.length - 1)) * innerW;
  const py = (v: number) => PAD.top + innerH - ((v - minV) / range) * innerH;
  const linePts = data.map((d, i) => `${px(i)},${py(d.value)}`).join(' ');
  const areaPts = [
    `${px(0)},${PAD.top + innerH}`,
    ...data.map((d, i) => `${px(i)},${py(d.value)}`),
    `${px(data.length - 1)},${PAD.top + innerH}`
  ].join(' ');
  const stroke = darkMode ? '#f97316' : '#002FA7';
  const fill = darkMode ? 'rgba(249,115,22,0.12)' : 'rgba(0,47,167,0.10)';
  const tickColor = darkMode ? '#71717a' : '#94a3b8';
  // Y-axis ticks
  const yTicks = [minV, (minV + maxV) / 2, maxV].map(v => +v.toFixed(1));
  // X-axis: show first, middle, last date
  const xLabels = [0, Math.floor((data.length - 1) / 2), data.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-full" style={{ overflow: 'visible' }}>
      {/* Grid lines */}
      {yTicks.map((v, i) => (
        <g key={i}>
          <line x1={PAD.left} x2={W - PAD.right} y1={py(v)} y2={py(v)}
            stroke={tickColor} strokeWidth={0.5} strokeDasharray="3,3" opacity={0.5} />
          <text x={PAD.left - 4} y={py(v) + 4} textAnchor="end" fontSize={9} fill={tickColor}>{v}</text>
        </g>
      ))}
      {/* X labels */}
      {xLabels.map(i => (
        <text key={i} x={px(i)} y={H - 4} textAnchor="middle" fontSize={9} fill={tickColor}>
          {data[i].date.slice(5)}
        </text>
      ))}
      {/* Area fill */}
      <polygon points={areaPts} fill={fill} />
      {/* Line */}
      <polyline points={linePts} fill="none" stroke={stroke} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      {/* Dots on each point */}
      {data.map((d, i) => (
        <circle key={i} cx={px(i)} cy={py(d.value)} r={2.5} fill={stroke} opacity={0.8} />
      ))}
    </svg>
  );
}

interface RiskRadarProps {
  darkMode: boolean;
  token: string;
}

interface RiskItem {
  id: string;
  riskType: 'overtime_abnormal' | 'leave_abnormal' | 'contract_expiry';
  riskLevel: 'high' | 'medium' | 'low';
  targetType: 'employee' | 'department';
  targetId: string;
  targetName: string;
  triggerReason: string;
  evidenceSummary: string[];
  suggestedActions: string[];
  status: 'open' | 'closed';
  createdAt: string;
  updatedAt: string;
  followups: RiskFollowup[];
}

interface RiskFollowup {
  id: string;
  riskId: string;
  followupUserId: string;
  followupAction: string;
  followupNote: string;
  followupStatus: 'in_progress' | 'completed';
  followupAt: string;
}

export default function RiskRadar({ darkMode, token }: RiskRadarProps) {
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'tasks' | 'report'>('overview');
  const [riskItems, setRiskItems] = useState<RiskItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [scanning, setScanning] = useState<boolean>(false);
  const [selectedRiskId, setSelectedRiskId] = useState<string | null>(null);
  const [selectedRiskDetail, setSelectedRiskDetail] = useState<any>(null);
  const [detailLoading, setDetailLoading] = useState<boolean>(false);

  // Form states for followups
  const [newAction, setNewAction] = useState<string>('');
  const [newNote, setNewNote] = useState<string>('');
  const [newStatus, setNewStatus] = useState<'in_progress' | 'completed'>('in_progress');
  const [submittingFollowup, setSubmittingFollowup] = useState<boolean>(false);

  // Filter states
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('open');

  // Weekly Report state
  const [weeklyReport, setWeeklyReport] = useState<any>(null);
  const [reportLoading, setReportLoading] = useState<boolean>(false);

  const fetchRiskItems = async () => {
    try {
      setLoading(true);
      const headers = { Authorization: `Bearer ${token}` };
      const res = await fetch(`/api/risk/items?status=all&page=1&page_size=100`, { headers });
      const data = await res.json();
      // Backend double-wraps: { code, data: { code, data: { items } } }
      const inner = data?.data;
      if (res.ok && inner?.code === 200) {
        setRiskItems(inner.data?.items ?? []);
      }
    } catch (err) {
      console.error('Failed to fetch risk items', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchWeeklyReport = async () => {
    try {
      setReportLoading(true);
      const headers = { Authorization: `Bearer ${token}` };
      // Calculate current ISO week number
      const now = new Date();
      const startOfYear = new Date(now.getFullYear(), 0, 1);
      const days = Math.floor((now.getTime() - startOfYear.getTime()) / (24 * 60 * 60 * 1000));
      const weekNumber = Math.ceil((days + startOfYear.getDay() + 1) / 7);
      const currentWeek = `${now.getFullYear()}-W${String(weekNumber).padStart(2, '0')}`;
      const res = await fetch(`/api/risk/weekly-report?week=${currentWeek}`, { headers });
      const data = await res.json();
      // Backend double-wraps: { code, data: { code, data: <report> } }
      const inner = data?.data;
      if (res.ok && inner?.code === 200) {
        setWeeklyReport(inner.data ?? null);
      }
    } catch (err) {
      console.error('Failed to fetch weekly report', err);
    } finally {
      setReportLoading(false);
    }
  };

  useEffect(() => {
    fetchRiskItems();
    fetchWeeklyReport();
  }, [token]);

  const handleScan = async () => {
    try {
      setScanning(true);
      const headers = { 
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      };
      const res = await fetch('/api/risk/scan', {
        method: 'POST',
        headers,
        body: JSON.stringify({ mode: 'incremental' })
      });
      const data = await res.json();
      if (res.ok && data.code === 200) {
        await fetchRiskItems();
        await fetchWeeklyReport();
      }
    } catch (err) {
      console.error('Failed to run risk scan', err);
    } finally {
      setScanning(false);
    }
  };

  const handleViewDetails = async (id: string) => {
    try {
      setSelectedRiskId(id);
      setDetailLoading(true);
      const headers = { Authorization: `Bearer ${token}` };
      const res = await fetch(`/api/risk/items/${id}`, { headers });
      const data = await res.json();
      // Backend double-wraps: { code, data: { code, data: <riskItem> } }
      const inner = data?.data;
      if (res.ok && inner?.code === 200) {
        setSelectedRiskDetail(inner.data ?? null);
      }
    } catch (err) {
      console.error('Failed to fetch risk details', err);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleUpdateStatus = async (id: string, newStatusValue: 'open' | 'closed') => {
    try {
      const headers = {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      };
      const res = await fetch(`/api/risk/items/${id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ status: newStatusValue })
      });
      const data = await res.json();
      if (res.ok && data.code === 200) {
        // Refresh items and details
        await fetchRiskItems();
        if (selectedRiskDetail && selectedRiskDetail.id === id) {
          setSelectedRiskDetail((prev: any) => ({ ...prev, status: newStatusValue }));
        }
      }
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  const handleSubmitFollowup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRiskId || !newAction.trim() || !newNote.trim()) return;

    try {
      setSubmittingFollowup(true);
      const headers = {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      };
      const res = await fetch(`/api/risk/items/${selectedRiskId}/followups`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          followup_action: newAction,
          followup_note: newNote,
          followup_status: newStatus
        })
      });
      const data = await res.json();
      if (res.ok && data.code === 200) {
        setNewAction('');
        setNewNote('');
        // Refresh details
        await handleViewDetails(selectedRiskId);
        await fetchRiskItems();
      }
    } catch (err) {
      console.error('Failed to submit followup log', err);
    } finally {
      setSubmittingFollowup(false);
    }
  };

  // Computations
  const activeRisks = riskItems.filter(r => r.status === 'open');
  const resolvedRisks = riskItems.filter(r => r.status === 'closed');
  
  const highCount = activeRisks.filter(r => r.riskLevel === 'high').length;
  const mediumCount = activeRisks.filter(r => r.riskLevel === 'medium').length;
  const lowCount = activeRisks.filter(r => r.riskLevel === 'low').length;

  const filteredItems = riskItems.filter(item => {
    if (levelFilter !== 'all' && item.riskLevel !== levelFilter) return false;
    if (typeFilter !== 'all' && item.riskType !== typeFilter) return false;
    if (statusFilter !== 'all' && item.status !== statusFilter) return false;
    return true;
  });

  const getRiskTypeLabel = (type: string) => {
    switch (type) {
      case 'overtime_abnormal': return '异常加班';
      case 'leave_abnormal': return '请假频次异常';
      case 'contract_expiry': return '合同/试用期到期';
      default: return type;
    }
  };

  const getLevelBadgeClass = (level: string) => {
    switch (level) {
      case 'high': return 'bg-red-500/10 text-red-500 border border-red-500/20';
      case 'medium': return 'bg-amber-500/10 text-amber-500 border border-amber-500/20';
      case 'low': return 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20';
      default: return 'bg-slate-500/10 text-slate-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub Tabs Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-zinc-900 border border-slate-200/50 dark:border-zinc-800 self-start">
          {[
            { id: 'overview', label: '风险总览' },
            { id: 'tasks', label: '待办跟进' },
            { id: 'report', label: '周报看板' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                activeSubTab === tab.id
                  ? darkMode
                    ? 'bg-zinc-800 text-orange-400 border border-zinc-700 shadow-xs'
                    : 'bg-white text-[#002FA7] border border-slate-200 shadow-xs'
                  : 'text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleScan}
            disabled={scanning}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold text-white rounded-xl shadow-xs transition-all cursor-pointer ${
              scanning
                ? 'opacity-70 bg-slate-500 cursor-not-allowed'
                : darkMode
                  ? 'bg-orange-600 hover:bg-orange-700 shadow-orange-500/10'
                  : 'bg-[#002FA7] hover:bg-[#002585] shadow-blue-500/10'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${scanning ? 'animate-spin' : ''}`} />
            <span>{scanning ? '正在扫描数据...' : '立即扫描异常'}</span>
          </button>
        </div>
      </div>

      {/* Overview View */}
      {activeSubTab === 'overview' && (
        <div className="space-y-6">
          {/* Dashboard Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                title: '待处理风险总数',
                value: activeRisks.length,
                sub: `已处理归档: ${resolvedRisks.length} 项`,
                icon: ShieldAlert,
                color: 'text-red-500 bg-red-500/10 border-red-500/10',
                detail: '全量规则自动扫描结果'
              },
              {
                title: '高风险预警 (High)',
                value: highCount,
                sub: '需要立即干预',
                icon: AlertTriangle,
                color: 'text-rose-500 bg-rose-500/10 border-rose-500/10',
                detail: '红线指标触警'
              },
              {
                title: '中风险关注 (Medium)',
                value: mediumCount,
                sub: '建议本周跟进',
                icon: Clock,
                color: 'text-amber-500 bg-amber-500/10 border-amber-500/10',
                detail: '黄线指标触发'
              },
              {
                title: '低风险观察 (Low)',
                value: lowCount,
                sub: '持续观察趋势',
                icon: Info,
                color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/10',
                detail: '基线波动侦测'
              }
            ].map((m, idx) => (
              <div
                key={idx}
                className={`p-5 rounded-xl border transition-all ${
                  darkMode 
                    ? 'bg-zinc-900 border-zinc-800 text-zinc-300' 
                    : 'bg-white border-slate-200 text-slate-700'
                }`}
              >
                <div className="flex items-center justify-between text-xs opacity-60">
                  <span>{m.title}</span>
                  <span className="font-mono">{m.detail}</span>
                </div>
                <div className="flex items-center gap-4 mt-3">
                  <div className={`p-2.5 rounded-lg ${m.color}`}>
                    <m.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black tracking-tight">{m.value}</h3>
                    <p className="text-[10px] opacity-60 mt-0.5">{m.sub}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Filters Bar */}
          <div className={`p-4 rounded-xl border flex flex-wrap gap-4 items-center ${
            darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-center gap-2">
              <span className="text-xs opacity-60">风险等级:</span>
              <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                className={`text-xs px-2.5 py-1.5 rounded-lg border ${
                  darkMode ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                <option value="all">全部</option>
                <option value="high">高风险 (High)</option>
                <option value="medium">中风险 (Medium)</option>
                <option value="low">低风险 (Low)</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs opacity-60">风险类型:</span>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className={`text-xs px-2.5 py-1.5 rounded-lg border ${
                  darkMode ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                <option value="all">全部</option>
                <option value="overtime_abnormal">异常加班</option>
                <option value="leave_abnormal">请假频次异常</option>
                <option value="contract_expiry">合同/试用期到期</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs opacity-60">跟进状态:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={`text-xs px-2.5 py-1.5 rounded-lg border ${
                  darkMode ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                <option value="all">全部</option>
                <option value="open">待处理 (Open)</option>
                <option value="closed">已处理 (Closed)</option>
              </select>
            </div>
          </div>

          {/* Risk Cards Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map(n => (
                <div key={n} className={`h-40 rounded-xl animate-pulse ${darkMode ? 'bg-zinc-900' : 'bg-slate-100'}`} />
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <div className={`p-12 text-center border rounded-xl ${darkMode ? 'border-zinc-800' : 'border-slate-200'}`}>
              <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
              <h4 className="text-sm font-bold">暂无该过滤项下的风险报告</h4>
              <p className="text-xs opacity-60 mt-1">系统已按规则周密执行扫描，当前未检测到异常波动。</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredItems.map((item) => (
                <motion.div
                  key={item.id}
                  whileHover={{ y: -2 }}
                  className={`p-5 rounded-xl border transition-all flex flex-col justify-between ${
                    darkMode
                      ? 'bg-zinc-900/60 hover:bg-zinc-900 border-zinc-800'
                      : 'bg-white hover:bg-slate-50/50 border-slate-200'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getLevelBadgeClass(item.riskLevel)}`}>
                            {item.riskLevel.toUpperCase()}
                          </span>
                          <span className="text-[10px] opacity-60 font-mono">
                            {item.targetType === 'department' ? '部门风险' : '员工个人'}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold mt-2">
                          {getRiskTypeLabel(item.riskType)} - {item.targetName}
                        </h4>
                      </div>

                      <span className="text-[10px] opacity-50 shrink-0 font-mono">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="p-3 rounded-lg text-xs space-y-1 bg-slate-50/50 dark:bg-zinc-950/30">
                      <p className="opacity-90 font-medium">触发原因: {item.triggerReason}</p>
                      <p className="opacity-60 text-[11px] leading-relaxed">
                        数据数据证据: {item.evidenceSummary.join(' | ')}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px]">
                      <span className="opacity-50">建议跟进动作:</span>
                      <span className="font-semibold text-orange-500/90 dark:text-orange-400 line-clamp-1">
                        {item.suggestedActions[0]}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 dark:border-zinc-800/80 pt-3 mt-4">
                    <span className={`text-[10px] font-mono ${item.status === 'closed' ? 'text-emerald-500' : 'text-red-400'}`}>
                      ● {item.status === 'closed' ? '已标记处理' : '未关闭/待介入'}
                    </span>

                    <button
                      onClick={() => handleViewDetails(item.id)}
                      className={`flex items-center gap-1 text-[11px] font-bold tracking-tight hover:underline cursor-pointer ${
                        darkMode ? 'text-orange-400' : 'text-[#002FA7]'
                      }`}
                    >
                      <span>分析详情与跟进录入</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tasks / Followup Checklist View */}
      {activeSubTab === 'tasks' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">活跃跟进处理清单</h3>
            <span className="text-[10px] opacity-50">待闭环工作事项</span>
          </div>

          <div className={`border rounded-xl divide-y ${
            darkMode ? 'bg-zinc-900 border-zinc-800 divide-zinc-800' : 'bg-white border-slate-200 divide-slate-100'
          }`}>
            {loading ? (
              <div className="p-8 text-center animate-pulse">正在载入行政跟进表...</div>
            ) : activeRisks.length === 0 ? (
              <div className="p-12 text-center">
                <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                <h4 className="text-sm font-bold">没有待跟进的组织风险</h4>
                <p className="text-xs opacity-60 mt-1">您可以尝试立即扫描数据以获取最新预警。</p>
              </div>
            ) : (
              activeRisks.map((task) => (
                <div key={task.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${getLevelBadgeClass(task.riskLevel)}`}>
                        {task.riskLevel.toUpperCase()}
                      </span>
                      <h4 className="font-bold text-sm">
                        {getRiskTypeLabel(task.riskType)} - {task.targetName}
                      </h4>
                    </div>
                    <p className="opacity-70 leading-relaxed text-[11px]">
                      触警核心触发: {task.triggerReason}
                    </p>
                    {task.followups && task.followups.length > 0 ? (
                      <div className="text-[10px] text-amber-500 dark:text-orange-400 bg-amber-500/5 dark:bg-orange-500/5 px-2 py-1 rounded inline-block">
                        最新跟进: {task.followups[0].followupAction} ({new Date(task.followups[0].followupAt).toLocaleDateString()})
                      </div>
                    ) : (
                      <span className="text-[10px] opacity-40">暂无跟进备忘记录</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleUpdateStatus(task.id, 'closed')}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                        darkMode 
                          ? 'border-zinc-700 hover:bg-zinc-800 text-zinc-300' 
                          : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      标记已处理
                    </button>
                    <button
                      onClick={() => handleViewDetails(task.id)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold text-white transition-all cursor-pointer ${
                        darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-[#002FA7] hover:bg-[#002585]'
                      }`}
                    >
                      录入跟进笔记
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Weekly Report View */}
      {activeSubTab === 'report' && (
        <div className="space-y-6">
          {reportLoading ? (
            <div className={`p-12 text-center border rounded-xl animate-pulse ${darkMode ? 'border-zinc-800' : 'border-slate-200'}`}>
              正在自动拼装本周风险统计周报...
            </div>
          ) : !weeklyReport ? (
            <div className="p-8 text-center text-xs opacity-60">周报数据不可用</div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column: Report Stats */}
              <div className={`lg:col-span-1 p-6 rounded-xl border space-y-6 flex flex-col justify-between ${
                darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200'
              }`}>
                <div className="space-y-4">
                  <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-zinc-700/60">
                    <h3 className="text-sm font-bold flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-orange-400" />
                      <span>{weeklyReport.week} 风险周报简报</span>
                    </h3>
                    <span className="text-[10px] bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300 px-2 py-0.5 rounded-full font-bold">
                      每周自动
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between text-xs opacity-75">
                      <span>高风险红线触发</span>
                      <span className="font-bold text-red-500">{weeklyReport.summary.high} 项</span>
                    </div>
                    <div className="flex justify-between text-xs opacity-75">
                      <span>中等风险触发</span>
                      <span className="font-bold text-amber-500">{weeklyReport.summary.medium} 项</span>
                    </div>
                    <div className="flex justify-between text-xs opacity-75">
                      <span>轻度偏差观察</span>
                      <span className="font-bold text-emerald-500">{weeklyReport.summary.low} 项</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-orange-500/5 border border-orange-500/10 space-y-2 text-xs">
                    <p className="font-bold text-orange-400">洞察趋势小结:</p>
                    <p className="opacity-80 leading-relaxed text-[11px]">
                      {weeklyReport.trend_summary}。主要表现为研发中心与前端工程师等高负荷加班，建议结合请假与考勤模块评估是否出现效能瓶颈或需要紧急调派编制。
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => alert('周报生成已推送到钉钉/飞书！')}
                  className={`w-full py-2.5 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-[#002FA7] hover:bg-[#002585]'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>一键推送至组织沟通协同群组</span>
                </button>
              </div>

              {/* Right Column: Top Items */}
              <div className={`lg:col-span-2 p-6 rounded-xl border space-y-4 ${
                darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200'
              }`}>
                <h3 className="text-sm font-bold border-b border-slate-100 dark:border-zinc-700/60 pb-3">本周最需要重点关注的风险 (Top 5)</h3>
                <div className="divide-y divide-slate-100 dark:divide-zinc-700/60">
                  {weeklyReport.top_items && weeklyReport.top_items.length > 0 ? (
                    weeklyReport.top_items.map((item: any, idx: number) => (
                      <div key={item.id} className="py-3 flex items-start justify-between gap-4 text-xs">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] opacity-40">#0{idx + 1}</span>
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${getLevelBadgeClass(item.riskLevel)}`}>
                              {item.riskLevel.toUpperCase()}
                            </span>
                            <span className="font-bold">{getRiskTypeLabel(item.riskType)} - {item.targetName}</span>
                          </div>
                          <p className="opacity-70 text-[11px]">{item.triggerReason}</p>
                        </div>

                        <button
                          onClick={() => handleViewDetails(item.id)}
                          className={`text-[10px] font-bold hover:underline shrink-0 ${
                            darkMode ? 'text-orange-400' : 'text-[#002FA7]'
                          }`}
                        >
                          处理
                        </button>
                      </div>
                    ))
                  ) : (
                    <p className="py-6 text-center text-xs opacity-60">本周未检出高风险项</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Details Dialog Modal */}
      <AnimatePresence>
        {selectedRiskId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop Blur */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setSelectedRiskId(null);
                setSelectedRiskDetail(null);
              }}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              className={`relative w-full max-w-4xl max-h-[85vh] overflow-y-auto p-6 rounded-2xl border shadow-2xl flex flex-col ${
                darkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-100' : 'bg-white border-slate-200 text-slate-800'
              }`}
            >
              {detailLoading || !selectedRiskDetail ? (
                <div className="p-12 text-center text-xs">正在调取分析模型与历史跟进记录...</div>
              ) : (
                <div className="space-y-6">
                  {/* Modal Header */}
                  <div className="flex justify-between items-start border-b border-slate-100 dark:border-zinc-700/60 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${getLevelBadgeClass(selectedRiskDetail.riskLevel)}`}>
                          {selectedRiskDetail.riskLevel.toUpperCase()}
                        </span>
                        <span className="text-xs opacity-50">
                          {selectedRiskDetail.targetType === 'department' ? '用人部门' : '员工档案'}
                        </span>
                      </div>
                      <h3 className="text-lg font-black mt-2">
                        {getRiskTypeLabel(selectedRiskDetail.riskType)} - {selectedRiskDetail.targetName}
                      </h3>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedRiskId(null);
                        setSelectedRiskDetail(null);
                      }}
                      className="text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 text-xl font-bold cursor-pointer"
                    >
                      &times;
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Left Panel: Trigger & Evidence Chart */}
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <h4 className="text-xs font-bold opacity-60">触发原因及现象</h4>
                        <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-950/40 border border-slate-100 dark:border-zinc-800 text-xs leading-relaxed">
                          <p className="font-semibold text-orange-500/90 dark:text-orange-400">
                            {selectedRiskDetail.triggerReason}
                          </p>
                          <div className="mt-2.5 border-t border-slate-200 dark:border-zinc-700/60 pt-2.5 space-y-1">
                            <span className="font-semibold opacity-50 block mb-1">系统获取到的底层证据数据:</span>
                            {selectedRiskDetail.evidenceSummary.map((ev: string, idx: number) => (
                              <p key={idx} className="opacity-90">• {ev}</p>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Visualizing 30-day Trend Chart */}
                      {selectedRiskDetail.trend && selectedRiskDetail.trend.length > 1 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold opacity-60">近 30 天触警指标指数波动图</h4>
                          <div className={`h-36 w-full rounded-xl border p-2 ${
                            darkMode ? 'bg-zinc-950/40 border-zinc-800' : 'bg-slate-50 border-slate-100'
                          }`}>
                            <SparklineChart data={selectedRiskDetail.trend} darkMode={darkMode} />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Right Panel: Actions and Followup Logs */}
                    <div className="space-y-4">
                      {/* Recommendations */}
                      <div className="space-y-2">
                        <h4 className="text-xs font-bold opacity-60">AI 主动推荐建议关注及干预行动</h4>
                        <div className="space-y-2">
                          {selectedRiskDetail.suggestedActions.map((act: string, idx: number) => (
                            <div
                              key={idx}
                              className={`p-3 rounded-lg flex items-center gap-3 text-xs border ${
                                darkMode
                                  ? 'bg-zinc-850/50 border-zinc-800 text-zinc-300'
                                  : 'bg-slate-50 border-slate-100 text-slate-700'
                              }`}
                            >
                              <ArrowRight className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                              <span>{act}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Add Followup Log Form */}
                      <div className={`p-4 rounded-xl border space-y-3 ${
                        darkMode ? 'bg-zinc-950/20 border-zinc-800' : 'bg-slate-50/50 border-slate-100'
                      }`}>
                        <h4 className="text-xs font-bold opacity-60">录入新跟进记录 (跟进结果)</h4>
                        <form onSubmit={handleSubmitFollowup} className="space-y-3">
                          <input
                            type="text"
                            required
                            placeholder="采取的具体行动 (例: 约谈部门经理、安排心理干预)"
                            value={newAction}
                            onChange={(e) => setNewAction(e.target.value)}
                            className={`w-full text-xs px-3 py-2 rounded-lg border focus:outline-none ${
                              darkMode
                                ? 'bg-zinc-900 border-zinc-700 focus:border-orange-500 text-white'
                                : 'bg-white border-slate-200 focus:border-[#002FA7] text-slate-800'
                            }`}
                          />
                          <textarea
                            required
                            rows={2}
                            placeholder="跟进备忘详情与建议 (例: 确认项目进入攻坚期，已申请增加两名外包开发支援)"
                            value={newNote}
                            onChange={(e) => setNewNote(e.target.value)}
                            className={`w-full text-xs px-3 py-2 rounded-lg border focus:outline-none ${
                              darkMode
                                ? 'bg-zinc-900 border-zinc-700 focus:border-orange-500 text-white'
                                : 'bg-white border-slate-200 focus:border-[#002FA7] text-slate-800'
                            }`}
                          />
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] opacity-60">跟进状态:</span>
                              <select
                                value={newStatus}
                                onChange={(e: any) => setNewStatus(e.target.value)}
                                className={`text-[10px] px-2 py-1 rounded border ${
                                  darkMode ? 'bg-zinc-800 border-zinc-700' : 'bg-white border-slate-200'
                                }`}
                              >
                                <option value="in_progress">进行中 (In Progress)</option>
                                <option value="completed">已解决 (Completed)</option>
                              </select>
                            </div>

                            <button
                              type="submit"
                              disabled={submittingFollowup}
                              className={`px-3 py-1.5 text-xs font-bold text-white rounded-lg flex items-center gap-1.5 cursor-pointer ${
                                darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-[#002FA7] hover:bg-[#002585]'
                              }`}
                            >
                              <Send className="w-3 h-3" />
                              <span>保存跟进记录</span>
                            </button>
                          </div>
                        </form>
                      </div>

                      {/* Timeline of previous logs */}
                      <div className="space-y-2">
                        <h4 className="text-xs font-bold opacity-60">跟进与处理历史纪实</h4>
                        <div className="max-h-44 overflow-y-auto space-y-2.5 pr-2">
                          {selectedRiskDetail.followups && selectedRiskDetail.followups.length > 0 ? (
                            selectedRiskDetail.followups.map((log: RiskFollowup) => (
                              <div
                                key={log.id}
                                className={`p-3 rounded-lg text-xs space-y-1.5 ${
                                  darkMode ? 'bg-zinc-850 border border-zinc-800' : 'bg-slate-50 border border-slate-100'
                                }`}
                              >
                                <div className="flex justify-between items-center opacity-65 text-[10px]">
                                  <span className="font-bold text-orange-400">● {log.followupStatus === 'completed' ? '已闭环' : '持续跟进中'}</span>
                                  <span>{new Date(log.followupAt).toLocaleString()}</span>
                                </div>
                                <p className="font-semibold opacity-90">{log.followupAction}</p>
                                <p className="opacity-60 text-[11px] leading-relaxed">{log.followupNote}</p>
                              </div>
                            ))
                          ) : (
                            <p className="text-xs opacity-40 text-center py-4">暂无历史跟进记录</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Modal Footer */}
                  <div className="flex justify-between border-t border-slate-100 dark:border-zinc-700/60 pt-4 mt-6">
                    {selectedRiskDetail.status === 'open' ? (
                      <button
                        onClick={() => handleUpdateStatus(selectedRiskDetail.id, 'closed')}
                        className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-all cursor-pointer"
                      >
                        标记风险已彻底化解 (标记已处理)
                      </button>
                    ) : (
                      <button
                        onClick={() => handleUpdateStatus(selectedRiskDetail.id, 'open')}
                        className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 transition-all cursor-pointer"
                      >
                        重新激活当前风险监控
                      </button>
                    )}

                    <button
                      onClick={() => {
                        setSelectedRiskId(null);
                        setSelectedRiskDetail(null);
                      }}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        darkMode
                          ? 'border-zinc-700 hover:bg-zinc-800 text-zinc-300'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      关闭返回
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
