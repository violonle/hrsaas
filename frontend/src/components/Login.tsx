import React, { useState } from 'react';
import { User, Lock, Loader2, Sparkles, Eye, EyeOff, Check, HelpCircle } from 'lucide-react';
import logo from '../assets/logo.png';

interface LoginProps {
  onLoginSuccess: (token: string, username: string) => void;
  darkMode: boolean;
}

export default function Login({ onLoginSuccess, darkMode }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('请输入用户名和密码');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      const resData = await response.json();

      if (response.ok && resData.code === 200 && resData.data?.accessToken) {
        onLoginSuccess(resData.data.accessToken, username);
      } else {
        setError(resData.message || '登录失败，请检查用户名或密码');
      }
    } catch (err) {
      setError('无法连接到认证服务器，请确认后端服务已启动');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`min-h-screen w-screen flex transition-colors duration-300 ${
        darkMode ? 'bg-zinc-950 text-zinc-200' : 'bg-slate-50 text-slate-800'
      }`}
    >
      {/* Left Column: Premium Branding & Feature Showcase (Visible on md and above) */}
      <div
        className={`hidden md:flex md:w-1/2 lg:w-3/5 flex-col justify-between p-12 relative overflow-hidden text-white`}
        style={{
          background: darkMode
            ? 'linear-gradient(135deg, #18181b 0%, #09090b 100%)'
            : 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
        }}
      >
        {/* Glow Effects */}
        <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] rounded-full bg-blue-500/10 blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-indigo-500/10 blur-[100px]" />
        <div className="absolute top-1/3 right-1/4 w-[30%] h-[30%] rounded-full bg-orange-500/5 blur-[80px] animate-pulse" />

        {/* Brand Logo Header */}
        <div className="flex items-center gap-3 relative z-10">
          <img
            src={logo}
            alt="Logo"
            className="w-10 h-10 rounded-xl object-contain shadow-lg"
          />
          <div>
            <h2 className="font-bold text-base tracking-tight">争湃·人力资源管理系统</h2>
            <p className="text-[10px] opacity-60 font-mono">SaaS Enterprise Suite</p>
          </div>
        </div>

        {/* Dynamic Vector/Illustration Overlay */}
        <div className="flex-1 flex items-center justify-center relative z-10 py-10">
          <div className="w-full max-w-lg space-y-6">
            <div className="space-y-3">
              <span className="px-3 py-1 text-[11px] font-bold rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 inline-block">
                智能化全税通人力系统
              </span>
              <h2 className="text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
                组织效能的数字化重塑，<br />
                让团队智慧在此碰撞。
              </h2>
              <p className="text-sm opacity-60 leading-relaxed max-w-md">
                争湃 HRSAAS 系统集成全周期员工信息管理、数字化考勤排班、高效审批流及精准数据大盘，并辅以本地自定义 AI 功能，全面激发组织活力。
              </p>
            </div>

            {/* Feature lists */}
            <div className="grid grid-cols-2 gap-4 pt-4">
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs flex items-start gap-3">
                <div className="mt-0.5 p-1 rounded-md bg-orange-500/15 text-orange-400">
                  <Check size={14} />
                </div>
                <div>
                  <h4 className="text-xs font-bold">全模块覆盖</h4>
                  <p className="text-[10px] opacity-50 mt-0.5">人事、考勤、薪资一网打尽</p>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs flex items-start gap-3">
                <div className="mt-0.5 p-1 rounded-md bg-blue-500/15 text-blue-400">
                  <Check size={14} />
                </div>
                <div>
                  <h4 className="text-xs font-bold">自定义 AI 能力</h4>
                  <p className="text-[10px] opacity-50 mt-0.5">智能问答与流失风险预测</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="flex justify-between items-center text-xs opacity-55 relative z-10">
          <p>© 2026 争湃 SaaS HR. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:underline">隐私条款</a>
            <a href="#" className="hover:underline">使用须知</a>
          </div>
        </div>
      </div>

      {/* Right Column: Clean, Elegant Login Form */}
      <div className="w-full md:w-1/2 lg:w-2/5 flex flex-col justify-center items-center p-8 md:p-12 relative">
        <div className="w-full max-w-sm space-y-8">
          
          {/* Header */}
          <div className="space-y-2">
            <h3 className={`text-2xl font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              欢迎登录
            </h3>
            <p className="text-xs opacity-60">请使用企业分配的管理员账户或普通员工账号登录</p>
          </div>

          {/* Error Message */}
          {error && (
            <div
              className={`p-3.5 rounded-xl text-xs border animate-shake ${
                darkMode
                  ? 'bg-red-950/30 border-red-900/50 text-red-400'
                  : 'bg-red-50 border-red-200 text-red-600'
              }`}
            >
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold opacity-75">用户名</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-400">
                  <User size={16} />
                </span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="请输入您的账号"
                  className={`w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border focus:outline-none focus:ring-2 transition-all ${
                    darkMode
                      ? 'bg-zinc-900 border-zinc-800 focus:border-orange-500 focus:ring-orange-500/20 text-white'
                      : 'bg-white border-slate-200 focus:border-blue-700 focus:ring-blue-700/20 text-slate-800'
                  }`}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold opacity-75">密码</label>
                <a
                  href="#"
                  onClick={() => alert('请联系公司 HR 部门管理员重置密码')}
                  className={`text-xs hover:underline flex items-center gap-1 ${
                    darkMode ? 'text-orange-400 hover:text-orange-300' : 'text-blue-700 hover:text-blue-800'
                  }`}
                >
                  <HelpCircle size={12} />
                  忘记密码?
                </a>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-400">
                  <Lock size={16} />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入您的密码"
                  className={`w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border focus:outline-none focus:ring-2 transition-all ${
                    darkMode
                      ? 'bg-zinc-900 border-zinc-800 focus:border-orange-500 focus:ring-orange-500/20 text-white'
                      : 'bg-white border-slate-200 focus:border-blue-700 focus:ring-blue-700/20 text-slate-800'
                  }`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-zinc-400 hover:text-zinc-200"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Remember Me checkbox */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer select-none opacity-85">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className={`rounded focus:ring-0 border transition-all ${
                    darkMode 
                      ? 'accent-orange-500 border-zinc-700 bg-zinc-900' 
                      : 'accent-blue-700 border-slate-300 bg-white'
                  }`}
                />
                <span>记住我</span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-2.5 rounded-xl font-bold text-sm text-white shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all duration-300 ${
                darkMode
                  ? 'bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 active:scale-98 shadow-orange-500/10'
                  : 'bg-gradient-to-r from-blue-700 to-indigo-800 hover:from-blue-800 hover:to-indigo-900 active:scale-98 shadow-blue-500/10'
              } ${loading ? 'opacity-80 cursor-not-allowed' : ''}`}
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  安全认证中...
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  安全登录
                </>
              )}
            </button>
          </form>

          {/* Bottom account info details */}
          <div
            className={`p-4 rounded-xl border text-xs leading-relaxed space-y-1.5 opacity-80 transition-all ${
              darkMode
                ? 'bg-zinc-900/40 border-zinc-800 text-zinc-400'
                : 'bg-slate-100/50 border-slate-200 text-slate-600'
            }`}
          >
            <p className="font-bold flex items-center gap-1">
              <span className={`w-1.5 h-1.5 rounded-full ${darkMode ? 'bg-orange-500' : 'bg-blue-700'}`} />
              演示系统凭据：
            </p>
            <div className="grid grid-cols-2 gap-x-2 font-mono text-[11px]">
              <div>用户名: <span className="font-bold">admin</span></div>
              <div>密码: <span className="font-bold">Admin@123456</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
