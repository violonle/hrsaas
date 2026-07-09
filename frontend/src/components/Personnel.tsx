import React, { useState } from 'react';
import { motion } from 'motion/react';
import EmptyState from './EmptyState';
import {
  Users,
  Search,
  UserPlus,
  ArrowRightLeft,
  UserCheck,
  UserMinus,
  Briefcase,
  History,
  FileText,
  DollarSign,
  Fingerprint,
  Building,
  Upload,
  Calendar,
  CheckCircle,
  Clock,
  ExternalLink
} from 'lucide-react';
import {
  Employee,
  OnboardingTask,
  RegularizationRequest,
  PromotionRequest,
  ResignationRequest,
  Department,
  Position,
  Grade,
  PaySlipRecord,
  AttendanceRecord,
  ContractRecord
} from '../types';

interface PersonnelProps {
  employees: Employee[];
  departments: Department[];
  positions: Position[];
  grades: Grade[];
  onboarding: OnboardingTask[];
  regularization: RegularizationRequest[];
  promotion: PromotionRequest[];
  resignation: ResignationRequest[];
  onAddEmployee: (emp: Partial<Employee>) => void;
  onUpdateEmployee: (id: string, emp: Partial<Employee>) => void;
  onInitiatePromotion: (req: Partial<PromotionRequest>) => void;
  onInitiateResignation: (req: Partial<ResignationRequest>) => void;
  onAddOnboarding: (onb: Partial<OnboardingTask>) => void;
  onAddRegularization: (reg: Partial<RegularizationRequest>) => void;
  
  // Custom mock databases passed for self-service lookup
  payslips: PaySlipRecord[];
  attendance: AttendanceRecord[];
  contracts: ContractRecord[];
  
  darkMode: boolean;
}

