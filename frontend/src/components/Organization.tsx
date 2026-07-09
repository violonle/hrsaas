import React, { useState } from 'react';
import {
  GitBranch,
  Network,
  Plus,
  Trash2,
  Edit2,
  CheckCircle,
  XCircle,
  Layers,
  ChevronRight,
  Info,
  Briefcase,
  Users
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from 'recharts';
import { Department, Position, Grade, Employee } from '../types';
import D3OrgTree from './D3OrgTree';

interface OrganizationProps {
  departments: Department[];
  positions: Position[];
  grades: Grade[];
  employees: Employee[];
  onAddDepartment: (dept: Partial<Department>) => void;
  onUpdateDepartment: (id: string, dept: Partial<Department>) => void;
  onDeleteDepartment: (id: string) => void;
  onAddPosition: (pos: Partial<Position>) => void;
  onDeletePosition: (id: string) => void;
  onUpdateGrade: (id: string, grade: Partial<Grade>) => void;
  darkMode: boolean;
}

export default function Organization({
  departments,
  positions,
  grades,
  employees,
  onAddDepartment,
  onUpdateDepartment,
  onDeleteDepartment,
  onAddPosition,
  onDeletePosition,
  onUpdateGrade,
  darkMode
}: OrganizationProps) {
  const [subTab, setSubTab] = useState<'tree' | 'positions' | 'grades'>('tree');
  
  // Selected department state for interactive visualization and analysis
  const [selectedDeptId, setSelectedDeptId] = useState<string | null>(() => {
    // Default to the first department (e.g. dept-1/总经办 or dept-2/研发中心)
    return departments[0]?.id || null;
  });
  
  // States for adding department
  const [showAddDept, setShowAddDept] = useState(false);
  const [newDeptName, setNewDeptName] = useState('');
  const [newDeptParent, setNewDeptParent] = useState('');
  const [newDeptManager, setNewDeptManager] = useState('');

  // States for adding position
  const [showAddPos, setShowAddPos] = useState(false);
  const [newPosTitle, setNewPosTitle] = useState('');
  const [newPosDept, setNewPosDept] = useState('');
  const [newPosResp, setNewPosResp] = useState('');
  const [newPosReq, setNewPosReq] = useState('');
  const [newPosGrade, setNewPosGrade] = useState('');

  // Edit grade modal
  const [editingGrade, setEditingGrade] = useState<Grade | null>(null);

  const handleCreateDept = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeptName.trim()) return;
    onAddDepartment({
      name: newDeptName,
      parentId: newDeptParent || undefined,
      managerName: newDeptManager || '待指派',
      status: 'active',
      employeeCount: 0
    });
    setNewDeptName('');
    setNewDeptParent('');
    setNewDeptManager('');
    setShowAddDept(false);
  };

  const handleCreatePos = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPosTitle.trim() || !newPosDept) return;
    const dept = departments.find(d => d.id === newPosDept);
    onAddPosition({
      title: newPosTitle,
      departmentId: newPosDept,
      departmentName: dept ? dept.name : '未知部门',
      responsibilities: newPosResp || '暂无职责说明',
      requirements: newPosReq || '暂无任职资格说明',
      gradeId: newPosGrade || 'g-1'
    });
    setNewPosTitle('');
    setNewPosDept('');
    setNewPosResp('');
    setNewPosReq('');
    setNewPosGrade('');
    setShowAddPos(false);
  };

  const handleSaveGrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGrade) return;
    onUpdateGrade(editingGrade.id, editingGrade);
    setEditingGrade(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h2 className={`text-lg font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-800'}`}>
            组织管理
          </h2>
          <p className="text-xs md:text-sm opacity-70 mt-1">维护公司实体部门、职位体系、职业等级及薪资等级矩阵。</p>
        </div>

        {/* Tab Selector */}
        <div className={`p-1 rounded-lg border flex gap-1 ${darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-slate-100 border-slate-200'}`}>
          <button
            onClick={() => setSubTab('tree')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-semibold rounded-md transition-all ${
              subTab === 'tree'
                ? darkMode
                  ? 'bg-zinc-800 text-orange-400 font-bold shadow'
                  : 'bg-white text-[#002FA7] font-bold shadow'
                : 'text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            <Network className="w-4 h-4" />
            <span>组织架构树</span>
          </button>
          <button
            onClick={() => setSubTab('positions')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-semibold rounded-md transition-all ${
              subTab === 'positions'
                ? darkMode
                  ? 'bg-zinc-800 text-orange-400 font-bold shadow'
                  : 'bg-white text-[#002FA7] font-bold shadow'
                : 'text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            <GitBranch className="w-4 h-4" />
            <span>职位管理</span>
          </button>
          <button
            onClick={() => setSubTab('grades')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-semibold rounded-md transition-all ${
              subTab === 'grades'
                ? darkMode
                  ? 'bg-zinc-800 text-orange-400 font-bold shadow'
                  : 'bg-white text-[#002FA7] font-bold shadow'
                : 'text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>职级体系</span>
          </button>
        </div>
      </div>
      <div className="my-3" />

      {/* RENDER ACTIVE TAB */}
      {subTab === 'tree' && (
        <div className="space-y-6">
          {/* Top Row: D3 Interactive Tree & Selected Department Analysis */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Interactive D3 Tree Visualizer */}
            <div className={`xl:col-span-2 p-5 rounded-2xl border shadow-xs flex flex-col ${darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-100'}`}>
              <div className="flex justify-between items-start pb-4 border-b dark:border-zinc-800 border-slate-100">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="flex h-2 w-2 rounded-full bg-emerald-500" />
                    <h3 className={`text-sm font-bold leading-none ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                      可缩放交互式组织树 (D3.js)
                    </h3>
                  </div>
                  <p className="text-[11px] opacity-60">
                    使用鼠标滚轮/手势可无限缩放或自由拖拽。点击卡片节点可查看岗位编制动态。
                  </p>
                </div>
                <span className={`text-[10px] font-mono font-medium px-2 py-0.5 rounded-full ${
                  darkMode ? 'bg-zinc-800 text-zinc-400' : 'bg-slate-100 text-slate-600'
                }`}>
                  节点总数: {departments.length}
                </span>
              </div>
              
              <div className="mt-4 flex-1">
                <D3OrgTree
                  departments={departments}
                  selectedDeptId={selectedDeptId}
                  onSelectDept={setSelectedDeptId}
                  darkMode={darkMode}
                />
              </div>
            </div>

            {/* Selected Department Analysis Column */}
            <div className={`p-5 rounded-2xl border shadow-xs flex flex-col ${darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-100'}`}>
              {(() => {
                const activeDept = departments.find(d => d.id === selectedDeptId) || departments[0];
                if (!activeDept) {
                  return (
                    <div className="flex-1 flex flex-col items-center justify-center text-center opacity-50 py-12 text-xs">
                      <Network className="w-10 h-10 mb-2 text-slate-400" />
                      <span>请点击左侧节点查看详情</span>
                    </div>
                  );
                }

                const deptPositions = positions.filter(pos => pos.departmentId === activeDept.id);
                const parentDept = departments.find(d => d.id === activeDept.parentId);

                const chartData = deptPositions.map(pos => {
                  const currentCount = employees.filter(e => e.positionId === pos.id && e.status !== 'inactive').length;
                  const budgetCount = pos.id === 'pos-1' ? 1 : Math.max(currentCount + 1, 3);
                  return {
                    name: pos.title.length > 7 ? pos.title.slice(0, 6) + '..' : pos.title,
                    '在职人数': currentCount,
                    '编制预算': budgetCount,
                    rawTitle: pos.title
                  };
                });

                return (
                  <div className="space-y-4 flex-1 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="pb-3 border-b dark:border-zinc-800 border-slate-100">
                        <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md ${
                          darkMode ? 'bg-orange-500/10 text-orange-400' : 'bg-blue-50 text-blue-700'
                        }`}>
                          {activeDept.status === 'active' ? '正常运营' : '已归档/停用'}
                        </span>
                        <h3 className={`text-base font-bold mt-2 ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                          {activeDept.name} 详情大盘
                        </h3>
                      </div>

                      {/* Info mini grids */}
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className={`p-2.5 rounded-xl border ${darkMode ? 'bg-zinc-950/40 border-zinc-800' : 'bg-slate-50 border-slate-100'}`}>
                          <p className="opacity-50 text-[10px]">科室负责人</p>
                          <p className="font-bold mt-1 text-slate-800 dark:text-zinc-200">
                            {activeDept.managerName || '暂无/待指派'}
                          </p>
                        </div>
                        <div className={`p-2.5 rounded-xl border ${darkMode ? 'bg-zinc-950/40 border-zinc-800' : 'bg-slate-50 border-slate-100'}`}>
                          <p className="opacity-50 text-[10px]">在职人数</p>
                          <p className="font-bold mt-1 text-slate-800 dark:text-zinc-200 font-mono">
                            {activeDept.employeeCount} 人
                          </p>
                        </div>
                        <div className={`p-2.5 rounded-xl border col-span-2 ${darkMode ? 'bg-zinc-950/40 border-zinc-800' : 'bg-slate-50 border-slate-100'}`}>
                          <p className="opacity-50 text-[10px]">隶属关系</p>
                          <p className="font-semibold mt-1 text-slate-700 dark:text-zinc-300">
                            {parentDept ? `集团下级 ➔ ${parentDept.name}` : '集团一级核心直属部门'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Recharts Headcount Distribution */}
                    <div className="pt-4 flex-1 flex flex-col justify-end">
                      <div className="pb-2 flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800 dark:text-zinc-200">岗位编制配置(Headcount)</span>
                        <span className="text-[10px] opacity-60">实际 vs 规划</span>
                      </div>
                      
                      {chartData.length === 0 ? (
                        <div className="flex-1 flex flex-col items-center justify-center py-10 border border-dashed dark:border-zinc-800 border-slate-200 rounded-xl bg-slate-50/50 dark:bg-zinc-950/20 text-xs text-center opacity-65">
                          <Briefcase className="w-7 h-7 mb-1.5 text-slate-400" />
                          <span>该科室下目前暂无设定职位</span>
                          <span className="text-[10px] opacity-60 mt-0.5">请前往 [职位管理] 绑定岗位</span>
                        </div>
                      ) : (
                        <div className="h-[200px] w-full mt-2">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }} layout="vertical">
                              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={darkMode ? '#27272a' : '#f1f5f9'} />
                              <XAxis type="number" stroke={darkMode ? '#71717a' : '#94a3b8'} fontSize={10} tickLine={false} />
                              <YAxis dataKey="name" type="category" stroke={darkMode ? '#71717a' : '#94a3b8'} fontSize={10} tickLine={false} width={75} />
                              <Tooltip
                                contentStyle={{
                                  backgroundColor: darkMode ? '#18181b' : '#ffffff',
                                  borderColor: darkMode ? '#27272a' : '#e2e8f0',
                                  color: darkMode ? '#f4f4f5' : '#0f172a',
                                  fontSize: '11px',
                                  borderRadius: '8px'
                                }}
                                formatter={(value: any, name: any) => [value + ' 人', name]}
                              />
                              <Legend iconSize={8} wrapperStyle={{ fontSize: '10px' }} />
                              <Bar dataKey="在职人数" fill={darkMode ? '#f97316' : '#002FA7'} radius={[0, 4, 4, 0]} barSize={12} />
                              <Bar dataKey="编制预算" fill={darkMode ? '#3f3f46' : '#93c5fd'} radius={[0, 4, 4, 0]} barSize={12} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Bottom Row: Original Department Nodes Manager List (CRUD) */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2 space-y-4">
              <div className={`p-5 rounded-2xl border shadow-xs ${darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-100'}`}>
                <div className="flex justify-between items-center pb-3 border-b dark:border-zinc-800 border-slate-100">
                  <div className="space-y-1">
                    <h3 className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                      组织科室节点明细
                    </h3>
                    <p className="text-[11px] opacity-60">进行部门节点的常规启用、禁用、删除以及新增。</p>
                  </div>
                  <button
                    onClick={() => setShowAddDept(true)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white rounded-lg shadow-xs transition-all cursor-pointer ${
                      darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-[#002FA7] hover:bg-[#002585]'
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>添加新部门</span>
                  </button>
                </div>

                {/* Add Dept Panel */}
                {showAddDept && (
                  <form onSubmit={handleCreateDept} className="mt-4 p-4 rounded-xl border dark:border-zinc-800 border-slate-200 bg-slate-50/50 dark:bg-zinc-950/40 space-y-3">
                    <h4 className="text-xs font-bold text-slate-800 dark:text-white">新增部门节点</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[10px] opacity-60 mb-1">部门名称 *</label>
                        <input
                          type="text"
                          required
                          value={newDeptName}
                          onChange={(e) => setNewDeptName(e.target.value)}
                          placeholder="例如: 智能研发部"
                          className={`w-full text-xs px-2 py-1.5 rounded border ${
                            darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-800'
                          }`}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] opacity-60 mb-1">上级部门</label>
                        <select
                          value={newDeptParent}
                          onChange={(e) => setNewDeptParent(e.target.value)}
                          className={`w-full text-xs px-2 py-1.5 rounded border ${
                            darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-800'
                          }`}
                        >
                          <option value="">（顶级无上级）</option>
                          {departments.map(d => (
                            <option key={d.id} value={d.id}>{d.name}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] opacity-60 mb-1">部门负责人</label>
                        <input
                          type="text"
                          value={newDeptManager}
                          onChange={(e) => setNewDeptManager(e.target.value)}
                          placeholder="例如: 张三"
                          className={`w-full text-xs px-2 py-1.5 rounded border ${
                            darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-800'
                          }`}
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-1.5 text-xs">
                      <button
                        type="button"
                        onClick={() => setShowAddDept(false)}
                        className="px-2.5 py-1 border dark:border-zinc-800 rounded dark:text-zinc-300 cursor-pointer"
                      >
                        取消
                      </button>
                      <button
                        type="submit"
                        className={`px-3 py-1 rounded-lg text-white cursor-pointer ${
                          darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-[#002FA7] hover:bg-[#002585]'
                        }`}
                      >
                        提交保存
                      </button>
                    </div>
                  </form>
                )}

                {/* Department Table / Tree list */}
                <div className="space-y-3 mt-4">
                  {departments.map((dept) => {
                    const parent = departments.find(d => d.id === dept.parentId);
                    const isSelected = dept.id === selectedDeptId;
                    return (
                      <div
                        key={dept.id}
                        onClick={() => setSelectedDeptId(dept.id)}
                        className={`p-4 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer ${
                          isSelected
                            ? darkMode
                              ? 'bg-zinc-800/60 border-orange-500/50 shadow-xs'
                              : 'bg-blue-50/50 border-[#002FA7]/40 shadow-xs'
                            : darkMode
                              ? 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'
                              : 'bg-white border-slate-100 hover:border-slate-200'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${darkMode ? 'bg-zinc-800' : 'bg-slate-50'}`}>
                            <Network className={`w-5 h-5 ${
                              isSelected 
                                ? darkMode ? 'text-orange-400' : 'text-[#002FA7]'
                                : 'text-slate-400'
                            }`} />
                          </div>
                          <div>
                            <p className={`text-xs md:text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                              {dept.name}
                            </p>
                            <p className="text-[11px] opacity-60 mt-0.5">
                              {parent ? `隶属: ${parent.name} · ` : '一级直管 · '} 负责人: {dept.managerName || '未指派'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 self-end sm:self-center" onClick={(e) => e.stopPropagation()}>
                          <span className={`text-[11px] px-2.5 py-1 rounded-md font-mono font-bold ${
                            darkMode ? 'bg-zinc-950 text-zinc-300' : 'bg-slate-50 text-slate-700'
                          }`}>
                            在职: {dept.employeeCount}人
                          </span>
                          
                          {/* Status toggle */}
                          <button
                            onClick={() => onUpdateDepartment(dept.id, { status: dept.status === 'active' ? 'inactive' : 'active' })}
                            className={`flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full transition-all border cursor-pointer ${
                              dept.status === 'active'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-zinc-100 text-zinc-500 border-zinc-200 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-400'
                            }`}
                          >
                            {dept.status === 'active' ? (
                              <>
                                <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                                <span>已启用</span>
                              </>
                            ) : (
                              <>
                                <XCircle className="w-3.5 h-3.5 text-zinc-400" />
                                <span>已禁用</span>
                              </>
                            )}
                          </button>

                          <button
                            onClick={() => {
                              if (confirm(`确认注销 ${dept.name} 部门吗？注销将移除此组织节点。`)) {
                                onDeleteDepartment(dept.id);
                              }
                            }}
                            className="p-1.5 hover:bg-rose-50 hover:text-rose-600 rounded-lg transition-colors text-slate-400 cursor-pointer"
                            title="删除部门"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Sidebar with static details */}
            <div className="space-y-4">
              <div className={`p-5 rounded-2xl border shadow-xs ${darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-100'}`}>
                <div className="pb-3 border-b dark:border-zinc-800 border-slate-100 flex items-center gap-2">
                  <Info className="w-4 h-4 text-amber-500" />
                  <span className={`text-xs md:text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>架构层次规范说明</span>
                </div>
                <div className="mt-3 text-xs space-y-4 leading-relaxed">
                  <div className="space-y-1">
                    <p className="font-bold text-[11px] text-blue-600 dark:text-orange-400">总经办 (CEO Office)</p>
                    <p className="text-[10px] md:text-xs opacity-75">全司顶层控制。控股、整体安全审计、高级人才晋升。旗下直管研发中心及人力资源部。</p>
                  </div>
                  <div className="space-y-1 border-l-2 pl-3 border-slate-200 dark:border-zinc-800">
                    <p className="font-bold text-[11px] text-slate-800 dark:text-zinc-200">├── 研发中心 (R&D Center)</p>
                    <p className="text-[10px] md:text-xs opacity-75">产研核心。下辖产品、设计、前后端开发等职位。是标准职级P1-P4主要的孕育科室。</p>
                  </div>
                  <div className="space-y-1 border-l-3 pl-5 border-slate-200 dark:border-zinc-800">
                    <p className="font-bold text-[11px] text-slate-800 dark:text-zinc-200">└── 产品与设计部 (Products)</p>
                    <p className="text-[10px] md:text-xs opacity-75">由研发中心直接分管，负责全周期功能模块设计与UI体验评估。</p>
                  </div>
                  <div className="space-y-1 border-l-2 pl-3 border-slate-200 dark:border-zinc-800">
                    <p className="font-bold text-[11px] text-slate-800 dark:text-zinc-200">├── 人力资源部 (HR Center)</p>
                    <p className="text-[10px] md:text-xs opacity-75">公司内控大脑。负责打卡、GPS工时合规校验、带薪假流程流转及薪酬统筹核发。</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'positions' && (
        <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
          <div className="flex justify-between items-center pb-2">
            <span className={`text-xs md:text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>企业岗位清单 & 任职要求</span>
            <button
              onClick={() => setShowAddPos(true)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white rounded transition-all ${
                darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-[#002FA7] hover:bg-[#002585]'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>建立新职位</span>
            </button>
          </div>
          <div className="mb-4" />

          {/* Add Position Form */}
          {showAddPos && (
            <form onSubmit={handleCreatePos} className="mt-4 p-4 rounded-lg border dark:border-zinc-700 bg-slate-50/50 dark:bg-zinc-900/40 space-y-3">
              <h4 className="text-xs font-bold text-slate-800 dark:text-white">新增岗位卡片</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] opacity-60 mb-1">岗位名称 *</label>
                  <input
                    type="text"
                    required
                    value={newPosTitle}
                    onChange={(e) => setNewPosTitle(e.target.value)}
                    placeholder="例如: 资深UI设计师"
                    className={`w-full text-xs px-2 py-1.5 rounded border ${
                      darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-800'
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-[10px] opacity-60 mb-1">归属部门 *</label>
                  <select
                    required
                    value={newPosDept}
                    onChange={(e) => setNewPosDept(e.target.value)}
                    className={`w-full text-xs px-2 py-1.5 rounded border ${
                      darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-800'
                    }`}
                  >
                    <option value="">-- 请选择部门 --</option>
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] opacity-60 mb-1">推荐基准职级</label>
                  <select
                    value={newPosGrade}
                    onChange={(e) => setNewPosGrade(e.target.value)}
                    className={`w-full text-xs px-2 py-1.5 rounded border ${
                      darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-800'
                    }`}
                  >
                    {grades.map(g => (
                      <option key={g.id} value={g.id}>{g.level} - {g.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] opacity-60 mb-1">核心岗位职责</label>
                  <textarea
                    rows={2}
                    value={newPosResp}
                    onChange={(e) => setNewPosResp(e.target.value)}
                    placeholder="职责大纲说明..."
                    className={`w-full text-xs px-2 py-1.5 rounded border ${
                      darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-800'
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-[10px] opacity-60 mb-1">任职资格与要求</label>
                  <textarea
                    rows={2}
                    value={newPosReq}
                    onChange={(e) => setNewPosReq(e.target.value)}
                    placeholder="学历、技能树、过往工作经验..."
                    className={`w-full text-xs px-2 py-1.5 rounded border ${
                      darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-800'
                    }`}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => setShowAddPos(false)}
                  className="px-2.5 py-1 border dark:border-zinc-700 rounded dark:text-zinc-300"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className={`px-3 py-1 rounded text-white ${
                    darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-[#002FA7] hover:bg-[#002585]'
                  }`}
                >
                  保存岗位
                </button>
              </div>
            </form>
          )}

          {/* Position Table */}
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className={`border-b ${darkMode ? 'border-zinc-700 text-zinc-400' : 'border-slate-200 text-slate-500'} font-semibold`}>
                  <th className="pb-3 pt-2 px-3">职位名称</th>
                  <th className="pb-3 pt-2">归属部门</th>
                  <th className="pb-3 pt-2">核心工作职责</th>
                  <th className="pb-3 pt-2">必备技能/任职要求</th>
                  <th className="pb-3 pt-2 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-700/60 text-slate-700 dark:text-zinc-300">
                {positions.map((pos) => {
                  const matchingGrade = grades.find(g => g.id === pos.gradeId);
                  return (
                    <tr key={pos.id} className={darkMode ? 'hover:bg-zinc-900/20' : 'hover:bg-slate-50/50'}>
                      <td className="py-3.5 px-3 font-semibold text-slate-900 dark:text-white">
                        <div className="flex items-center gap-1.5">
                          <span>{pos.title}</span>
                          {matchingGrade && (
                            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                              darkMode ? 'bg-orange-500/20 text-orange-300' : 'bg-blue-50 text-blue-700'
                            }`}>
                              基准 {matchingGrade.level}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5">{pos.departmentName}</td>
                      <td className="py-3.5 text-slate-500 dark:text-zinc-400 max-w-xs truncate" title={pos.responsibilities}>
                        {pos.responsibilities}
                      </td>
                      <td className="py-3.5 text-slate-500 dark:text-zinc-400 max-w-xs truncate" title={pos.requirements}>
                        {pos.requirements}
                      </td>
                      <td className="py-3.5 text-right font-medium">
                        <button
                          onClick={() => onDeletePosition(pos.id)}
                          className="text-red-500 hover:text-red-600 mr-2"
                        >
                          注销
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'grades' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Grade list */}
          <div className="lg:col-span-2 space-y-4">
            <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
              <span className={`text-xs md:text-sm font-bold block pb-2 ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                公司标准岗位级别及对应带宽
              </span>
              <div className="mb-4" />

              <div className="space-y-3 mt-4">
                {grades.map(g => (
                  <div
                    key={g.id}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:shadow-xs transition-all"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className={`font-mono text-base font-extrabold ${darkMode ? 'text-orange-400' : 'text-[#002FA7]'}`}>
                          {g.level}
                        </span>
                        <span className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                          {g.name}
                        </span>
                      </div>
                      <p className="text-xs opacity-70 line-clamp-1">
                        晋升条件: {g.promotionRules}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 self-end sm:self-center shrink-0">
                      <div className="text-right">
                        <p className={`text-sm font-bold font-mono ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                          ￥{(g.minSalary/1000).toFixed(1)}k - {(g.maxSalary/1000).toFixed(1)}k
                        </p>
                        <p className="text-[10px] opacity-50">月度基本薪酬范围</p>
                      </div>
                      <button
                        onClick={() => setEditingGrade(g)}
                        className={`p-1.5 rounded border transition-all ${
                          darkMode ? 'border-zinc-700 hover:bg-zinc-800 text-zinc-300' : 'border-slate-200 hover:bg-slate-100 text-slate-700'
                        }`}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Edit Grade Slider panel */}
          <div className="space-y-4">
            <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
              <div className="pb-2 flex items-center gap-2">
                <Layers className={`w-4 h-4 ${darkMode ? 'text-orange-400' : 'text-blue-700'}`} />
                <span className={`text-xs md:text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>职级薪酬调控</span>
              </div>
              <div className="mb-3" />

              {editingGrade ? (
                <form onSubmit={handleSaveGrade} className="space-y-4 mt-4 text-xs">
                  <div>
                    <label className="block text-[10px] opacity-60 mb-1">职级代号 (不可更改)</label>
                    <input
                      type="text"
                      disabled
                      value={editingGrade.level}
                      className="w-full text-xs px-2 py-1.5 rounded border dark:bg-zinc-900 bg-slate-100 opacity-60"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] opacity-60 mb-1">职级名称 *</label>
                    <input
                      type="text"
                      required
                      value={editingGrade.name}
                      onChange={(e) => setEditingGrade({ ...editingGrade, name: e.target.value })}
                      className={`w-full text-xs px-2 py-1.5 rounded border ${
                        darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-800'
                      }`}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] opacity-60 mb-1">下限基本薪酬 (元)</label>
                      <input
                        type="number"
                        required
                        value={editingGrade.minSalary}
                        onChange={(e) => setEditingGrade({ ...editingGrade, minSalary: parseInt(e.target.value) || 0 })}
                        className={`w-full text-xs px-2 py-1.5 rounded border ${
                          darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-800'
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] opacity-60 mb-1">上限最高薪酬 (元)</label>
                      <input
                        type="number"
                        required
                        value={editingGrade.maxSalary}
                        onChange={(e) => setEditingGrade({ ...editingGrade, maxSalary: parseInt(e.target.value) || 0 })}
                        className={`w-full text-xs px-2 py-1.5 rounded border ${
                          darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-800'
                        }`}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] opacity-60 mb-1">晋升与晋级评定规则</label>
                    <textarea
                      rows={3}
                      value={editingGrade.promotionRules}
                      onChange={(e) => setEditingGrade({ ...editingGrade, promotionRules: e.target.value })}
                      className={`w-full text-xs px-2 py-1.5 rounded border ${
                        darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-800'
                      }`}
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingGrade(null)}
                      className="flex-1 py-1.5 border dark:border-zinc-700 rounded dark:text-zinc-300"
                    >
                      取消
                    </button>
                    <button
                      type="submit"
                      className={`flex-1 py-1.5 rounded text-white ${
                        darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-[#002FA7] hover:bg-[#002585]'
                      }`}
                    >
                      应用更改
                    </button>
                  </div>
                </form>
              ) : (
                <div className="py-12 text-center text-xs opacity-50 flex flex-col items-center justify-center gap-2">
                  <Layers className="w-8 h-8 text-slate-400" />
                  <span>点击职级右侧的编辑按钮配置其带宽及规则</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
