import React, { useState, useEffect } from 'react';
import { Clock, Navigation, MapPin, CheckCircle, Plus, AlertCircle, CalendarDays, Fingerprint, Sparkles } from 'lucide-react';
import { AttendanceRecord, Employee, LeaveRequest } from '../types';
import AttendanceCalendar from './AttendanceCalendar';

interface AttendanceProps {
  attendance: AttendanceRecord[];
  employees: Employee[];
  leaveRequests: LeaveRequest[];
  onAddAttendance: (att: Partial<AttendanceRecord>) => void;
  onUpdateAttendance: (id: string, att: Partial<AttendanceRecord>) => void;
  onAddLeaveRequest: (dto: { employeeId: string; leaveType: string; startDate: string; endDate: string; reason: string }) => void;
  onApproveLeaveRequest: (id: string, approved: boolean) => void;
  darkMode: boolean;
  token?: string;
}

export default function AttendanceModule({
  attendance,
  employees,
  leaveRequests,
  onAddAttendance,
  onUpdateAttendance,
  onAddLeaveRequest,
  onApproveLeaveRequest,
  darkMode,
  token
}: AttendanceProps) {
  const [subTab, setSubTab] = useState<'punch' | 'shifts' | 'leaves' | 'overtime' | 'businessTrip' | 'abnormal'>('punch');
  const [selectedPunchEmp, setSelectedPunchEmp] = useState('emp-2');
  
  // Custom toast status notification to bypass native window.alert in sandbox iframe
  const [clockStatusMsg, setClockStatusMsg] = useState<string | null>(null);

  // Leave request form states
  const [formEmployeeId, setFormEmployeeId] = useState('');
  const [formLeaveType, setFormLeaveType] = useState('ANNUAL');
  const [formStartDate, setFormStartDate] = useState('');
  const [formEndDate, setFormEndDate] = useState('');
  const [formReason, setFormReason] = useState('');

  // Overtime form states
  const [otEmployeeId, setOtEmployeeId] = useState('');
  const [otStartDate, setOtStartDate] = useState('');
  const [otEndDate, setOtEndDate] = useState('');
  const [otHours, setOtHours] = useState('8');
  const [otReason, setOtReason] = useState('');
  const [overtimeList, setOvertimeList] = useState<any[]>([]);

  // Business trip form states
  const [btEmployeeId, setBtEmployeeId] = useState('');
  const [btStartDate, setBtStartDate] = useState('');
  const [btEndDate, setBtEndDate] = useState('');
  const [btDestination, setBtDestination] = useState('');
  const [btPurpose, setBtPurpose] = useState('');
  const [businessTripList, setBusinessTripList] = useState<any[]>([]);

  // Abnormal attendance
  const [abnormalList, setAbnormalList] = useState<any[]>([]);

  // Fetch overtime, business trip, abnormal data
  const fetchAdditionalData = async () => {
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };
    try {
      const [otRes, btRes, abRes] = await Promise.all([
        fetch('/api/attendance/overtime', { headers }).then(r => r.json()),
        fetch('/api/attendance/business-trip', { headers }).then(r => r.json()),
        fetch('/api/attendance/abnormal', { headers }).then(r => r.json()),
      ]);
      if (otRes.code === 200) setOvertimeList(otRes.data || []);
      if (btRes.code === 200) setBusinessTripList(btRes.data || []);
      if (abRes.code === 200) setAbnormalList(abRes.data || []);
    } catch (e) {
      console.error('Error fetching attendance data:', e);
    }
  };

  useEffect(() => {
    fetchAdditionalData();
  }, [token]);

  const handleSubmitOvertime = async () => {
    if (!otEmployeeId || !otStartDate || !otEndDate) return;
    try {
      const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
      await fetch('/api/attendance/overtime', {
        method: 'POST', headers,
        body: JSON.stringify({
          employeeId: otEmployeeId,
          startDate: otStartDate,
          endDate: otEndDate,
          hours: parseFloat(otHours),
          reason: otReason
        })
      });
      setOtEmployeeId(''); setOtStartDate(''); setOtEndDate(''); setOtReason('');
      fetchAdditionalData();
      alert('加班申请已提交');
    } catch (e) {
      alert('提交失败');
    }
  };

  const handleSubmitBusinessTrip = async () => {
    if (!btEmployeeId || !btStartDate || !btEndDate || !btDestination) return;
    try {
      const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
      await fetch('/api/attendance/business-trip', {
        method: 'POST', headers,
        body: JSON.stringify({
          employeeId: btEmployeeId,
          startDate: btStartDate,
          endDate: btEndDate,
          destination: btDestination,
          purpose: btPurpose
        })
      });
      setBtEmployeeId(''); setBtStartDate(''); setBtEndDate(''); setBtDestination(''); setBtPurpose('');
      fetchAdditionalData();
      alert('出差申请已提交');
    } catch (e) {
      alert('提交失败');
    }
  };

  const handleApproveOvertime = async (id: string, approved: boolean) => {
    try {
      const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
      await fetch(`/api/attendance/overtime/${id}/approve`, {
        method: 'PUT', headers,
        body: JSON.stringify({ approved })
      });
      fetchAdditionalData();
    } catch (e) {
      alert('审批失败');
    }
  };

  const handleApproveBusinessTrip = async (id: string, approved: boolean) => {
    try {
      const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
      await fetch(`/api/attendance/business-trip/${id}/approve`, {
        method: 'PUT', headers,
        body: JSON.stringify({ approved })
      });
      fetchAdditionalData();
    } catch (e) {
      alert('审批失败');
    }
  };

  useEffect(() => {
    if (clockStatusMsg) {
      const timer = setTimeout(() => {
        setClockStatusMsg(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [clockStatusMsg]);
  
  // Quick Clock-in Simulation
  const handleClockIn = () => {
    const emp = employees.find(e => e.id === selectedPunchEmp);
    if (!emp) return;

    const todayStr = new Date().toISOString().split('T')[0];
    const timeStr = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });

    // Check if record exists for today
    const existing = attendance.find(a => a.employeeId === selectedPunchEmp && a.date === todayStr);

    if (existing) {
      // update check out
      onUpdateAttendance(existing.id, {
        clockOutTime: timeStr,
        status: 'normal'
      });
      setClockStatusMsg(`下班签退成功！「${emp.name}」已于 ${timeStr} 顺利签退。`);
    } else {
      // create check in
      onAddAttendance({
        employeeId: selectedPunchEmp,
        employeeName: emp.name,
        date: todayStr,
        clockInTime: timeStr,
        status: 'normal',
        latitude: 31.2304, // Mock Shanghai GPS
        longitude: 121.4737
      });
      setClockStatusMsg(`上班打卡成功！「${emp.name}」于 ${timeStr} 完成签到，GPS定位合法。`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Tab select */}
      <div className="flex justify-between items-center pb-2">
        <div>
          <h2 className={`text-lg font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-800'}`}>
            考勤与假期关系流转
          </h2>
          <p className="text-xs md:text-sm opacity-70 mt-1">打卡签到核实、GPS验证、加班/调休审核、组织排班核算。</p>
        </div>

        <div className={`p-1 rounded-lg flex gap-1 ${darkMode ? 'bg-zinc-900/60' : 'bg-slate-100'}`}>
          <button
            onClick={() => setSubTab('punch')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-semibold rounded-md transition-all ${
              subTab === 'punch'
                ? darkMode ? 'bg-zinc-800 text-orange-400 font-bold shadow' : 'bg-white text-[#002FA7] font-bold shadow'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Fingerprint className="w-3.5 h-3.5" />
            <span>日常虚拟打卡台</span>
          </button>
          <button
            onClick={() => setSubTab('shifts')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-semibold rounded-md transition-all ${
              subTab === 'shifts'
                ? darkMode ? 'bg-zinc-800 text-orange-400 font-bold shadow' : 'bg-white text-[#002FA7] font-bold shadow'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span>排班与工时排班</span>
          </button>
          <button
            onClick={() => setSubTab('leaves')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-semibold rounded-md transition-all ${
              subTab === 'leaves'
                ? darkMode ? 'bg-zinc-800 text-orange-400 font-bold shadow' : 'bg-white text-[#002FA7] font-bold shadow'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>请假/出差/异常考勤</span>
          </button>
        </div>
      </div>
      <div className="my-3" />

      {/* RENDER ACTIVE */}
      {subTab === 'punch' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Punch Simulation Hardware look */}
          <div className="space-y-4">
            {/* Success toast banner */}
            {clockStatusMsg && (
              <div className="p-3.5 rounded-xl text-xs flex items-start gap-2.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shadow-sm">
                <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-emerald-500" />
                <span className="font-semibold">{clockStatusMsg}</span>
              </div>
            )}

            <div className={`p-6 rounded-2xl text-center relative shadow-sm border ${
              darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-gradient-to-b from-blue-50/50 to-white border-slate-100'
            }`}>
              <div className="absolute top-4 right-4">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
              </div>

              <Clock className={`w-10 h-10 mx-auto mb-2 ${darkMode ? 'text-orange-400' : 'text-[#002FA7]'}`} />
              <h3 className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>GPS 考勤虚拟打卡机</h3>
              <p className="text-[11px] opacity-60 mt-1">
                选择下方员工并点击打卡按钮，即可模拟GPS在指定园区完成签到或签退。
              </p>

              {/* Selector */}
              <div className="mt-4 text-left">
                <label className="block text-[9px] opacity-50 mb-1">选择待打卡员工</label>
                <select
                  value={selectedPunchEmp}
                  onChange={(e) => setSelectedPunchEmp(e.target.value)}
                  className={`w-full text-xs p-2 rounded focus:outline-none border ${
                    darkMode ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-slate-50 border-slate-100 text-slate-800'
                  }`}
                >
                  {employees.filter(e => e.status !== 'inactive').map(e => (
                    <option key={e.id} value={e.id}>{e.name} ({e.positionTitle})</option>
                  ))}
                </select>
              </div>

              {/* GPS coordinates mock */}
              <div className="mt-4 p-3 rounded-lg bg-slate-100/50 dark:bg-zinc-950/40 text-[10px] text-left font-mono space-y-1 border dark:border-zinc-800 border-slate-100">
                <p className="flex justify-between"><span>园区定位:</span> <span>上海市黄浦区争湃科技园 4号楼</span></p>
                <p className="flex justify-between"><span>纬度偏差:</span> <span className="text-emerald-500 font-semibold">31.2304 ° N (合法)</span></p>
                <p className="flex justify-between"><span>经度偏差:</span> <span className="text-emerald-500 font-semibold">121.4737 ° E (合法)</span></p>
              </div>

              <button
                onClick={handleClockIn}
                className={`w-full mt-5 py-3 rounded-xl font-bold text-xs text-white shadow-md transition-all cursor-pointer ${
                  darkMode ? 'bg-orange-600 hover:bg-orange-700 shadow-orange-500/10' : 'bg-[#002FA7] hover:bg-[#002585] shadow-blue-500/10'
                }`}
              >
                立即点击 签到 / 签退
              </button>
            </div>
          </div>

          {/* New Interactive Calendar (Span 2) */}
          <div className="lg:col-span-2">
            <AttendanceCalendar
              attendance={attendance}
              employees={employees}
              selectedEmployeeId={selectedPunchEmp}
              onAddAttendance={onAddAttendance}
              onUpdateAttendance={onUpdateAttendance}
              darkMode={darkMode}
            />
          </div>
        </div>
      )}

      {subTab === 'shifts' && (
        <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
          <span className={`text-sm font-bold block pb-2 ${darkMode ? 'text-white' : 'text-slate-800'}`}>
            公司标准综合排班日历表 (7月份)
          </span>
          <div className="my-3" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-zinc-900/60">
              <h4 className="text-sm font-bold">常日班 (Office Shift)</h4>
              <p className="opacity-60 mt-1">作息标准: 09:00 至 18:00 (含午休1小时)。每周一至周五，弹性不超30分钟。</p>
              <span className="text-[9px] bg-blue-100 text-blue-700 px-1.5 py-0.2 rounded mt-2 inline-block">研发、行政、财务归属</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-zinc-900/60">
              <h4 className="text-sm font-bold">两班倒弹性班 (Flexible Shift)</h4>
              <p className="opacity-60 mt-1">作息标准: A班 08:00-17:00 / B班 13:00-22:00。每周对调一次，保证客服在线率。</p>
              <span className="text-[9px] bg-orange-100 text-orange-700 px-1.5 py-0.2 rounded mt-2 inline-block">客服及大客户支持团队</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-zinc-900/60">
              <h4 className="text-sm font-bold">销售不限时弹性外勤班 (Sales Outer)</h4>
              <p className="opacity-60 mt-1">作息标准: 无需每日到园区卡机打卡，采用企业微信定位考勤核销制度。</p>
              <span className="text-[9px] bg-purple-100 text-purple-700 px-1.5 py-0.2 rounded mt-2 inline-block">华东、华北销售团队专属</span>
            </div>
          </div>
        </div>
      )}

      {subTab === 'leaves' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Submit leave request form */}
          <div className={`p-5 rounded-xl shadow-xs border ${darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-100'}`}>
            <h3 className={`text-sm font-bold pb-4 border-b ${darkMode ? 'border-zinc-800 text-white' : 'border-slate-100 text-slate-800'}`}>
              发起请假/出差申请
            </h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!formEmployeeId) {
                  alert('请选择员工');
                  return;
                }
                onAddLeaveRequest({
                  employeeId: formEmployeeId,
                  leaveType: formLeaveType,
                  startDate: formStartDate || new Date().toISOString().split('T')[0],
                  endDate: formEndDate || new Date().toISOString().split('T')[0],
                  reason: formReason || '请假申请',
                });
                setFormReason('');
              }}
              className="space-y-4 mt-4 text-xs"
            >
              <div>
                <label className="block opacity-60 mb-1">申请人</label>
                <select
                  value={formEmployeeId}
                  onChange={(e) => setFormEmployeeId(e.target.value)}
                  className={`w-full p-2 rounded focus:outline-none border ${
                    darkMode ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-850'
                  }`}
                  required
                >
                  <option value="">-- 请选择员工 --</option>
                  {employees.filter(e => e.status !== 'inactive').map(e => (
                    <option key={e.id} value={e.id}>{e.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block opacity-60 mb-1">申请类型</label>
                <select
                  value={formLeaveType}
                  onChange={(e) => setFormLeaveType(e.target.value)}
                  className={`w-full p-2 rounded focus:outline-none border ${
                    darkMode ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-850'
                  }`}
                >
                  <option value="ANNUAL">年假 (Annual Leave)</option>
                  <option value="SICK">病假 (Sick Leave)</option>
                  <option value="PERSONAL">事假 (Personal Leave)</option>
                  <option value="MATERNITY">产假 (Maternity Leave)</option>
                  <option value="PATERNITY">陪产假 (Paternity Leave)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block opacity-60 mb-1">开始时间</label>
                  <input
                    type="date"
                    value={formStartDate}
                    onChange={(e) => setFormStartDate(e.target.value)}
                    className={`w-full p-2 rounded focus:outline-none border ${
                      darkMode ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-850'
                    }`}
                    required
                  />
                </div>
                <div>
                  <label className="block opacity-60 mb-1">结束时间</label>
                  <input
                    type="date"
                    value={formEndDate}
                    onChange={(e) => setFormEndDate(e.target.value)}
                    className={`w-full p-2 rounded focus:outline-none border ${
                      darkMode ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-850'
                    }`}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block opacity-60 mb-1">请假事由</label>
                <textarea
                  value={formReason}
                  onChange={(e) => setFormReason(e.target.value)}
                  placeholder="请输入请假原因或差旅说明"
                  rows={3}
                  className={`w-full p-2 rounded focus:outline-none border ${
                    darkMode ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-850'
                  }`}
                  required
                />
              </div>

              <button
                type="submit"
                className={`w-full py-2.5 rounded-xl font-bold text-white shadow-md cursor-pointer transition-all ${
                  darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-[#002FA7] hover:bg-[#002585]'
                }`}
              >
                发起申请
              </button>
            </form>
          </div>

          {/* Leave request list */}
          <div className={`lg:col-span-2 p-5 rounded-xl shadow-xs border ${darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-100'}`}>
            <h3 className={`text-sm font-bold pb-4 border-b ${darkMode ? 'border-zinc-800 text-white' : 'border-slate-100 text-slate-800'}`}>
              待审批流转记录 ({leaveRequests.length})
            </h3>
            
            <div className="space-y-3 mt-4 text-xs overflow-y-auto max-h-[400px]">
              {leaveRequests.length === 0 ? (
                <div className="text-center py-8 opacity-50">暂无请假或出差申请记录</div>
              ) : (
                leaveRequests.map((req) => {
                  const typeLabel =
                    req.leaveType === 'ANNUAL' ? '年假' :
                    req.leaveType === 'SICK' ? '病假' :
                    req.leaveType === 'PERSONAL' ? '事假' :
                    req.leaveType === 'MATERNITY' ? '产假' : '陪产假';
                  
                  return (
                    <div
                      key={req.id}
                      className={`p-3.5 rounded-xl flex justify-between items-start gap-4 border ${
                        darkMode ? 'bg-zinc-950/40 border-zinc-800' : 'bg-slate-50/60 border-slate-150'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className={`font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                            {req.employeeName}
                          </span>
                          <span className={`px-1.5 py-0.2 rounded text-[10px] ${
                            darkMode ? 'bg-zinc-800 text-orange-400' : 'bg-blue-50 text-blue-700'
                          }`}>
                            {typeLabel}
                          </span>
                        </div>
                        <p className="opacity-60 text-[10px]">
                          时段: {req.startDate} 至 {req.endDate} (共 {req.days} 天)
                        </p>
                        <p className="opacity-80 italic mt-1 font-mono">
                          " {req.reason || '无原因' } "
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        {req.status === 'PENDING' ? (
                          <>
                            <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded font-bold text-[10px]">
                              待签批
                            </span>
                            <div className="flex gap-1.5 mt-1">
                              <button
                                onClick={() => onApproveLeaveRequest(req.id, true)}
                                className="px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer text-[10px]"
                              >
                                批准
                              </button>
                              <button
                                onClick={() => onApproveLeaveRequest(req.id, false)}
                                className="px-2.5 py-1 rounded-md bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer text-[10px]"
                              >
                                驳回
                              </button>
                            </div>
                          </>
                        ) : req.status === 'APPROVED' ? (
                          <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded font-bold text-[10px]">
                            已批准
                          </span>
                        ) : (
                          <span className="bg-rose-100 text-rose-700 px-2 py-0.5 rounded font-bold text-[10px]">
                            已驳回
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