export default function Personnel({
  employees,
  departments,
  positions,
  grades,
  onboarding,
  regularization,
  promotion,
  resignation,
  onAddEmployee,
  onUpdateEmployee,
  onInitiatePromotion,
  onInitiateResignation,
  onAddOnboarding,
  onAddRegularization,
  payslips,
  attendance,
  contracts,
  darkMode
}: PersonnelProps) {
  const [subTab, setSubTab] = useState<'files' | 'onboarding' | 'regular' | 'transfer' | 'resignation' | 'selfservice'>('files');

  // Search and filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  // Selected employee for detail view modal
  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null);

  // Form states for onboarding registration
  const [showAddEmployeeForm, setShowAddEmployeeForm] = useState(false);
  const [newEmpName, setNewEmpName] = useState('');
  const [newEmpEmail, setNewEmpEmail] = useState('');
  const [newEmpPhone, setNewEmpPhone] = useState('');
  const [newEmpDept, setNewEmpDept] = useState('');
  const [newEmpPos, setNewEmpPos] = useState('');
  const [newEmpGrade, setNewEmpGrade] = useState('');
  const [newEmpSalary, setNewEmpSalary] = useState(12000);

  // Form states for transfer and promotion
  const [transferEmpId, setTransferEmpId] = useState('');
  const [transferTargetDept, setTransferTargetDept] = useState('');
  const [transferTargetPos, setTransferTargetPos] = useState('');
  const [transferTargetGrade, setTransferTargetGrade] = useState('');
  const [transferTargetSalary, setTransferTargetSalary] = useState(0);
  const [transferReason, setTransferReason] = useState('');

  // Form states for resignation request
  const [resignEmpId, setResignEmpId] = useState('');
  const [resignReason, setResignReason] = useState('');
  const [resignLastDate, setResignLastDate] = useState('2026-08-01');

  // Employee Self Service States
  const [activeSelfEmpId, setActiveSelfEmpId] = useState('emp-2');
  const activeSelfEmp = employees.find(e => e.id === activeSelfEmpId) || employees[0];

  // Handler for hiring a new employee (putting them on onboarding task first)
  const handleRegisterOnboarding = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmpName.trim() || !newEmpDept || !newEmpPos) return;

    const dept = departments.find(d => d.id === newEmpDept);
    const pos = positions.find(p => p.id === newEmpPos);

    onAddOnboarding({
      employeeName: newEmpName,
      positionTitle: pos ? pos.title : '未知岗位',
      departmentName: dept ? dept.name : '未知部门',
      status: 'pending',
      collectedDocs: ['身价复印件'],
      tasks: [
        { title: '签署纸质劳动合同', assignedTo: '王舒雅', done: false },
        { title: '指派带教导师(Mentor)', assignedTo: dept?.managerName || '王舒雅', done: false },
        { title: '工号配置与企业微信激活', assignedTo: '系统管理员', done: false }
      ],
      date: new Date().toISOString().split('T')[0]
    });

    // Also trigger insertion into employee list with status "probation"
    onAddEmployee({
      name: newEmpName,
      email: newEmpEmail || `${newEmpName}@company.com`,
      phone: newEmpPhone || '13812345678',
      departmentId: newEmpDept,
      departmentName: dept ? dept.name : '',
      positionId: newEmpPos,
      positionTitle: pos ? pos.title : '',
      gradeId: newEmpGrade || 'g-1',
      gradeLevel: grades.find(g => g.id === newEmpGrade)?.level || 'P1',
      status: 'probation',
      onboardingDate: new Date().toISOString().split('T')[0],
      contractStartDate: new Date().toISOString().split('T')[0],
      contractEndDate: '2029-07-06',
      baseSalary: newEmpSalary,
      bonusSalary: Math.round(newEmpSalary * 0.2),
      history: [
        { date: new Date().toISOString().split('T')[0], type: 'onboarding', description: '登记入职并开始接受岗前技能及文化培训。' }
      ]
    });

    setNewEmpName('');
    setNewEmpEmail('');
    setNewEmpPhone('');
    setNewEmpDept('');
    setNewEmpPos('');
    setNewEmpGrade('');
    setShowAddEmployeeForm(false);
  };

  const handleExecuteTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferEmpId) return;

    const emp = employees.find(e => e.id === transferEmpId);
    if (!emp) return;

    const dept = departments.find(d => d.id === transferTargetDept) || { id: emp.departmentId, name: emp.departmentName };
    const pos = positions.find(p => p.id === transferTargetPos) || { id: emp.positionId, title: emp.positionTitle };
    const grade = grades.find(g => g.id === transferTargetGrade) || { id: emp.gradeId, level: emp.gradeLevel };

    // Update Employee details
    onUpdateEmployee(transferEmpId, {
      departmentId: dept.id,
      departmentName: dept.name,
      positionId: pos.id,
      positionTitle: pos.title,
      gradeId: grade.id,
      gradeLevel: grade.level,
      baseSalary: transferTargetSalary > 0 ? transferTargetSalary : emp.baseSalary,
      history: [
        ...emp.history,
        {
          date: new Date().toISOString().split('T')[0],
          type: 'transfer',
          description: `执行调岗调薪。部门由[${emp.departmentName}]调整为[${dept.name}]，职位由[${emp.positionTitle}]晋升/调转为[${pos.title}]。理由: ${transferReason || '正常组织盘点'}`
        }
      ]
    });

    // Save as promotion request history
    onInitiatePromotion({
      employeeId: emp.id,
      employeeName: emp.name,
      currentTitle: emp.positionTitle,
      targetTitle: pos.title,
      currentGrade: emp.gradeLevel,
      targetGrade: grade.level,
      status: 'approved',
      reason: transferReason || '组织结构优化与日常调动',
      date: new Date().toISOString().split('T')[0]
    });

    setTransferEmpId('');
    setTransferTargetDept('');
    setTransferTargetPos('');
    setTransferTargetGrade('');
    setTransferReason('');
    alert(`成功为 ${emp.name} 办理了岗位晋升调动，已更新其员工档案履历卡！`);
  };

  const handleInitiateResign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resignEmpId) return;

    const emp = employees.find(e => e.id === resignEmpId);
    if (!emp) return;

    onInitiateResignation({
      employeeId: emp.id,
      employeeName: emp.name,
      departmentName: emp.departmentName,
      positionTitle: emp.positionTitle,
      status: 'pending',
      reason: resignReason,
      handoverStatus: 'pending',
      lastDate: resignLastDate,
      date: new Date().toISOString().split('T')[0]
    });

    setResignEmpId('');
    setResignReason('');
    alert(`已录入 ${emp.name} 的离职意向申请，已流转进入部门经理与HR总监工作台进行多级签批。`);
  };

  // Filtered employees
  const filteredEmployees = employees.filter(emp => {
    const matchSearch = emp.name.toLowerCase().includes(searchQuery.toLowerCase()) || emp.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchDept = filterDept ? emp.departmentId === filterDept : true;
    const matchStatus = filterStatus ? emp.status === filterStatus : true;
    return matchSearch && matchDept && matchStatus;
  });

  return (
    <div className="space-y-6">
      {/* Tab Switcher */}
      <div className="flex flex-wrap gap-2 pb-2">
        {[
          { id: 'files', label: '在职员工档案', icon: Users },
          { id: 'onboarding', label: '新入职管理', icon: UserPlus },
          { id: 'regular', label: '转正评估', icon: UserCheck },
          { id: 'transfer', label: '调岗调薪晋升', icon: ArrowRightLeft },
          { id: 'resignation', label: '离职与交接', icon: UserMinus },
          { id: 'selfservice', label: '员工自助服务', icon: Fingerprint, isPortal: true }
        ].map(t => {
          const Icon = t.icon;
          const isActive = subTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id as any)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-semibold rounded-lg transition-all ${
                isActive
                  ? darkMode
                    ? 'bg-orange-600 text-white shadow shadow-orange-500/20'
                    : 'bg-[#002FA7] text-white shadow shadow-blue-500/20'
                  : darkMode
                    ? 'bg-zinc-850 hover:bg-zinc-800 text-zinc-300'
                    : 'bg-slate-100 hover:bg-slate-200/80 text-slate-700'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
              {t.isPortal && (
                <span className="text-[8px] tracking-widest uppercase bg-rose-500 text-white px-1 rounded animate-pulse">
                  Portal
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* RENDER SUB-TAB PANELS */}

      {/* 3.1 员工档案管理 */}
      {subTab === 'files' && (
        <div className="space-y-4">
          {/* Filters Row */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="flex flex-1 flex-col sm:flex-row gap-2 w-full">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="检索姓名、电话、邮箱、履历关键词..."
                  className={`w-full text-xs pl-8 pr-3 py-2 rounded-lg bg-slate-100/50 dark:bg-zinc-900 focus:outline-none transition-all ${
                    darkMode
                      ? 'text-white focus:ring-1 focus:ring-orange-500'
                      : 'text-slate-800 focus:ring-1 focus:ring-blue-600'
                  }`}
                />
              </div>

              {/* Dept filter */}
              <select
                value={filterDept}
                onChange={(e) => setFilterDept(e.target.value)}
                className={`text-xs px-3 py-2 rounded-lg bg-slate-100/50 dark:bg-zinc-900 focus:outline-none ${
                  darkMode ? 'text-white' : 'text-slate-800'
                }`}
              >
                <option value="">全部归属部门</option>
                {departments.map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>

              {/* Status filter */}
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className={`text-xs px-3 py-2 rounded-lg bg-slate-100/50 dark:bg-zinc-900 focus:outline-none ${
                  darkMode ? 'text-white' : 'text-slate-800'
                }`}
              >
                <option value="">全部任职状态</option>
                <option value="active">正式在职</option>
                <option value="probation">试用期员工</option>
                <option value="inactive">离职封存</option>
              </select>
            </div>

            <button
              onClick={() => {
                setSubTab('onboarding');
                setShowAddEmployeeForm(true);
              }}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg text-white shrink-0 ${
                darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-[#002FA7] hover:bg-[#002585]'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>新员工录入</span>
            </button>
          </div>

          {/* Employee Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredEmployees.map(emp => {
              const statusColors = {
                active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                probation: 'bg-amber-50 text-amber-700 border-amber-200',
                inactive: 'bg-red-50 text-red-700 border-red-200'
              };

              return (
                <div
                  key={emp.id}
                  onClick={() => setSelectedEmp(emp)}
                  className={`p-4 rounded-xl shadow-xs hover:shadow-md cursor-pointer transition-all flex flex-col justify-between ${
                    darkMode ? 'bg-zinc-800 hover:bg-zinc-850' : 'bg-white hover:bg-slate-50/50'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs uppercase ${
                          darkMode ? 'bg-zinc-700 text-orange-400' : 'bg-blue-50 text-blue-700'
                        }`}>
                          {emp.name.charAt(0)}
                        </div>
                        <div>
                          <h4 className={`text-xs font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>{emp.name}</h4>
                          <p className="text-[10px] opacity-60">{emp.positionTitle}</p>
                        </div>
                      </div>
                      <span className={`text-[9px] px-2 py-0.5 rounded-full border font-medium ${statusColors[emp.status]}`}>
                        {emp.status === 'active' ? '正式在职' : emp.status === 'probation' ? '试用中' : '已离职'}
                      </span>
                    </div>

                    <div className="text-[11px] space-y-1">
                      <div className="flex justify-between">
                        <span className="opacity-50">部门科室</span>
                        <span>{emp.departmentName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="opacity-50">推荐职级</span>
                        <span className="font-semibold text-blue-500 dark:text-orange-400 font-mono">{emp.gradeLevel}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="opacity-50">入职日期</span>
                        <span>{emp.onboardingDate}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 flex justify-between items-center text-[10px] opacity-50">
                    <span>基薪: ￥{(emp.baseSalary).toLocaleString()}</span>
                    <span className="text-blue-500 dark:text-orange-400 font-medium">点击审阅履历 ➔</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Detail modal for employee file */}
          {selectedEmp && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
              <div className={`w-full max-w-2xl rounded-2xl shadow-xl p-6 overflow-y-auto max-h-[90vh] space-y-6 ${
                darkMode ? 'bg-zinc-900 text-white' : 'bg-white text-slate-800'
              }`}>
                {/* Header */}
                <div className="flex justify-between items-start pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-zinc-800 flex items-center justify-center font-bold text-sm">
                      {selectedEmp.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold">{selectedEmp.name}</h3>
                      <p className="text-xs opacity-60">{selectedEmp.positionTitle} ({selectedEmp.gradeLevel})</p>
                    </div>
                  </div>
                  <button onClick={() => setSelectedEmp(null)} className="p-1 text-slate-400 hover:text-slate-600">✕</button>
                </div>

                {/* Body Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
                  {/* Basic */}
                  <div className="space-y-2.5">
                    <h5 className="font-bold border-l-2 border-blue-500 pl-2 pb-0.5 opacity-70">基本联络与归属</h5>
                    <p className="flex justify-between"><span className="opacity-50">电子邮件:</span> <span>{selectedEmp.email}</span></p>
                    <p className="flex justify-between"><span className="opacity-50">移动电话:</span> <span>{selectedEmp.phone}</span></p>
                    <p className="flex justify-between"><span className="opacity-50">归属部门:</span> <span>{selectedEmp.departmentName}</span></p>
                    <p className="flex justify-between"><span className="opacity-50">在职状态:</span> <span className="font-semibold text-emerald-500">{selectedEmp.status === 'active' ? '正式在职' : '试用考核中'}</span></p>
                  </div>

                  {/* Contract */}
                  <div className="space-y-2.5">
                    <h5 className="font-bold border-l-2 border-indigo-500 pl-2 pb-0.5 opacity-70">劳动合同与核薪</h5>
                    <p className="flex justify-between"><span className="opacity-50">入职时间:</span> <span>{selectedEmp.onboardingDate}</span></p>
                    <p className="flex justify-between"><span className="opacity-50">合同期限:</span> <span>{selectedEmp.contractStartDate} 至 {selectedEmp.contractEndDate}</span></p>
                    <p className="flex justify-between"><span className="opacity-50">基本月薪:</span> <span>￥{selectedEmp.baseSalary.toLocaleString()} 元</span></p>
                    <p className="flex justify-between"><span className="opacity-50">季度绩效:</span> <span>￥{selectedEmp.bonusSalary.toLocaleString()} 元</span></p>
                  </div>
                </div>

                {/* History list */}
                <div className="space-y-3">
                  <h5 className="text-xs font-bold border-l-2 border-purple-500 pl-2 pb-0.5 opacity-70 flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5" />
                    <span>员工生命周期历史履历日志</span>
                  </h5>
                  <div className="space-y-2 text-xs">
                    {selectedEmp.history.map((hist, i) => (
                      <div key={i} className="p-3 rounded-lg bg-slate-50 dark:bg-zinc-900/50 flex items-start gap-3">
                        <span className="font-mono text-[10px] opacity-50 shrink-0 mt-0.5">{hist.date}</span>
                        <div>
                          <span className={`px-1.5 py-0.2 rounded text-[8px] mr-2 font-bold ${
                            hist.type === 'onboarding' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'
                          }`}>
                            {hist.type.toUpperCase()}
                          </span>
                          <span className="opacity-85">{hist.description}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    onClick={() => setSelectedEmp(null)}
                    className={`px-4 py-1.5 text-xs font-semibold rounded text-white ${
                      darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-[#002FA7] hover:bg-[#002585]'
                    }`}
                  >
                    关闭档案
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3.2 入职管理 */}
      {subTab === 'onboarding' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center pb-2">
            <h3 className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>新员工预登记与行政部署进度</h3>
            <button
              onClick={() => setShowAddEmployeeForm(!showAddEmployeeForm)}
              className={`flex items-center gap-1 px-3 py-1 text-xs text-white rounded ${
                darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-[#002FA7] hover:bg-[#002585]'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>录入新候选人</span>
            </button>
          </div>

          {/* Add Employee Onboarding Form */}
          {showAddEmployeeForm && (
            <form onSubmit={handleRegisterOnboarding} className={`p-5 rounded-xl shadow-xs space-y-4 ${darkMode ? 'bg-zinc-800' : 'bg-slate-50'}`}>
              <h4 className="text-xs font-bold">新员工登记及背景材料核查</h4>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="block text-[10px] opacity-60 mb-1">真实姓名 *</label>
                  <input
                    type="text"
                    required
                    value={newEmpName}
                    onChange={(e) => setNewEmpName(e.target.value)}
                    placeholder="姓名"
                    className={`w-full p-2 rounded border ${darkMode ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-slate-200'}`}
                  />
                </div>
                <div>
                  <label className="block text-[10px] opacity-60 mb-1">手机号码</label>
                  <input
                    type="text"
                    value={newEmpPhone}
                    onChange={(e) => setNewEmpPhone(e.target.value)}
                    placeholder="例如: 13800001234"
                    className={`w-full p-2 rounded border ${darkMode ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-slate-200'}`}
                  />
                </div>
                <div>
                  <label className="block text-[10px] opacity-60 mb-1">公司邮箱</label>
                  <input
                    type="email"
                    value={newEmpEmail}
                    onChange={(e) => setNewEmpEmail(e.target.value)}
                    placeholder="邮箱"
                    className={`w-full p-2 rounded border ${darkMode ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-slate-200'}`}
                  />
                </div>
                <div>
                  <label className="block text-[10px] opacity-60 mb-1">核定薪酬(基薪) *</label>
                  <input
                    type="number"
                    required
                    value={newEmpSalary}
                    onChange={(e) => setNewEmpSalary(parseInt(e.target.value) || 0)}
                    className={`w-full p-2 rounded border ${darkMode ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-slate-200'}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-[10px] opacity-60 mb-1">指派所属部门 *</label>
                  <select
                    required
                    value={newEmpDept}
                    onChange={(e) => setNewEmpDept(e.target.value)}
                    className={`w-full p-2 rounded border ${darkMode ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-slate-200'}`}
                  >
                    <option value="">-- 请选择 --</option>
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] opacity-60 mb-1">入职目标岗位 *</label>
                  <select
                    required
                    value={newEmpPos}
                    onChange={(e) => setNewEmpPos(e.target.value)}
                    className={`w-full p-2 rounded border ${darkMode ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-slate-200'}`}
                  >
                    <option value="">-- 请选择 --</option>
                    {positions.map(p => (
                      <option key={p.id} value={p.id}>{p.title}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] opacity-60 mb-1">核定职级级别 *</label>
                  <select
                    required
                    value={newEmpGrade}
                    onChange={(e) => setNewEmpGrade(e.target.value)}
                    className={`w-full p-2 rounded border ${darkMode ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-slate-200'}`}
                  >
                    <option value="">-- 请选择 --</option>
                    {grades.map(g => (
                      <option key={g.id} value={g.id}>{g.level} - {g.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => setShowAddEmployeeForm(false)}
                  className="px-3 py-1.5 bg-slate-100 dark:bg-zinc-800 rounded dark:text-zinc-300 hover:bg-slate-200"
                >
                  取消
                </button>
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  className={`px-4 py-1.5 text-white rounded cursor-pointer ${
                    darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-[#002FA7] hover:bg-[#002585]'
                  }`}
                >
                  登记并生成行政待办
                </motion.button>
              </div>
            </form>
          )}

          {/* Onboarding List Cards */}
          <div className="space-y-3">
            {onboarding.map(onb => {
              const doneCount = onb.tasks.filter(t => t.done).length;
              const totalCount = onb.tasks.length;
              return (
                <div
                  key={onb.id}
                  className={`p-4 rounded-xl shadow-xs ${
                    darkMode ? 'bg-zinc-800' : 'bg-white'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 pb-2 text-xs">
                    <div>
                      <span className={`font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>{onb.employeeName}</span>
                      <span className="opacity-60 ml-2">({onb.departmentName} · {onb.positionTitle})</span>
                    </div>
                    <span className="opacity-50">登记时间: {onb.date}</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-3 text-xs">
                    <div>
                      <p className="font-bold opacity-50 mb-1.5">入职必需文件验证</p>
                      <div className="space-y-1">
                        {['身份证复印件', '本硕学历学位证书', '前公司正式离职证明', '合规健康体检报告'].map((doc, idx) => {
                          const has = onb.collectedDocs.includes(doc) || idx === 0; // Simulated
                          return (
                            <div key={idx} className="flex items-center gap-2">
                              <span className={`w-1.5 h-1.5 rounded-full ${has ? 'bg-emerald-500' : 'bg-amber-400'}`}></span>
                              <span className={has ? 'text-slate-800 dark:text-zinc-200' : 'text-slate-400 font-normal line-through'}>{doc}</span>
                              {has && <span className="text-[9px] text-emerald-500">已核对</span>}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <p className="font-bold opacity-50 mb-1.5">跨部门工单协作链 ({doneCount}/{totalCount})</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {onb.tasks.map((tsk, i) => (
                          <div key={i} className="p-2 rounded-lg bg-slate-50/80 dark:bg-zinc-900 flex items-center justify-between text-[11px]">
                            <div>
                              <p className="font-semibold">{tsk.title}</p>
                              <p className="text-[9px] opacity-50">办理负责人: {tsk.assignedTo}</p>
                            </div>
                            <span className={`px-1.5 py-0.5 rounded font-bold text-[8px] ${
                              tsk.done ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                            }`}>
                              {tsk.done ? '已完成' : '待办中'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3.3 转正评估 */}
      {subTab === 'regular' && (
        <div className="space-y-4">
          <div className="pb-2">
            <h3 className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>试用期转正自评与多维度核定</h3>
          </div>
          <div className="space-y-3">
            {regularization.map(reg => (
              <div
                key={reg.id}
                className={`p-5 rounded-xl shadow-xs space-y-4 ${
                  darkMode ? 'bg-zinc-800' : 'bg-white'
                }`}
              >
                <div className="flex justify-between items-center pb-2 text-xs">
                  <div>
                    <span className="font-bold text-slate-800 dark:text-white">{reg.employeeName}</span>
                    <span className="opacity-50 ml-2">{reg.departmentName} · {reg.positionTitle}</span>
                  </div>
                  <span className="opacity-50">入职时间: {reg.onboardingDate}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3 rounded-lg bg-blue-50/20 dark:bg-zinc-900/40">
                    <p className="font-bold opacity-60 mb-1">员工个人转正总结与陈述:</p>
                    <p className="italic leading-relaxed">{reg.selfEvaluation}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-amber-50/20 dark:bg-zinc-900/40">
                    <p className="font-bold opacity-60 mb-1">带教导师与经理评定意见:</p>
                    <p className="italic leading-relaxed">{reg.managerEvaluation || '等待主管录入意见。'}</p>
                  </div>
                </div>

                {reg.status === 'pending' && (
                  <div className="text-right text-xs opacity-60">
                    <span className="text-amber-500 font-bold">● 等待HR总监终审归档（可在工作台快速同意）</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3.4 调岗晋升管理 */}
      {subTab === 'transfer' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Executive Panel */}
          <div className="lg:col-span-2">
            <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
              <div className="pb-3 mb-4">
                <span className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>组织人事异动执行表单</span>
              </div>

              <form onSubmit={handleExecuteTransfer} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] opacity-60 mb-1">选择异动在职员工 *</label>
                    <select
                      required
                      value={transferEmpId}
                      onChange={(e) => {
                        const id = e.target.value;
                        setTransferEmpId(id);
                        const emp = employees.find(x => x.id === id);
                        if (emp) {
                          setTransferTargetSalary(emp.baseSalary);
                        }
                      }}
                      className={`w-full p-2.5 rounded border ${darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-800'}`}
                    >
                      <option value="">-- 请选择异动目标 --</option>
                      {employees.filter(e => e.status !== 'inactive').map(e => (
                        <option key={e.id} value={e.id}>{e.name} (当前: {e.departmentName} · {e.positionTitle})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] opacity-60 mb-1">调整后归属部门 *</label>
                    <select
                      required
                      value={transferTargetDept}
                      onChange={(e) => setTransferTargetDept(e.target.value)}
                      className={`w-full p-2.5 rounded border ${darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-800'}`}
                    >
                      <option value="">-- 保持原部门 --</option>
                      {departments.map(d => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] opacity-60 mb-1">新聘职位标题 *</label>
                    <select
                      required
                      value={transferTargetPos}
                      onChange={(e) => setTransferTargetPos(e.target.value)}
                      className={`w-full p-2.5 rounded border ${darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-800'}`}
                    >
                      <option value="">-- 保持原职位 --</option>
                      {positions.map(p => (
                        <option key={p.id} value={p.id}>{p.title}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] opacity-60 mb-1">新定薪资级别（职级）*</label>
                    <select
                      required
                      value={transferTargetGrade}
                      onChange={(e) => setTransferTargetGrade(e.target.value)}
                      className={`w-full p-2.5 rounded border ${darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-800'}`}
                    >
                      <option value="">-- 保持原职级 --</option>
                      {grades.map(g => (
                        <option key={g.id} value={g.id}>{g.level} - {g.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] opacity-60 mb-1">新定基本月基薪(元) *</label>
                    <input
                      type="number"
                      required
                      value={transferTargetSalary}
                      onChange={(e) => setTransferTargetSalary(parseInt(e.target.value) || 0)}
                      className={`w-full p-2.5 rounded border ${darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-800'}`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] opacity-60 mb-1">调动及晋升官方核准理由 *</label>
                  <textarea
                    rows={3}
                    required
                    value={transferReason}
                    onChange={(e) => setTransferReason(e.target.value)}
                    placeholder="请输入正式理由，该条目将写入员工生命周期履历大卡中，永久保留印记。"
                    className={`w-full p-2.5 rounded border ${darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-800'}`}
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                    className={`px-6 py-2 rounded text-xs font-bold text-white shadow-sm cursor-pointer transition-all ${
                      darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-[#002FA7] hover:bg-[#002585]'
                    }`}
                  >
                    立即执行档案重写及历史落库
                  </motion.button>
                </div>
              </form>
            </div>
          </div>

          {/* Prompt / Rules Explanation */}
          <div className="space-y-4">
            <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
              <div className="pb-2 flex items-center gap-1.5 text-xs font-bold">
                <History className="w-4 h-4 text-purple-500" />
                <span>异动流转机制</span>
              </div>
              <div className="my-3" />
              <div className="mt-3 text-xs opacity-80 leading-relaxed space-y-3">
                <p>1. <b>实时重写</b>: 提交调岗调薪异动后，系统将秒级重写《在职员工档案》中对应的基础属性字段。</p>
                <p>2. <b>自动计算</b>: 下一计薪周期计算工资表时，自动依据全新核定的月基本工资带宽进行计算，无需人工干预。</p>
                <p>3. <b>双安全验证</b>: 所有异动将在《系统薪酬日志》和《晋升与异动历史表》中双向落库并添加审计标识。</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3.5 离职管理 */}
      {subTab === 'resignation' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
              <span className={`text-sm font-bold block pb-2 ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                公司当前离职申请与工作交接追踪
              </span>
              <div className="my-3" />
              <div className="space-y-4 mt-2">
                {resignation.map(reg => (
                  <div key={reg.id} className="p-4 rounded-xl bg-slate-50/50 dark:bg-zinc-900/40 space-y-3 text-xs">
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="font-bold text-rose-500">【意向流失】</span>
                        <span className="font-bold dark:text-white">{reg.employeeName}</span>
                        <span className="opacity-60 ml-2">({reg.departmentName} · {reg.positionTitle})</span>
                      </div>
                      <span className="opacity-50">提交日期: {reg.date}</span>
                    </div>
                    <p className={`p-2.5 rounded-lg italic ${darkMode ? 'bg-zinc-900/60 text-zinc-300' : 'bg-slate-50 text-slate-600'}`}>
                      “{reg.reason}”
                    </p>
                    <div className="flex justify-between items-center text-[11px]">
                      <span>预定最后工作日期: <b className="text-rose-500">{reg.lastDate}</b></span>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded font-bold ${
                          reg.handoverStatus === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          交接状态: {reg.handoverStatus === 'completed' ? '已交接完备' : '交接手续流转中'}
                        </span>
                        {reg.status === 'pending' && (
                          <span className="text-amber-500 font-bold">审批待决</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Form */}
          <div>
            <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
              <div className="pb-2 mb-2">
                <span className={`text-xs font-semibold ${darkMode ? 'text-white' : 'text-slate-700'}`}>录入离职及辞职预申请</span>
              </div>
              <div className="my-3" />
              <form onSubmit={handleInitiateResign} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[10px] opacity-60 mb-1">辞职异动员工 *</label>
                  <select
                    required
                    value={resignEmpId}
                    onChange={(e) => setResignEmpId(e.target.value)}
                    className={`w-full p-2.5 rounded bg-slate-50 dark:bg-zinc-900 focus:outline-none ${darkMode ? 'text-white' : 'text-slate-800'}`}
                  >
                    <option value="">-- 选择员工 --</option>
                    {employees.filter(e => e.status !== 'inactive').map(e => (
                      <option key={e.id} value={e.id}>{e.name} ({e.departmentName})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] opacity-60 mb-1">离职真实原因说明 *</label>
                  <textarea
                    rows={3}
                    required
                    value={resignReason}
                    onChange={(e) => setResignReason(e.target.value)}
                    placeholder="简述员工离职沟通中获取到的核心痛点（如家庭异地、薪酬偏低等）"
                    className={`w-full p-2.5 rounded bg-slate-50 dark:bg-zinc-900 focus:outline-none ${darkMode ? 'text-white' : 'text-slate-800'}`}
                  />
                </div>
                <div>
                  <label className="block text-[10px] opacity-60 mb-1">最终工作日期 *</label>
                  <input
                    type="date"
                    required
                    value={resignLastDate}
                    onChange={(e) => setResignLastDate(e.target.value)}
                    className={`w-full p-2.5 rounded bg-slate-50 dark:bg-zinc-900 focus:outline-none ${darkMode ? 'text-white' : 'text-slate-800'}`}
                  />
                </div>
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  className="w-full py-2 rounded text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 transition-all shadow-xs cursor-pointer"
                >
                  提请离职程序与工作交接
                </motion.button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* 3.6 员工自助服务 */}
      {subTab === 'selfservice' && (
        <div className="space-y-6">
          {/* Actor Selector */}
          <div className={`p-4 rounded-xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            darkMode ? 'bg-zinc-800' : 'bg-white'
          }`}>
            <div>
              <span className="text-sm uppercase font-bold tracking-wider text-rose-500 animate-pulse block">
                [模拟自助沙箱] 模拟员工身份登录
              </span>
              <p className={`text-sm font-semibold mt-1.5 ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                切换以下员工视角，查看该员工的个人资料、工资条明细、合同库和考勤履历。
              </p>
            </div>
            <select
              value={activeSelfEmpId}
              onChange={(e) => setActiveSelfEmpId(e.target.value)}
              className={`text-xs px-3 py-2 rounded-lg bg-slate-50 dark:bg-zinc-900 focus:outline-none ${
                darkMode ? 'text-white' : 'text-slate-800'
              }`}
            >
              {employees.map(e => (
                <option key={e.id} value={e.id}>{e.name}视角 ({e.positionTitle})</option>
              ))}
            </select>
          </div>

          {/* Self service profile card */}
          {activeSelfEmp && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left Column: ID & Quick Attendance Punch */}
              <div className="space-y-6">
                <div className={`p-5 rounded-xl shadow-xs text-center ${
                  darkMode ? 'bg-zinc-800' : 'bg-white'
                }`}>
                  <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-zinc-900 flex items-center justify-center font-extrabold text-lg mx-auto mb-3">
                    {activeSelfEmp.name.charAt(0)}
                  </div>
                  <h4 className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>{activeSelfEmp.name}</h4>
                  <p className="text-[10px] opacity-60 mt-0.5">{activeSelfEmp.departmentName} · {activeSelfEmp.positionTitle}</p>
                  <p className="text-[10px] mt-2 font-mono opacity-80 text-blue-500 dark:text-orange-400">职级星级: {activeSelfEmp.gradeLevel}</p>
                  
                  <div className="mt-5 pt-4 text-xs space-y-2">
                    <p className="flex justify-between"><span className="opacity-50">邮箱地址:</span> <span>{activeSelfEmp.email}</span></p>
                    <p className="flex justify-between"><span className="opacity-50">联系电话:</span> <span>{activeSelfEmp.phone}</span></p>
                    <p className="flex justify-between"><span className="opacity-50">入职工龄:</span> <span>3个月 (试用)</span></p>
                  </div>
                </div>

                {/* Self Service Quick Punch Record list */}
                <div className={`p-5 rounded-xl shadow-xs ${
                  darkMode ? 'bg-zinc-800' : 'bg-white'
                }`}>
                   <div className="pb-2 mb-2 flex items-center gap-1.5 text-xs font-bold">
                    <Fingerprint className="w-4 h-4 text-blue-500 dark:text-orange-400" />
                    <span>本周考勤记录 (自助核对)</span>
                  </div>
                  <div className="my-3" />
                  <div className="space-y-2 text-xs">
                    {attendance.filter(a => a.employeeId === activeSelfEmp.id).map((att, i) => (
                      <div key={i} className="flex justify-between items-center p-2 rounded-lg dark:bg-zinc-900 bg-slate-50">
                        <span className="font-mono text-[10px]">{att.date}</span>
                        <div className="flex gap-2 text-[10px]">
                          <span>签到: <b className="font-mono">{att.clockInTime || '--:--'}</b></span>
                          <span>签退: <b className="font-mono">{att.clockOutTime || '--:--'}</b></span>
                        </div>
                        <span className={`text-[8px] px-1 rounded ${
                          att.status === 'normal' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>{att.status === 'normal' ? '正常' : '迟到/早退'}</span>
                      </div>
                    ))}
                    {attendance.filter(a => a.employeeId === activeSelfEmp.id).length === 0 && (
                      <EmptyState
                        title="无打卡记录"
                        description="当前所选择的查询视角下，近期未检索到相应的历史考勤签到签退数据。"
                        darkMode={darkMode}
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column (Payslip & Contract lookup) (Span 2) */}
              <div className="lg:col-span-2 space-y-6">
                {/* Payslips */}
                <div className={`p-5 rounded-xl shadow-xs ${
                  darkMode ? 'bg-zinc-800' : 'bg-white'
                }`}>
                  <div className="pb-2 mb-2 flex justify-between items-center text-xs font-bold">
                    <span className="flex items-center gap-1.5">
                      <DollarSign className="w-4 h-4 text-emerald-500" />
                      <span>我的个人工资单/工资条库</span>
                    </span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                      企业已完税已发放
                    </span>
                  </div>

                  <div className="space-y-4 mt-4">
                    {payslips.filter(p => p.employeeId === activeSelfEmp.id).map(slip => (
                      <div key={slip.id} className="p-4 rounded-lg bg-slate-50/50 dark:bg-zinc-900/40 text-xs space-y-3">
                        <div className="flex justify-between items-center pb-2">
                          <span className="font-bold text-sm">【薪酬账期】{slip.month}月份薪资明细</span>
                          <span className="text-emerald-500 font-bold">已入账发放</span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                          <div>
                            <p className="opacity-50">基本工资</p>
                            <p className="font-bold font-mono text-sm mt-0.5">￥{slip.base.toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="opacity-50">绩效加给</p>
                            <p className="font-bold font-mono text-sm mt-0.5">￥{slip.bonus.toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="opacity-50">五险一金自扣</p>
                            <p className="font-bold font-mono text-sm mt-0.5 text-red-500">-￥{slip.socialSecDeduction.toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="opacity-50">个人所得税自扣</p>
                            <p className="font-bold font-mono text-sm mt-0.5 text-red-500">-￥{slip.taxDeduction.toLocaleString()}</p>
                          </div>
                        </div>
                        <div className="pt-2 flex justify-between items-center">
                          <span className="font-bold">实发到手薪资 (Net Pay)</span>
                          <span className="text-sm font-extrabold text-blue-500 dark:text-orange-400 font-mono">
                            ￥{(slip.netPay).toLocaleString()} 元
                          </span>
                        </div>
                      </div>
                    ))}
                    {payslips.filter(p => p.employeeId === activeSelfEmp.id).length === 0 && (
                      <EmptyState
                        title="尚未计发月度薪资"
                        description={`您当前所选的模拟视角暂无该账期的工资单明细。入职试用期或尚未起薪，底薪参考为 ￥${activeSelfEmp.baseSalary.toLocaleString()}`}
                        darkMode={darkMode}
                      />
                    )}
                  </div>
                </div>

                {/* Contract terms */}
                <div className={`p-5 rounded-xl shadow-xs ${
                  darkMode ? 'bg-zinc-800' : 'bg-white'
                }`}>
                  <div className="pb-3 mb-3 flex items-center gap-1.5 text-xs font-bold">
                    <FileText className="w-4 h-4 text-blue-500 dark:text-orange-400" />
                    <span>我的电子劳动合同 & 承诺书</span>
                  </div>
                  <div className="space-y-3">
                    {contracts.filter(c => c.employeeId === activeSelfEmp.id || c.employeeName === activeSelfEmp.name).map(cnt => (
                      <div key={cnt.id} className="p-3 rounded-lg bg-slate-50 dark:bg-zinc-900 flex items-center justify-between text-xs">
                        <div>
                          <p className="font-bold text-slate-800 dark:text-white">{cnt.code}</p>
                          <p className="text-[10px] opacity-50 mt-1">合同起止日期: {cnt.startDate} 至 {cnt.endDate}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`text-[9px] px-2 py-0.5 rounded-full ${
                            cnt.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {cnt.status === 'active' ? '履行中' : '即将到期'}
                          </span>
                          <button className="text-blue-500 hover:underline">
                            查看影印本
                          </button>
                        </div>
                      </div>
                    ))}
                    {contracts.filter(c => c.employeeId === activeSelfEmp.id || c.employeeName === activeSelfEmp.name).length === 0 && (
                      <EmptyState
                        title="未找到电子合同档案"
                        description="未检索到对应的历史劳动合同、意向书或补充协议的电子版影印本记录。"
                        darkMode={darkMode}
                      />
                    )}
                  </div>
                </div>

              </div>

            </div>
          )}
        </div>
      )}
    </div>
  );
}
