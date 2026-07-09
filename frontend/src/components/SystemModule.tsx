import React, { useState } from 'react';
import { Shield, ShieldCheck, History, Settings, CheckCircle2, User, RefreshCw, Database } from 'lucide-react';

interface SystemProps {
  darkMode: boolean;
}

interface AuditLog {
  id: string;
  time: string;
  operator: string;
  action: string;
  module: string;
}

export default function SystemModule({ darkMode }: SystemProps) {
  const [subTab, setSubTab] = useState<'roles' | 'logs' | 'db'>('roles');

  // Role permissions mock mapping
  const [roles, setRoles] = useState([
    { name: '集团HR总监 (Super HRD)', desc: '拥有系统所有14个模块的完整录入、重写、银企发放套算与终审删改权限。', active: true },
    { name: '部门用人经理 (Line Manager)', desc: '仅可查看归属用人科室的员工大卡、提报本部门HC需求及审批本部门转正评语。', active: true },
    { name: '普通员工 (Self Service Employee)', desc: '仅拥有登录员工自助服务Portal、打卡签到、查看个人工资单和电子合同的权限。', active: true }
  ]);

  // Operational Audit Logs
  const [logs, setLogs] = useState<AuditLog[]>([
    { id: 'log-1', time: '2026-07-07 10:24:12', operator: '王舒雅 (HRBP)', action: '执行了新入职员工【张傲天】档案新建录入', module: '人事档案管理' },
    { id: 'log-2', time: '2026-07-07 10:25:01', operator: '王舒雅 (HRBP)', action: '对资深研发工程师【刘卓越】执行了调岗晋升及核增底薪操作', module: '调岗晋升模块' },
    { id: 'log-3', time: '2026-07-07 10:25:35', operator: '系统管理员 (SYSTEM)', action: '一键自动算得7月份全司工资薪酬草稿报表', module: '薪酬核算引擎' },
    { id: 'log-4', time: '2026-07-07 10:26:10', operator: '徐建华 (CEO)', action: '银企直连一键发放7月份全员工资单', module: '薪酬发放审计' }
  ]);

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
            onClick={() => setSubTab('roles')}
            className={`flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold rounded-md transition-all ${
              subTab === 'roles'
                ? darkMode ? 'bg-zinc-800 text-orange-400 font-bold shadow' : 'bg-white text-[#002FA7] font-bold shadow'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>RBAC角色特权</span>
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
            <span>日志安全审计</span>
          </button>
          <button
            onClick={() => setSubTab('db')}
            className={`flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold rounded-md transition-all ${
              subTab === 'db'
                ? darkMode ? 'bg-zinc-800 text-orange-400 font-bold shadow' : 'bg-white text-[#002FA7] font-bold shadow'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>后端数据库连接</span>
          </button>
        </div>
      </div>
      <div className="my-3" />

      {/* RENDER ACTIVE TAB */}
      {subTab === 'roles' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {roles.map((r, i) => (
              <div
                key={i}
                className={`p-5 rounded-xl shadow-xs flex flex-col justify-between h-[160px] ${
                  darkMode ? 'bg-zinc-800' : 'bg-white'
                }`}
              >
                <div>
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-xs flex items-center gap-1">
                      <ShieldCheck className="w-4 h-4 text-emerald-500" />
                      <span>{r.name}</span>
                    </span>
                    <span className="text-[9px] bg-emerald-50 text-emerald-700 px-1 rounded">
                      已激活
                    </span>
                  </div>
                  <p className="text-[11px] opacity-70 mt-3 leading-relaxed">{r.desc}</p>
                </div>
                <div className="pt-2 flex justify-between items-center text-[10px] opacity-50">
                  <span>允许自选关怀: 是</span>
                  <span className="text-blue-500 cursor-pointer">配置具体细项 ➔</span>
                </div>
              </div>
            ))}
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
