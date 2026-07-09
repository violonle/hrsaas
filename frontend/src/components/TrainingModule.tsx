import React, { useState } from 'react';
import { GraduationCap, Award, BookOpen, CheckSquare, Plus, FileText, CheckCircle } from 'lucide-react';
import { Employee } from '../types';

interface Course {
  id: string;
  title: string;
  lecturer: string;
  credits: number;
  date: string;
  category: 'onboarding' | 'professional' | 'management';
  attendeesCount: number;
}

interface TrainingProps {
  employees: Employee[];
  courses: Course[];  // Now from props (loaded from API)
  onCreateCourse: (course: Partial<Course>) => void;
  onEnrollCourse: (courseId: string, employeeId: string) => void;
  darkMode: boolean;
}

export default function TrainingModule({
  employees,
  courses,
  onCreateCourse,
  onEnrollCourse,
  darkMode
}: TrainingProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newLecturer, setNewLecturer] = useState('');
  const [newCredits, setNewCredits] = useState(3);
  const [newDate, setNewDate] = useState('2026-08-01');
  const [newCategory, setNewCategory] = useState<'onboarding' | 'professional' | 'management'>('professional');
  const [enrollEmpId, setEnrollEmpId] = useState<string>('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newLecturer.trim()) return;
    onCreateCourse({
      title: newTitle, lecturer: newLecturer, credits: newCredits,
      date: newDate, category: newCategory,
    });
    setNewTitle(''); setNewLecturer(''); setShowAdd(false);
  };

  const handleEnroll = (courseId: string) => {
    if (!enrollEmpId) { alert('请先选择报名员工'); return; }
    onEnrollCourse(courseId, enrollEmpId);
  };

  const totalEnrollments = courses.reduce((sum, c) => sum + c.attendeesCount, 0);

  return (
    <div className="space-y-6">
      {/* Top statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className={`p-4 rounded-xl shadow-xs flex items-center gap-3 ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
          <div className="p-2 bg-purple-100 text-purple-800 rounded">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <p className={`text-lg font-bold font-mono ${darkMode ? 'text-white' : 'text-slate-800'}`}>{courses.length}</p>
            <p className="text-[10px] opacity-60">线上/线下开设课程</p>
          </div>
        </div>
        <div className={`p-4 rounded-xl shadow-xs flex items-center gap-3 ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
          <div className="p-2 bg-blue-100 text-blue-800 rounded">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <p className={`text-lg font-bold font-mono ${darkMode ? 'text-white' : 'text-slate-800'}`}>{totalEnrollments} 人</p>
            <p className="text-[10px] opacity-60">报名听课总人次</p>
          </div>
        </div>
        <div className={`p-4 rounded-xl shadow-xs flex items-center gap-3 ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
          <div className="p-2 bg-emerald-100 text-emerald-800 rounded">
            <Award className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <p className={`text-lg font-bold font-mono text-emerald-600`}>{courses.length * 3} 分</p>
            <p className="text-[10px] opacity-60">满绩平均学时学分</p>
          </div>
        </div>
      </div>

      {/* Main List & Planning */}
      <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
        <div className="flex justify-between items-center pb-2">
          <span className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>
            课程知识库与培训排程
          </span>
          <button
            onClick={() => setShowAdd(!showAdd)}
            className={`flex items-center gap-1 px-3 py-1 text-xs text-white rounded transition-all ${
              darkMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-[#002FA7] hover:bg-[#002585]'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>编排内部新课</span>
          </button>
        </div>
        <div className="my-3" />

        {showAdd && (
          <form onSubmit={handleCreate} className="p-4 rounded-lg bg-slate-50/50 dark:bg-zinc-900/40 text-xs space-y-3 mt-4">
            <h4 className="text-sm font-bold">策划并上架一门内部专业课</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] opacity-60 mb-1">课程标题 *</label>
                <input type="text" required value={newTitle} onChange={(e) => setNewTitle(e.target.value)}
                  className={`w-full p-2 rounded border ${darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white'}`} />
              </div>
              <div>
                <label className="block text-[10px] opacity-60 mb-1">主讲讲师 *</label>
                <input type="text" required value={newLecturer} onChange={(e) => setNewLecturer(e.target.value)}
                  className={`w-full p-2 rounded border ${darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white'}`} />
              </div>
              <div>
                <label className="block text-[10px] opacity-60 mb-1">授课时间 *</label>
                <input type="date" required value={newDate} onChange={(e) => setNewDate(e.target.value)}
                  className={`w-full p-2 rounded border ${darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white'}`} />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] opacity-60 mb-1">课时学分</label>
                <input type="number" value={newCredits} onChange={(e) => setNewCredits(parseInt(e.target.value) || 0)}
                  className={`w-full p-2 rounded border ${darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white'}`} />
              </div>
              <div>
                <label className="block text-[10px] opacity-60 mb-1">课程分类</label>
                <select value={newCategory} onChange={(e) => setNewCategory(e.target.value as any)}
                  className={`w-full p-2 rounded border ${darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white'}`}>
                  <option value="onboarding">新人必修</option>
                  <option value="professional">专业硬课</option>
                  <option value="management">管理训战营</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-1.5">
              <button type="button" onClick={() => setShowAdd(false)} className="px-2 py-1 border rounded dark:text-zinc-300">取消</button>
              <button type="submit" className={`px-3 py-1 rounded text-white ${darkMode ? 'bg-orange-600' : 'bg-[#002FA7]'}`}>确认发布</button>
            </div>
          </form>
        )}

        {/* Enroll employee selector */}
        <div className="flex items-center gap-3 mt-3 text-xs">
          <span className="font-semibold text-slate-600 dark:text-zinc-400">报名员工：</span>
          <select value={enrollEmpId} onChange={(e) => setEnrollEmpId(e.target.value)}
            className={`p-1.5 rounded border text-xs ${darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200'}`}>
            <option value="">选择员工...</option>
            {employees.filter(e => e.status !== 'inactive').map(e => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </select>
          <span className="text-[10px] opacity-60">然后点击课程行的"报名"按钮</span>
        </div>

        {/* Courses Table */}
        <div className="overflow-x-auto mt-4 text-xs">
          <table className="w-full text-left">
            <thead>
              <tr className={`border-b border-slate-100/40 dark:border-zinc-800/20 ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                <th className="pb-3 px-3">课程名称大纲</th>
                <th className="pb-3">授课专家</th>
                <th className="pb-3">学时学分</th>
                <th className="pb-3">讲课时间</th>
                <th className="pb-3">课程分类</th>
                <th className="pb-3">报名人次</th>
                <th className="pb-3 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-700/60">
              {courses.map(course => (
                <tr key={course.id} className={darkMode ? 'hover:bg-zinc-900/20' : 'hover:bg-slate-50/50'}>
                  <td className="py-3 px-3 font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                    <BookOpen className="w-4 h-4 opacity-50 text-purple-500 dark:text-orange-400" />
                    <span>{course.title}</span>
                  </td>
                  <td className="py-3 text-slate-700 dark:text-zinc-200">{course.lecturer}</td>
                  <td className="py-3 font-mono font-bold text-purple-600 dark:text-orange-400">{course.credits} 学分</td>
                  <td className="py-3 font-mono text-[11px] text-slate-500 dark:text-zinc-400">{course.date}</td>
                  <td className="py-3">
                    <span className={`px-1.5 py-0.2 rounded text-[8px] font-bold ${
                      course.category === 'onboarding'
                        ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300'
                        : course.category === 'professional'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                    }`}>
                      {course.category === 'onboarding' ? '新人必修' : course.category === 'professional' ? '专业硬课' : '管理训战营'}
                    </span>
                  </td>
                  <td className="py-3 font-mono text-slate-600 dark:text-zinc-300">{course.attendeesCount} 人</td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => handleEnroll(course.id)}
                      disabled={!enrollEmpId}
                      className="text-[#002FA7] dark:text-orange-400 hover:underline font-semibold disabled:opacity-40"
                    >
                      报名
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
