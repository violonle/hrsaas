import React, { useState } from 'react';
import { motion } from 'motion/react';
import { BrainCircuit, Sparkles, Send, Loader2, Users, AlertTriangle, ShieldCheck, Heart } from 'lucide-react';
import { Employee } from '../types';

interface AIAssistantProps {
  employees: Employee[];
  darkMode: boolean;
  token?: string;
}

interface ChatMessage {
  sender: 'user' | 'ai';
  text: string;
}

export default function AIAssistant({ employees, darkMode, token }: AIAssistantProps) {
  const [subTab, setSubTab] = useState<'chat' | 'turnover'>('chat');

  // General Chat States
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { sender: 'ai', text: '您好！我是争湃HR大模型助手。我可以为您分析简历匹配度、撰写关键岗位绩效指标、测算员工流失风险，或解答劳动合同法规。今天有什么可以帮您的？' }
  ]);
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Turnover Predictor States
  const [selectedEmpId, setSelectedEmpId] = useState('emp-1');
  const [turnoverReport, setTurnoverReport] = useState('');
  const [isPredicting, setIsPredicting] = useState(false);

  // Handle General HR Chat - 支持多轮对话
  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput;
    setChatMessages(prev => [...prev, { sender: 'user', text: userMsg }]);
    setChatInput('');
    setIsChatLoading(true);

    try {
      // 构建对话历史
      const history = chatMessages.map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'model',
        content: msg.text
      }));

      // 使用multiTurnChat API支持多轮对话
      const response = await fetch('/api/ai/chat/session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          history,
          message: userMsg
        })
      });

      const data = await response.json();
      if (data.answer) {
        setChatMessages(prev => [...prev, { sender: 'ai', text: data.answer }]);
      } else {
        setChatMessages(prev => [...prev, { sender: 'ai', text: `AI 响应失败` }]);
      }
    } catch (err: any) {
      setChatMessages(prev => [
        ...prev,
        { sender: 'ai', text: '连接AI服务失败。请确认后端已启动并配置了有效的 GEMINI_API_KEY。' }
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Handle Turnover Risk Predictor
  const handlePredictTurnover = async () => {
    const emp = employees.find(e => e.id === selectedEmpId);
    if (!emp) return;

    setIsPredicting(true);
    setTurnoverReport('争湃AI大数据引擎正在抽取该员工的全部生命周期履历大卡（含考勤卡、季度考核绩效、核薪比例、岗位停留时间等），并对比同行业流失分布曲线中，请稍候...');

    try {
      const response = await fetch('/api/ai/predict-turnover', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          employeeId: emp.id
        })
      });

      const data = await response.json();
      if (data.result) {
        setTurnoverReport(data.result);
      } else {
        setTurnoverReport(`AI 分析失败: ${data.message}`);
      }
    } catch (err) {
      setTurnoverReport('连接至大模型服务器发生异常。请检查您的互联网连接，并确保后端服务上注入了正确的 GEMINI_API_KEY。');
    } finally {
      setIsPredicting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Tab select */}
      <div className="flex justify-between items-center pb-2">
        <div>
          <h2 className={`text-base font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-800'}`}>
            争湃 AI 智能 HR 大模型中枢
          </h2>
          <p className="text-[11px] opacity-60">结合实时在线的 Gemini 3.5 旗舰模型，进行全场景的人才价值分析与辅导规划。</p>
        </div>

        <div className={`p-1 rounded-lg border flex gap-1 ${darkMode ? 'bg-zinc-900 border-zinc-700/50' : 'bg-slate-100 border-slate-200/60'}`}>
          <button
            onClick={() => setSubTab('chat')}
            className={`flex items-center gap-1 px-3.5 py-1 text-xs font-semibold rounded-md transition-all ${
              subTab === 'chat'
                ? darkMode ? 'bg-zinc-800 text-orange-400 font-semibold shadow' : 'bg-white text-[#002FA7] font-semibold shadow'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <BrainCircuit className="w-3.5 h-3.5" />
            <span>HR 智能大脑问答</span>
          </button>
          <button
            onClick={() => setSubTab('turnover')}
            className={`flex items-center gap-1 px-3.5 py-1 text-xs font-semibold rounded-md transition-all ${
              subTab === 'turnover'
                ? darkMode ? 'bg-zinc-800 text-orange-400 font-semibold shadow' : 'bg-white text-[#002FA7] font-semibold shadow'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>AI 大厂离职流失预测</span>
          </button>
        </div>
      </div>
      <div className="my-3" />

      {/* RENDER VIEW */}

      {/* 14.1 智能问答 */}
      {subTab === 'chat' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Chat main area (Span 3) */}
          <div className="lg:col-span-3 flex flex-col justify-between h-[520px] rounded-xl relative overflow-hidden bg-slate-50/20 dark:bg-zinc-900/10">
            {/* Header branding info */}
            <div className="p-3 bg-white dark:bg-zinc-900 flex items-center justify-between text-xs">
              <span className="font-bold flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-purple-500 animate-pulse" />
                <span>与 争湃 AI 大模型助手 对话中</span>
              </span>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 font-mono">
                Gemini 3.5-flash
              </span>
            </div>
            <div className="my-2" />

            {/* Message window */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4 max-h-[400px]">
              {chatMessages.map((msg, idx) => {
                const isAI = msg.sender === 'ai';
                return (
                  <div key={idx} className={`flex ${isAI ? 'justify-start' : 'justify-end'}`}>
                    <div className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed whitespace-pre-line ${
                      isAI
                        ? darkMode
                          ? 'bg-zinc-800 text-zinc-100 shadow-xs'
                          : 'bg-white text-slate-800 shadow-xs'
                        : darkMode
                          ? 'bg-orange-600 text-white'
                          : 'bg-[#002FA7] text-white'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                );
              })}

              {isChatLoading && (
                <div className="flex justify-start">
                  <div className={`max-w-[85%] rounded-2xl p-4 text-xs flex items-center gap-2 ${
                    darkMode ? 'bg-zinc-800 text-zinc-300' : 'bg-slate-100 text-slate-600'
                  }`}>
                    <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                    <span>大模型正在思考更具策略性的答复方案，请稍候...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Input form */}
            <div className="h-0.5 w-full bg-slate-100/30 dark:bg-zinc-800/20" />
            <form onSubmit={handleSendChat} className="p-3 bg-white dark:bg-zinc-900 flex gap-2">
              <input
                type="text"
                required
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="在此输入您的HR管理业务问题，例如：如何撰写一个高级前端的KPI？如何规避试用期不符合录用条件的法律风险？"
                className={`flex-1 text-xs p-2.5 rounded-lg border focus:outline-none transition-all ${
                  darkMode ? 'bg-zinc-800 border-zinc-700/50 text-white focus:border-orange-500' : 'bg-white border-slate-200/60 text-slate-800 focus:border-blue-600'
                }`}
              />
              <motion.button
                type="submit"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                className={`p-2.5 rounded-lg text-white font-bold cursor-pointer transition-all ${
                  darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-[#002FA7] hover:bg-[#002585]'
                }`}
              >
                <Send className="w-4 h-4" />
              </motion.button>
            </form>
          </div>

          {/* Prompt Suggestions (Span 1) */}
          <div className="space-y-4">
            <div className={`p-4 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
              <h4 className="text-xs font-bold pb-2">大模型对话快捷指令</h4>
              <div className="my-3" />
              <div className="space-y-2 text-xs">
                {[
                  '为资深Java开发岗拟定3条季度KPI指标',
                  '简述员工试用期延期的合规通知书要点',
                  '分析初创科技团队如何做股权期权绑定激励',
                  '出勤率低、经常迟到该如何做绩效面谈？'
                ].map((p, i) => (
                  <button
                    key={i}
                    onClick={() => setChatInput(p)}
                    className={`w-full text-left p-2 rounded text-[11px] border text-slate-600 dark:text-zinc-300 transition-all ${
                      darkMode ? 'border-zinc-700/40 bg-zinc-900/30 hover:border-zinc-500' : 'border-slate-200/50 bg-slate-50 hover:bg-slate-100'
                    }`}
                  >
                    {p} ➔
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 14.3 离职预测 */}
      {subTab === 'turnover' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Executive left side panel */}
          <div className="space-y-4">
            <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
              <span className="text-xs font-bold pb-2 flex items-center gap-1 text-slate-700 dark:text-zinc-300">
                <Users className="w-4 h-4 text-rose-500" />
                <span>选择预测目标员工大卡</span>
              </span>
              <div className="my-3" />

              <div className="text-xs space-y-4">
                <div>
                  <label className="block text-[10px] opacity-60 mb-1">选拔待诊断员工</label>
                  <select
                    value={selectedEmpId}
                    onChange={(e) => {
                      setSelectedEmpId(e.target.value);
                      setTurnoverReport('');
                    }}
                    className={`w-full p-2.5 rounded border focus:outline-none ${
                      darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-800'
                    }`}
                  >
                    {employees.filter(e => e.status !== 'inactive').map(e => (
                      <option key={e.id} value={e.id}>{e.name} (底薪: {e.baseSalary.toLocaleString()}元 | 职级: {e.gradeLevel})</option>
                    ))}
                  </select>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-zinc-900/40 text-[11px] leading-relaxed space-y-1">
                  <p>● <b>核定基薪带宽:</b> ￥{(employees.find(e => e.id === selectedEmpId)?.baseSalary || 0).toLocaleString()} 元</p>
                  <p>● <b>在司工龄时长:</b> 2026年3月至今（试用期考核内）</p>
                  <p>● <b>所属用人科室:</b> {employees.find(e => e.id === selectedEmpId)?.departmentName}</p>
                </div>

                <button
                  onClick={handlePredictTurnover}
                  disabled={isPredicting}
                  className={`w-full py-2.5 rounded-lg text-xs font-bold text-white shadow-md transition-all flex items-center justify-center gap-1.5 ${
                    darkMode ? 'bg-rose-600 hover:bg-rose-700' : 'bg-[#002FA7] hover:bg-[#002585]'
                  }`}
                >
                  {isPredicting ? <Loader2 className="w-4 h-4 animate-spin" /> : <BrainCircuit className="w-4 h-4" />}
                  <span>一键启动大模型离职风险诊断</span>
                </button>
              </div>
            </div>
          </div>

          {/* AI Output Result Terminal Panel (Span 2) */}
          <div className="lg:col-span-2">
            <div className={`p-6 rounded-xl shadow-xs flex flex-col justify-between min-h-[380px] ${
              darkMode ? 'bg-zinc-800' : 'bg-white'
            }`}>
              <div>
                <div className="pb-2 flex justify-between items-center text-xs font-bold">
                  <span className="flex items-center gap-1.5 text-rose-500">
                    <AlertTriangle className="w-4 h-4" />
                    <span>大模型离职风险评估审计报告</span>
                  </span>
                  <span className="text-[10px] bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-mono">
                    PROACTIVE RETENTION
                  </span>
                </div>
                <div className="my-3" />

                <div className="mt-4 text-xs font-mono whitespace-pre-line leading-relaxed opacity-95 max-h-[350px] overflow-y-auto">
                  {turnoverReport ? turnoverReport : "请在左侧选择需要盘点评估其流失意向的骨干员工，并点击【一键启动大模型离职风险诊断】。系统将自动调取大模型，通过科学的情感、 tenure 周期和加给比例公式，给出极高学术水准的离职成因诊断与留人方案！"}
                </div>
              </div>

              {isPredicting && (
                <div className="flex items-center gap-2 justify-center py-4 text-xs text-rose-500 font-semibold">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>正在深度扫描匹配并评估，预计耗时2~3秒...</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
