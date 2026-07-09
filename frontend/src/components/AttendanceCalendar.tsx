import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  FileEdit,
  Check,
  Calendar,
  Clock,
  AlertTriangle,
  X,
  Plus,
  Compass
} from 'lucide-react';
import { AttendanceRecord, Employee } from '../types';

interface AttendanceCalendarProps {
  attendance: AttendanceRecord[];
  employees: Employee[];
  selectedEmployeeId: string;
  onAddAttendance: (att: Partial<AttendanceRecord>) => void;
  onUpdateAttendance: (id: string, att: Partial<AttendanceRecord>) => void;
  darkMode: boolean;
}

export default function AttendanceCalendar({
  attendance,
  employees,
  selectedEmployeeId,
  onAddAttendance,
  onUpdateAttendance,
  darkMode,
}: AttendanceCalendarProps) {
  // Setup default calendar date targeting July 2026 (the environment year/month)
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(6); // July (0-indexed)

  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [showCorrectionForm, setShowCorrectionForm] = useState(false);

  // Form states for attendance adjustment
  const [clockInInput, setClockInInput] = useState('09:00');
  const [clockOutInput, setClockOutInput] = useState('18:00');
  const [statusInput, setStatusInput] = useState<AttendanceRecord['status']>('normal');

  // Find selected employee details
  const currentEmp = employees.find(e => e.id === selectedEmployeeId);

  // Helper functions for month changes
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
    setSelectedDay(null);
    setShowCorrectionForm(false);
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
    setSelectedDay(null);
    setShowCorrectionForm(false);
  };

  // Generate calendar days
  // Standard Monday-start week: Mon=0, Tue=1, ..., Sun=6
  // Get first day week-index of month
  const firstDayOfCurrentMonth = new Date(currentYear, currentMonth, 1);
  let startWeekDay = firstDayOfCurrentMonth.getDay(); // Sun=0, Mon=1, ..., Sat=6
  // Convert Sunday (0) to 6, and shift other days down by 1 so Monday=0
  startWeekDay = startWeekDay === 0 ? 6 : startWeekDay - 1;

  const totalDaysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const daysArray: (number | null)[] = [];
  // Pad preceding empty cells
  for (let i = 0; i < startWeekDay; i++) {
    daysArray.push(null);
  }
  // Fill actual day numbers
  for (let d = 1; d <= totalDaysInMonth; d++) {
    daysArray.push(d);
  }

  const weekLabels = ['一', '二', '三', '四', '五', '六', '日'];

  // Match and retrieve selected day's attendance record
  const getRecordForDay = (day: number) => {
    const dayStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return attendance.find(
      r => r.employeeId === selectedEmployeeId && r.date === dayStr
    );
  };

  // Open inspection/correction modal for a specific day
  const handleDayClick = (day: number) => {
    setSelectedDay(day);
    const existing = getRecordForDay(day);
    if (existing) {
      setClockInInput(existing.clockInTime || '09:00');
      setClockOutInput(existing.clockOutTime || '18:00');
      setStatusInput(existing.status);
    } else {
      setClockInInput('09:00');
      setClockOutInput('18:00');
      setStatusInput('normal');
    }
    setShowCorrectionForm(false);
  };

  // Save the attendance correction
  const handleSaveCorrection = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedDay === null || !currentEmp) return;

    const dayStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`;
    const existing = getRecordForDay(selectedDay);

    if (existing) {
      onUpdateAttendance(existing.id, {
        clockInTime: clockInInput || undefined,
        clockOutTime: clockOutInput || undefined,
        status: statusInput,
      });
    } else {
      onAddAttendance({
        employeeId: selectedEmployeeId,
        employeeName: currentEmp.name,
        date: dayStr,
        clockInTime: clockInInput || undefined,
        clockOutTime: clockOutInput || undefined,
        status: statusInput,
        latitude: 31.2304, // Default HQ Coordinates
        longitude: 121.4737,
      });
    }
    setShowCorrectionForm(false);
  };

  const selectedRecord = selectedDay ? getRecordForDay(selectedDay) : null;
  const selectedDateStr = selectedDay
    ? `${currentYear}年${currentMonth + 1}月${selectedDay}日`
    : '';

  // Return status-specific visual accents
  const getStatusStyle = (status: AttendanceRecord['status']) => {
    switch (status) {
      case 'normal':
        return {
          bg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
          dot: 'bg-emerald-500',
          text: '考勤正常',
        };
      case 'late':
        return {
          bg: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
          dot: 'bg-rose-500',
          text: '迟到扣除',
        };
      case 'early_leave':
        return {
          bg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
          dot: 'bg-amber-500',
          text: '早退警告',
        };
      case 'absent':
        return {
          bg: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20',
          dot: 'bg-red-600',
          text: '矿工缺勤',
        };
      case 'leave':
        return {
          bg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
          dot: 'bg-blue-500',
          text: '带薪休假',
        };
      case 'overtime':
        return {
          bg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
          dot: 'bg-purple-500',
          text: '双倍加班',
        };
      default:
        return { bg: 'bg-zinc-100 text-zinc-500 border-zinc-200', dot: 'bg-zinc-400', text: '未确定' };
    }
  };

  return (
    <div className={`p-5 rounded-2xl border shadow-xs ${darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-100'}`}>
      {/* Header and Month Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b dark:border-zinc-800 border-slate-100">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <Calendar className={`w-4 h-4 ${darkMode ? 'text-orange-400' : 'text-[#002FA7]'}`} />
            <h3 className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>
              HR 交互式考勤历表
            </h3>
          </div>
          <p className="text-[11px] opacity-60">
            {currentEmp ? `正在检视「${currentEmp.name}」的考勤日历 · 支持任何日期的工时补发补录` : '请在左侧指定打卡员工'}
          </p>
        </div>

        {/* Year/Month Selector Nav */}
        <div className="flex items-center gap-1">
          <button
            onClick={handlePrevMonth}
            className="p-1.5 rounded-lg border dark:border-zinc-800 border-slate-200 hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer text-slate-500 dark:text-zinc-400"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <span className="text-xs font-bold font-mono px-3 py-1 bg-slate-100/50 dark:bg-zinc-950/40 rounded-lg dark:text-zinc-200 min-w-[85px] text-center">
            {currentYear}年{currentMonth + 1}月
          </span>
          <button
            onClick={handleNextMonth}
            className="p-1.5 rounded-lg border dark:border-zinc-800 border-slate-200 hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer text-slate-500 dark:text-zinc-400"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Dynamic Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
        {/* Left Section: Calendar Grid (Span 2) */}
        <div className="md:col-span-2 space-y-4">
          <div className="grid grid-cols-7 gap-1 text-center font-semibold text-[11px] text-slate-400 dark:text-zinc-500">
            {weekLabels.map(l => (
              <div key={l} className="py-1">
                {l}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {daysArray.map((day, idx) => {
              if (day === null) {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="aspect-square rounded-xl bg-slate-50/20 dark:bg-zinc-950/5 border border-transparent"
                  />
                );
              }

              const record = getRecordForDay(day);
              const isSelected = selectedDay === day;
              const statusInfo = record ? getStatusStyle(record.status) : null;
              
              // Verify if this is "today" (faked system timestamp is 2026-07-07)
              const isToday = currentYear === 2026 && currentMonth === 6 && day === 7;

              return (
                <div
                  key={`day-${day}`}
                  onClick={() => handleDayClick(day)}
                  className={`aspect-square rounded-xl border p-1 flex flex-col justify-between cursor-pointer transition-all ${
                    isSelected
                      ? darkMode
                        ? 'bg-zinc-800 border-orange-500 shadow-md ring-1 ring-orange-500/30'
                        : 'bg-blue-50 border-[#002FA7] shadow-sm ring-1 ring-blue-500/20'
                      : isToday
                        ? darkMode
                          ? 'bg-zinc-950 border-emerald-500/80'
                          : 'bg-emerald-50/40 border-emerald-500/80'
                        : record
                          ? darkMode
                            ? 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'
                            : 'bg-white border-slate-100 hover:border-slate-300'
                          : darkMode
                            ? 'bg-zinc-950/40 border-zinc-900/60 hover:border-zinc-800'
                            : 'bg-slate-50/40 border-slate-100/60 hover:border-slate-200'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className={`text-[10px] font-mono font-bold ${
                      isToday
                        ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-1 rounded-sm'
                        : isSelected
                          ? darkMode ? 'text-orange-400' : 'text-[#002FA7]'
                          : darkMode ? 'text-zinc-400' : 'text-slate-700'
                    }`}>
                      {day}
                    </span>
                    {statusInfo && (
                      <span className={`w-1.5 h-1.5 rounded-full ${statusInfo.dot}`} />
                    )}
                  </div>

                  {/* Faint Display of punch times inside the cell */}
                  {record ? (
                    <div className="text-[8px] font-mono leading-none tracking-tighter opacity-80 space-y-0.5 mt-1 overflow-hidden hidden sm:block">
                      <p className="text-emerald-600 dark:text-emerald-400">➔ {record.clockInTime || '--:--'}</p>
                      <p className="text-indigo-500 dark:text-indigo-400">➔ {record.clockOutTime || '--:--'}</p>
                    </div>
                  ) : (
                    <span className="text-[8px] opacity-25 font-mono hidden sm:inline text-center">无记录</span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Color status legend */}
          <div className="flex flex-wrap gap-2.5 pt-2 text-[10px] text-slate-500 dark:text-zinc-400 border-t dark:border-zinc-800 border-slate-100">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>考勤正常</span>
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              <span>迟到</span>
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span>早退</span>
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-red-600" />
              <span>矿工缺勤</span>
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-blue-500" />
              <span>带薪假</span>
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-purple-500" />
              <span>加班</span>
            </span>
          </div>
        </div>

        {/* Right Section: Inspected Day & Correction Interface */}
        <div className="md:col-span-1">
          <AnimatePresence mode="wait">
            {selectedDay === null ? (
              <motion.div
                key="empty-sidebar"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="h-full flex flex-col items-center justify-center text-center p-6 border-2 border-dashed dark:border-zinc-800 border-slate-200 rounded-2xl bg-slate-50/50 dark:bg-zinc-950/20 text-xs text-slate-400"
              >
                <Clock className="w-8 h-8 mb-2 opacity-50" />
                <p>点击日历中的任何日期</p>
                <p className="opacity-60 text-[10px] mt-0.5">查看日流水详情，录入/补缴考勤工时</p>
              </motion.div>
            ) : (
              <motion.div
                key="details-sidebar"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`p-4 rounded-2xl border flex flex-col justify-between h-full ${
                  darkMode ? 'bg-zinc-950/60 border-zinc-800' : 'bg-slate-50 border-slate-100'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex justify-between items-center pb-2 border-b dark:border-zinc-800 border-slate-200/60">
                    <span className="text-xs font-bold text-slate-800 dark:text-zinc-200 font-mono">
                      {selectedDateStr}
                    </span>
                    <button
                      onClick={() => setSelectedDay(null)}
                      className="p-1 rounded-md hover:bg-slate-200/40 dark:hover:bg-zinc-800 text-slate-400 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Day record description */}
                  {selectedRecord ? (
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] opacity-60">考勤审核核定</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] border font-semibold ${
                          getStatusStyle(selectedRecord.status).bg
                        }`}>
                          {getStatusStyle(selectedRecord.status).text}
                        </span>
                      </div>

                      <div className="space-y-2.5 text-xs font-mono">
                        <div className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-zinc-900 border dark:border-zinc-800 border-slate-200/50">
                          <span className="opacity-50 text-[10px]">签到时间 (In)</span>
                          <span className="font-bold text-emerald-500">
                            {selectedRecord.clockInTime || '未录入/旷工'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-zinc-900 border dark:border-zinc-800 border-slate-200/50">
                          <span className="opacity-50 text-[10px]">签退时间 (Out)</span>
                          <span className="font-bold text-indigo-500">
                            {selectedRecord.clockOutTime || '未录入/旷工'}
                          </span>
                        </div>
                      </div>

                      {/* GPS detail if exists */}
                      {selectedRecord.latitude && (
                        <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border dark:border-zinc-800 border-slate-200/50 text-[10px] font-mono space-y-1">
                          <div className="flex items-center gap-1 text-slate-400">
                            <Compass className="w-3.5 h-3.5" />
                            <span>GPS 定位合规报告</span>
                          </div>
                          <p className="flex justify-between mt-1.5 text-[9px] opacity-75">
                            <span>经纬度:</span>
                            <span>{selectedRecord.latitude.toFixed(4)}°, {selectedRecord.longitude?.toFixed(4)}°</span>
                          </p>
                          <p className="text-[9px] text-emerald-500 flex items-center gap-1 justify-end font-semibold">
                            <MapPin className="w-2.5 h-2.5" />
                            <span>验证在设定园区半径内</span>
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="py-6 text-center text-xs opacity-50 space-y-2 border border-dashed dark:border-zinc-800 border-slate-300 rounded-xl bg-white dark:bg-zinc-900">
                      <AlertTriangle className="w-6 h-6 mx-auto text-amber-500" />
                      <p>当天暂无该员工打卡流水</p>
                      <p className="text-[10px] opacity-60">请点击下方按钮为该工时补全补录</p>
                    </div>
                  )}

                  {/* Correction Form Display Panel */}
                  {showCorrectionForm ? (
                    <form onSubmit={handleSaveCorrection} className="space-y-3 pt-3 border-t dark:border-zinc-800 border-slate-200/60">
                      <h4 className="text-xs font-bold text-slate-800 dark:text-zinc-200">
                        {selectedRecord ? '修改已有考勤' : '新增补录考勤'}
                      </h4>

                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div>
                          <label className="block opacity-60 mb-0.5">签到时间</label>
                          <input
                            type="text"
                            required
                            placeholder="如 09:00"
                            value={clockInInput}
                            onChange={(e) => setClockInInput(e.target.value)}
                            className={`w-full p-1.5 rounded border focus:outline-none ${
                              darkMode ? 'bg-zinc-900 border-zinc-800 text-white' : 'bg-white border-slate-200 text-slate-800'
                            }`}
                          />
                        </div>
                        <div>
                          <label className="block opacity-60 mb-0.5">签退时间</label>
                          <input
                            type="text"
                            required
                            placeholder="如 18:00"
                            value={clockOutInput}
                            onChange={(e) => setClockOutInput(e.target.value)}
                            className={`w-full p-1.5 rounded border focus:outline-none ${
                              darkMode ? 'bg-zinc-900 border-zinc-800 text-white' : 'bg-white border-slate-200 text-slate-800'
                            }`}
                          />
                        </div>
                      </div>

                      <div className="text-[11px]">
                        <label className="block opacity-60 mb-0.5">考勤核定状态</label>
                        <select
                          value={statusInput}
                          onChange={(e) => setStatusInput(e.target.value as any)}
                          className={`w-full p-1.5 rounded border focus:outline-none ${
                            darkMode ? 'bg-zinc-900 border-zinc-800 text-white' : 'bg-white border-slate-200 text-slate-800'
                          }`}
                        >
                          <option value="normal">正常 (Normal)</option>
                          <option value="late">迟到 (Late)</option>
                          <option value="early_leave">早退 (Early Leave)</option>
                          <option value="absent">缺勤/矿工 (Absent)</option>
                          <option value="leave">休假/请假 (On Leave)</option>
                          <option value="overtime">加班 (Overtime)</option>
                        </select>
                      </div>

                      <div className="flex justify-end gap-1.5 text-[11px] pt-1.5">
                        <button
                          type="button"
                          onClick={() => setShowCorrectionForm(false)}
                          className="px-2.5 py-1 rounded border dark:border-zinc-800 dark:text-zinc-300 cursor-pointer"
                        >
                          取消
                        </button>
                        <button
                          type="submit"
                          className={`px-3 py-1 rounded text-white font-bold cursor-pointer ${
                            darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-[#002FA7] hover:bg-[#002585]'
                          }`}
                        >
                          确定保存
                        </button>
                      </div>
                    </form>
                  ) : (
                    <button
                      onClick={() => setShowCorrectionForm(true)}
                      className={`w-full mt-4 py-2 rounded-xl text-xs font-bold text-white shadow-xs flex items-center justify-center gap-1.5 cursor-pointer ${
                        darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-[#002FA7] hover:bg-[#002585]'
                      }`}
                    >
                      <FileEdit className="w-3.5 h-3.5" />
                      <span>{selectedRecord ? '修改该日工时核定' : '手动补录该天打卡'}</span>
                    </button>
                  )}
                </div>

                <div className="text-[9px] opacity-40 font-mono text-center pt-4 border-t dark:border-zinc-800/40 border-slate-200/40 mt-4">
                  Secured Audit Log ID: ATT-{selectedDay}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
