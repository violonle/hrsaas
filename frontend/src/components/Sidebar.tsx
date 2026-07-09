import React from 'react';
import { motion } from 'motion/react';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Briefcase,
  FileText,
  Clock,
  CircleDollarSign,
  Award,
  GraduationCap,
  Heart,
  GitBranch,
  LineChart,
  Settings,
  Sparkles,
  Sun,
  Moon,
  ShieldAlert
} from 'lucide-react';

import logo from '../assets/logo.png';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  username: string;
  onLogout: () => void;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  darkMode,
  setDarkMode,
  username,
  onLogout,
}: SidebarProps) {
  const menuItems = [
    { id: 'workbench', label: '工作台', icon: LayoutDashboard, category: '核心' },
    { id: 'organization', label: '组织管理', icon: GitBranch, category: '组织' },
    { id: 'personnel', label: '人事管理', icon: Users, category: '组织' },
    { id: 'recruitment', label: '招聘管理', icon: Briefcase, category: '业务' },
    { id: 'contract', label: '合同管理', icon: FileText, category: '业务' },
    { id: 'attendance', label: '考勤管理', icon: Clock, category: '业务' },
    { id: 'payroll', label: '薪资管理', icon: CircleDollarSign, category: '业务' },
    { id: 'performance', label: '绩效管理', icon: Award, category: '业务' },
    { id: 'training', label: '培训管理', icon: GraduationCap, category: '发展' },
    { id: 'benefits', label: '福利管理', icon: Heart, category: '发展' },
    { id: 'workflow', label: '审批流管理', icon: UserCheck, category: '系统' },
    { id: 'analytics', label: '数据驾驶舱', icon: LineChart, category: '系统' },
    { id: 'system', label: '系统管理', icon: Settings, category: '系统' },
    { id: 'risk-radar', label: '组织风险雷达', icon: ShieldAlert, category: 'AI创新', highlight: true },
    { id: 'ai-assistant', label: 'AI智能HR助手', icon: Sparkles, category: 'AI创新', highlight: false }
  ];

  const categories = ['核心', '组织', '业务', '发展', '系统', 'AI创新'];

  return (
    <div
      id="hr-sidebar"
      className={`w-64 flex flex-col h-full border-r transition-all duration-300 ${
        darkMode
          ? 'bg-zinc-900 border-zinc-800 text-zinc-300'
          : 'bg-white border-slate-200 text-slate-600'
      }`}
    >
      {/* Brand Header */}
      <div className={`p-5 flex items-center gap-3 border-b ${darkMode ? 'border-zinc-800' : 'border-slate-100'}`}>
        <img
          id="brand-logo"
          src={logo}
          alt="Logo"
          className="w-9 h-9 rounded-lg object-contain shadow-md"
        />
        <div>
          <h1 className={`font-semibold tracking-tight text-sm ${darkMode ? 'text-white' : 'text-slate-800'}`}>
            争湃·人力资源管理系统
          </h1>
          <p className="text-[10px] opacity-60">SaaS Enterprise v4.2</p>
        </div>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
        {categories.map((cat) => {
          const items = menuItems.filter((i) => i.category === cat);
          if (items.length === 0) return null;

          return (
            <div key={cat} className="space-y-1">
              <span className={`text-[10px] font-extrabold tracking-wider px-3 uppercase ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`}>
                {cat}
              </span>
              <div className="space-y-[2px] mt-1.5">
                {items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  
                  let activeClass = '';
                  if (isActive) {
                    if (darkMode) {
                      activeClass = 'bg-orange-950/40 text-orange-400 font-medium border-l-2 border-orange-500';
                    } else {
                      activeClass = 'bg-blue-50 text-[#002FA7] font-medium border-l-2 border-[#002FA7]';
                    }
                  } else {
                    activeClass = darkMode
                      ? 'hover:bg-zinc-800/60 text-zinc-400 hover:text-zinc-200 border-l-2 border-transparent'
                      : 'hover:bg-slate-50 text-slate-600 hover:text-slate-900 border-l-2 border-transparent';
                  }

                  let aiGlow = '';
                  if (item.highlight) {
                    if (darkMode) {
                      aiGlow = 'text-orange-400 animate-pulse font-semibold';
                    } else {
                      aiGlow = 'text-[#002FA7] animate-pulse font-semibold';
                    }
                  }

                  return (
                    <motion.button
                      key={item.id}
                      id={`sidebar-item-${item.id}`}
                      onClick={() => setActiveTab(item.id)}
                      whileHover={{ scale: 1.015, x: 3 }}
                      whileTap={{ scale: 0.985 }}
                      transition={{ type: "spring", stiffness: 400, damping: 25 }}
                      className={`w-full flex items-center gap-3 px-3 py-2 text-[13px] rounded-r-md transition-all ${activeClass} ${aiGlow}`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                      {item.highlight && (
                        <span className={`ml-auto text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-full ${
                          darkMode ? 'bg-orange-500/20 text-orange-300' : 'bg-blue-100 text-blue-700'
                        }`}>
                          AI
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer / Toggle Mode & Logout */}
      <div className={`p-4 border-t flex flex-col gap-3 ${darkMode ? 'border-zinc-800' : 'border-slate-100'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-slate-400/20 flex items-center justify-center font-bold text-xs">
              {username ? username.substring(0, 2).toUpperCase() : 'HR'}
            </div>
            <div>
              <p className={`text-xs font-medium ${darkMode ? 'text-white' : 'text-slate-700'}`}>
                {username || '管理员'}
              </p>
              <p className="text-[10px] opacity-60">企业超级管理员</p>
            </div>
          </div>
          <button
            id="dark-mode-toggle"
            onClick={() => setDarkMode(!darkMode)}
            className={`p-1.5 rounded-lg transition-all border ${
              darkMode
                ? 'bg-zinc-800 border-zinc-700 text-amber-400 hover:bg-zinc-700'
                : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
            }`}
            title={darkMode ? '切换为浅色模式' : '切换为深色模式'}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        <button
          onClick={onLogout}
          className={`w-full py-1.5 px-3 rounded-lg text-xs font-medium border flex items-center justify-center gap-2 transition-all cursor-pointer ${
            darkMode
              ? 'bg-zinc-800/50 border-zinc-700/60 text-zinc-400 hover:bg-red-950/20 hover:text-red-400 hover:border-red-900/50'
              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200'
          }`}
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          退出安全登录
        </button>
      </div>
    </div>
  );
}
