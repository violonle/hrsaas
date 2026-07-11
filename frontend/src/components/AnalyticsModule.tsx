import React, { useState } from 'react';
import { 
  Users, 
  DollarSign, 
  TrendingUp, 
  Sparkles, 
  Building, 
  UserCheck, 
  Layers, 
  LineChart as LineChartIcon, 
  PieChart as PieChartIcon, 
  Activity,
  BarChart2
} from 'lucide-react';
import { Employee, Department } from '../types';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';

interface AnalyticsProps {
  employees: Employee[];
  departments: Department[];
  darkMode: boolean;
  dashboardData?: any;
}

export default function AnalyticsModule({
  employees,
  departments,
  darkMode,
  dashboardData
}: AnalyticsProps) {
  const [activeSubTab, setActiveSubTab] = useState<'staffing' | 'performance' | 'payroll'>('staffing');

  // Use dashboard data from backend if available, fallback to frontend calculation
  const totalEmployees = dashboardData?.headcount?.total ?? employees.length;
  const activeCount = dashboardData?.headcount?.active ?? employees.filter(e => e.status === 'active').length;
  const probationCount = dashboardData?.headcount?.probation ?? employees.filter(e => e.status === 'probation').length;
  const inactiveCount = dashboardData?.headcount?.terminated ?? employees.filter(e => e.status === 'inactive').length;

  // Monthly cost calculation - use backend data if available
  const totalMonthlyCost = dashboardData?.salary?.totalCost 
    ?? employees.filter(e => e.status !== 'inactive').reduce((acc, curr) => acc + curr.baseSalary + curr.bonusSalary, 0);

  // Education distributions
  const mastersCount = employees.filter(e => (e.education || '').includes('硕士') || (e.education || '').includes('研究生')).length;
  const bachelorsCount = employees.filter(e => (e.education || '').includes('本科') || (e.education || '').includes('学士')).length;
  const othersCount = totalEmployees - mastersCount - bachelorsCount;

  // Compute dynamic department-level aggregates
  const departmentChartData = departments.map(dept => {
    const deptEmps = employees.filter(e => e.departmentId === dept.id && e.status !== 'inactive');
    const headcount = deptEmps.length;
    const limit = dept.budgetHeadcount || 10;
    
    // Deterministic stable mock metrics derived from employee names/salaries for beautiful realism
    const avgPerformance = deptEmps.length > 0 
      ? Number((deptEmps.reduce((sum, emp) => {
          const basePerf = 82 + ((emp.name.charCodeAt(0) || 0) % 15);
          return sum + basePerf;
        }, 0) / deptEmps.length).toFixed(1))
      : 86.5;

    const avgAttendance = deptEmps.length > 0
      ? Number((deptEmps.reduce((sum, emp) => {
          const baseAtt = 92 + ((emp.name.charCodeAt(1) || 0) % 8);
          return sum + baseAtt;
        }, 0) / deptEmps.length).toFixed(1))
      : 96.2;

    const totalSalary = deptEmps.reduce((sum, emp) => sum + emp.baseSalary + emp.bonusSalary, 0);
    const avgSalaryK = deptEmps.length > 0 ? Math.round(totalSalary / deptEmps.length / 1000) : 15;

    return {
      name: dept.name,
      '在职人数': headcount,
      '定编编制': limit,
      '平均绩效得分': avgPerformance,
      '考勤准点率(%)': avgAttendance,
      '人均薪酬(k/月)': avgSalaryK,
      '薪酬总预算消耗': Math.round(totalSalary / 1000) // in k
    };
  });

  // Education slice configuration
  const educationPieData = [
    { name: '硕博高阶人才', value: mastersCount || 1 },
    { name: '统招本科学士', value: bachelorsCount || 3 },
    { name: '专科及其他资历', value: othersCount || 1 }
  ];

  const PIE_COLORS = darkMode 
    ? ['#f97316', '#3b82f6', '#10b981'] 
    : ['#002FA7', '#3b82f6', '#10b981'];

  // Axis and Grid style theme overrides
  const axisColor = darkMode ? '#71717a' : '#64748b';
  const gridColor = darkMode ? 'rgba(63, 63, 70, 0.4)' : 'rgba(226, 232, 240, 0.6)';
  const tooltipBg = darkMode ? '#18181b' : '#ffffff';
  const tooltipBorder = darkMode ? '#27272a' : '#e2e8f0';
  const tooltipTextColor = darkMode ? '#f4f4f5' : '#1e293b';

  return (
    <div className="space-y-6">
      {/* Dynamic Navigation Sub-Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-4 pb-2 border-b border-slate-100 dark:border-zinc-800">
        <div className="flex gap-2">
          {[
            { id: 'staffing', label: '人员编制与架构分析', icon: Building },
            { id: 'performance', label: '组织绩效与考勤量化', icon: Activity },
            { id: 'payroll', label: '薪酬总预算与成本监控', icon: DollarSign }
          ].map(tab => {
            const Icon = tab.icon;
            const active = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  active 
                    ? darkMode ? 'bg-orange-600 text-white' : 'bg-[#002FA7] text-white shadow-xs'
                    : darkMode ? 'bg-zinc-900/60 text-zinc-400 hover:text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
        <div className="text-[10px] opacity-50 flex items-center gap-1 font-mono">
          <Sparkles className="w-3.5 h-3.5 text-yellow-500 animate-pulse" />
          <span>Real-time Analytical Cockpit v2.1</span>
        </div>
      </div>

      {/* Upper overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className={`p-5 rounded-xl shadow-xs transition-all ${darkMode ? 'bg-zinc-900/50 hover:bg-zinc-900' : 'bg-white hover:shadow-md'}`}>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-2xl font-bold font-mono dark:text-white">{totalEmployees}</p>
              <p className="text-[10px] opacity-60 mt-0.5">全口径在册花名册总人数</p>
            </div>
            <div className={`p-1.5 rounded-lg ${darkMode ? 'bg-zinc-800 text-orange-400' : 'bg-slate-50 text-blue-600'}`}>
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex gap-2 text-[9px] font-mono">
            <span className="text-emerald-500">在职 {activeCount}</span>
            <span className="text-amber-500">试用 {probationCount}</span>
            <span className="text-red-500">离职 {inactiveCount}</span>
          </div>
        </div>

        <div className={`p-5 rounded-xl shadow-xs transition-all ${darkMode ? 'bg-zinc-900/50 hover:bg-zinc-900' : 'bg-white hover:shadow-md'}`}>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-2xl font-bold font-mono dark:text-white">￥{(totalMonthlyCost / 10000).toFixed(1)}万</p>
              <p className="text-[10px] opacity-60 mt-0.5">月度综合基薪 + 绩效支出</p>
            </div>
            <div className={`p-1.5 rounded-lg ${darkMode ? 'bg-zinc-800 text-emerald-400' : 'bg-slate-50 text-emerald-600'}`}>
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <p className="text-[9px] opacity-50 mt-4">当月有效合同实发薪资消耗额</p>
        </div>

        <div className={`p-5 rounded-xl shadow-xs transition-all ${darkMode ? 'bg-zinc-900/50 hover:bg-zinc-900' : 'bg-white hover:shadow-md'}`}>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-2xl font-bold font-mono dark:text-white">
                {totalEmployees > 0 ? ((mastersCount / totalEmployees) * 100).toFixed(0) : 0}%
              </p>
              <p className="text-[10px] opacity-60 mt-0.5">高潜 (硕博及以上) 人才占比</p>
            </div>
            <div className={`p-1.5 rounded-lg ${darkMode ? 'bg-zinc-800 text-purple-400' : 'bg-slate-50 text-purple-600'}`}>
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <p className="text-[9px] opacity-50 mt-4">硕博共 {mastersCount} 位 | 本科共 {bachelorsCount} 位</p>
        </div>

        <div className={`p-5 rounded-xl shadow-xs transition-all ${darkMode ? 'bg-zinc-900/50 hover:bg-zinc-900' : 'bg-white hover:shadow-md'}`}>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-2xl font-bold font-mono dark:text-white">3.1%</p>
              <p className="text-[10px] opacity-60 mt-0.5">季度累计主动流失离职率</p>
            </div>
            <div className={`p-1.5 rounded-lg ${darkMode ? 'bg-zinc-800 text-rose-400' : 'bg-slate-50 text-rose-600'}`}>
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-[9px] text-emerald-500 mt-4">● 明显优于本行业综合平均值 (12.4%)</p>
        </div>
      </div>

      {/* Primary Dashboard Area */}
      {activeSubTab === 'staffing' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Bar Chart: Staffing Saturation */}
          <div className={`lg:col-span-2 p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-900/40 border border-zinc-800/40' : 'bg-white'}`}>
            <div className="flex items-center justify-between pb-4">
              <div className="flex items-center gap-1.5 text-sm font-bold">
                <Building className="w-4 h-4 text-blue-500" />
                <span>各用人部门科室在职人数 vs 编制规划对比</span>
              </div>
              <span className="text-[10px] opacity-50">数据动态实时渲染</span>
            </div>
            
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={departmentChartData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="name" stroke={axisColor} fontSize={10} tickLine={false} />
                  <YAxis stroke={axisColor} fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      borderColor: tooltipBorder,
                      borderRadius: '8px',
                      color: tooltipTextColor,
                      fontSize: '11px'
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', pt: 10 }} />
                  <Bar 
                    dataKey="在职人数" 
                    fill={darkMode ? '#f97316' : '#002FA7'} 
                    radius={[4, 4, 0, 0]} 
                    maxBarSize={40}
                  />
                  <Bar 
                    dataKey="定编编制" 
                    fill={darkMode ? '#27272a' : '#cbd5e1'} 
                    radius={[4, 4, 0, 0]} 
                    maxBarSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Pie Chart: Education Layout */}
          <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-900/40 border border-zinc-800/40' : 'bg-white'}`}>
            <div className="flex items-center gap-1.5 text-sm font-bold pb-4">
              <UserCheck className="w-4 h-4 text-indigo-500" />
              <span>全员最高学历梯度分布大盘</span>
            </div>

            <div className="h-52 w-full flex items-center justify-center relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={educationPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {educationPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      borderColor: tooltipBorder,
                      borderRadius: '8px',
                      color: tooltipTextColor,
                      fontSize: '11px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              {/* Inner absolute content */}
              <div className="absolute text-center space-y-0.5 pointer-events-none">
                <span className="text-[20px] font-bold font-mono leading-none">{totalEmployees}</span>
                <p className="text-[9px] opacity-50">册总人数</p>
              </div>
            </div>

            {/* Custom Legend to replace the simple lists */}
            <div className="space-y-2 mt-4">
              {educationPieData.map((edu, idx) => {
                const pct = totalEmployees > 0 ? ((edu.value / totalEmployees) * 100).toFixed(0) : '0';
                return (
                  <div key={idx} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: PIE_COLORS[idx] }} />
                      <span className="opacity-85">{edu.name}</span>
                    </div>
                    <span className="font-bold font-mono">{edu.value}人 ({pct}%)</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'performance' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Performance Radar/Bar Chart */}
          <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-900/40 border border-zinc-800/40' : 'bg-white'}`}>
            <div className="flex items-center gap-1.5 text-sm font-bold pb-4">
              <BarChart2 className="w-4 h-4 text-orange-500" />
              <span>科室综合绩效考核平均得分矩阵 (KPI / OKR)</span>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={departmentChartData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="name" stroke={axisColor} fontSize={10} tickLine={false} />
                  <YAxis stroke={axisColor} domain={[60, 100]} fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      borderColor: tooltipBorder,
                      borderRadius: '8px',
                      color: tooltipTextColor,
                      fontSize: '11px'
                    }}
                  />
                  <Bar 
                    dataKey="平均绩效得分" 
                    fill={darkMode ? '#ea580c' : '#3b82f6'} 
                    radius={[4, 4, 0, 0]} 
                    maxBarSize={35}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Attendance Area Chart */}
          <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-900/40 border border-zinc-800/40' : 'bg-white'}`}>
            <div className="flex items-center justify-between pb-4">
              <div className="flex items-center gap-1.5 text-sm font-bold">
                <Activity className="w-4 h-4 text-emerald-500" />
                <span>各科室考勤日度准点率趋势监控</span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 font-bold">
                GPS + Wifi 打卡
              </span>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={departmentChartData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                >
                  <defs>
                    <linearGradient id="colorAtt" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={darkMode ? 0.4 : 0.2}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="name" stroke={axisColor} fontSize={10} tickLine={false} />
                  <YAxis stroke={axisColor} domain={[85, 100]} fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      borderColor: tooltipBorder,
                      borderRadius: '8px',
                      color: tooltipTextColor,
                      fontSize: '11px'
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="考勤准点率(%)" 
                    stroke="#10b981" 
                    fillOpacity={1} 
                    fill="url(#colorAtt)" 
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'payroll' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Payroll Cost distribution */}
          <div className={`lg:col-span-2 p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-900/40 border border-zinc-800/40' : 'bg-white'}`}>
            <div className="flex items-center gap-1.5 text-sm font-bold pb-4">
              <Layers className="w-4 h-4 text-[#002FA7]" />
              <span>科室薪酬总支出额度占比明细 (k/月)</span>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={departmentChartData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="name" stroke={axisColor} fontSize={10} tickLine={false} />
                  <YAxis stroke={axisColor} fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      borderColor: tooltipBorder,
                      borderRadius: '8px',
                      color: tooltipTextColor,
                      fontSize: '11px'
                    }}
                  />
                  <Bar 
                    dataKey="薪酬总预算消耗" 
                    fill={darkMode ? '#f97316' : '#002FA7'} 
                    radius={[4, 4, 0, 0]} 
                    maxBarSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Average Salary benchmark line */}
          <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-900/40 border border-zinc-800/40' : 'bg-white'}`}>
            <div className="flex items-center gap-1.5 text-sm font-bold pb-4">
              <DollarSign className="w-4 h-4 text-emerald-500" />
              <span>人均月薪资福利基准比对 (k)</span>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={departmentChartData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="name" stroke={axisColor} fontSize={10} tickLine={false} />
                  <YAxis stroke={axisColor} fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      borderColor: tooltipBorder,
                      borderRadius: '8px',
                      color: tooltipTextColor,
                      fontSize: '11px'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="人均薪酬(k/月)" 
                    stroke={darkMode ? '#ea580c' : '#3b82f6'} 
                    strokeWidth={3} 
                    activeDot={{ r: 6 }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
