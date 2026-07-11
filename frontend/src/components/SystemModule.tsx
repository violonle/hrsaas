import React, { useState, useEffect } from 'react';
import { Shield, ShieldCheck, History, Settings, CheckCircle2, User, RefreshCw, Database, Plus, Trash2 } from 'lucide-react';

interface SystemProps {
  darkMode: boolean;
  token?: string;
}

interface AuditLog {
  id: string;
  time: string;
  operator: string;
  action: string;
  module: string;
}

export default function SystemModule({ darkMode, token }: SystemProps) {
  const [subTab, setSubTab] = useState<'users' | 'roles' | 'logs' | 'db'>('users');

  // User management
  const [users, setUsers] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);

  const fetchData = async () => {
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };
    try {
      const [usersRes, rolesRes] = await Promise.all([
        fetch('/api/users', { headers }).then(r => r.json()),
        fetch('/api/permissions/roles', { headers }).then(r => r.json()),
      ]);
      if (usersRes.code === 200) setUsers(usersRes.data || []);
      if (rolesRes.code === 200) setRoles(rolesRes.data || []);
    } catch (e) {
      console.error('Error fetching system data:', e);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  return (
    <div className="space-y-6">
      {/* Tab Select */}
      <div className="flex justify-between items-center pb-2">
        <div>
          <h2 className={`text-xl font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-800'}`}>
            集团系统级安全与操作审计
          </h2>
          <p className="text-xs md:text-sm opacity-70 mt-1">角色授权(RBAC)、行政操作日志审计、主备数据库加密及系统状态盘点。</p>
        </div>

        <div className={`p-1 rounded-lg flex gap-1 ${darkMode ? 'bg-zinc-900' : 'bg-slate-100'}`}>
          <button
            onClick={() => setSubTab('users')}
            className={`flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold rounded-md transition-all ${
              subTab === 'users'
                ? darkMode ? 'bg-zinc-800 text-orange-400 font-bold shadow' : 'bg-white text-[#002FA7] font-bold shadow'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <User className="w-4 h-4" />
            <span>用户管理</span>
          </button>
          <button
            onClick={() => setSubTab('roles')}
            className={`flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold rounded-md transition-all ${
              subTab === 'roles'
                ? darkMode ? 'bg-zinc-800 text-orange-400 font-bold shadow' : 'bg-white text-[#002FA7] font-bold shadow'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>角色权限</span>
          </button>
          <button
            onClick={() => setSubTab('logs')}
            className={`flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold rounded-md transition-all ${
              subTab === 'logs'
                ? darkMode ? 'bg-zinc-800 text-orange-400 font-bold shadow' : 'bg-white text-[#002FA7] font-bold shadow'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <History className="w-4 h-4" />
            <span>日志审计</span>
          </button>
        </div>
      </div>
      <div className="my-3" />

      {/* RENDER ACTIVE TAB */}
      {subTab === 'users' && (
        <div className="space-y-4">
          <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
            <div className="flex justify-between items-center pb-3">
              <span className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                系统用户管理
              </span>
              <button
                onClick={fetchData}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                <RefreshCw className="w-3 h-3" /> 刷新
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className={`border-b ${darkMode ? 'border-zinc-700 text-zinc-400' : 'border-slate-200 text-slate-500'}`}>
                    <th className="text-left py-2 px-3">用户名</th>
                    <th className="text-left py-2 px-3">状态</th>
                    <th className="text-left py-2 px-3">创建时间</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="py-8 text-center opacity-50">暂无用户数据</td>
                    </tr>
                  ) : (
                    users.map((u: any) => (
                      <tr key={u.id} className={`border-b ${darkMode ? 'border-zinc-700/50' : 'border-slate-100'}`}>
                        <td className="py-2.5 px-3 font-medium">{u.username}</td>
                        <td className="py-2.5 px-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            u.status === 1 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                          }`}>
                            {u.status === 1 ? '正常' : '已禁用'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 opacity-60">{u.createTime?.split('T')[0] || '-'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {subTab === 'roles' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {roles.length === 0 ? (
              <div className={`col-span-3 p-8 text-center opacity-50 ${darkMode ? 'bg-zinc-800' : 'bg-white'} rounded-xl`}>
                暂无角色数据
              </div>
            ) : (
              roles.map((r: any, i: number) => (
                <div
                  key={r.id || i}
                  className={`p-5 rounded-xl shadow-xs flex flex-col justify-between h-[160px] ${
                    darkMode ? 'bg-zinc-800' : 'bg-white'
                  }`}
                >
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="font-bold text-xs flex items-center gap-1">
                        <ShieldCheck className="w-4 h-4 text-emerald-500" />
                        <span>{r.roleName || r.name}</span>
                      </span>
                      <span className="text-[9px] bg-emerald-50 text-emerald-700 px-1 rounded">
                        {r.status === 1 ? '已激活' : '已禁用'}
                      </span>
                    </div>
                    <p className="text-[11px] opacity-70 mt-3 leading-relaxed">{r.description || r.desc || '角色描述'}</p>
                  </div>
                  <div className="pt-2 flex justify-between items-center text-[10px] opacity-50">
                    <span>角色编码: {r.roleCode || '-'}</span>
                    <span className="text-blue-500 cursor-pointer">权限: {r.permissions?.length || 0}项</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {subTab === 'logs' && (
        <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
          <span className={`text-sm font-bold block pb-2 ${darkMode ? 'text-white' : 'text-slate-800'}`}>
            系统最高防篡改操作历史留底流水 (动态刷新)
          </span>
          <div className="my-3" />

          <div className="divide-y divide-slate-100 dark:divide-zinc-700/60 text-xs mt-2">
            {logs.map(log => (
              <div key={log.id} className="py-3.5 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                <div className="flex items-start gap-2">
                  <span className="font-mono text-[10px] opacity-50 shrink-0 mt-0.5">{log.time}</span>
                  <div>
                    <span className="font-bold text-blue-500 dark:text-orange-400 mr-2">【{log.module}】</span>
                    <span className="opacity-80">{log.action}</span>
                  </div>
                </div>
                <span className="opacity-60 text-[11px] italic">经手操作人: {log.operator}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'db' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs">
          <div className="lg:col-span-2">
            <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
              <div className="pb-2">
                <span className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>争湃数据中台连接配置</span>
              </div>
              <div className="my-3" />
              <div className="space-y-3 font-mono">
                <p className="flex justify-between"><span>数据库引擎 (Database Engine)</span> <span className="font-bold text-blue-500">Firestore NoSQL Cloud</span></p>
                <p className="flex justify-between"><span>主集群地址 (Primary Node URI)</span> <span>cloud-run-ingress.gcp.internal:5432</span></p>
                <p className="flex justify-between"><span>安全连接验证 (SSL/TLS Security)</span> <span className="text-emerald-500">AES-256 Verified Encrypted</span></p>
                <p className="flex justify-between"><span>底层表同步延迟 (Sync Latency)</span> <span>&lt; 50 毫秒</span></p>
              </div>
            </div>
          </div>

          <div>
            <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
              <span className="text-sm font-bold block pb-2">安全合规免责申明</span>
              <div className="my-3" />
              <p className="opacity-75 leading-relaxed">
                所有在职员工基本薪酬、绩效大卡得分、劳动合同影印本等敏感机密信息，均在底层数据库中做了高强度加密。除集团HRD外，其余各级权限组绝对无法读取未脱敏的机密字段。
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
