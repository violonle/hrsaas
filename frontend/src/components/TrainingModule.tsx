import React, { useState } from 'react';
import { GraduationCap, Award, BookOpen, CheckSquare, Plus, FileText, CheckCircle } from 'lucide-react';
import { Employee } from '../types';

interface TrainingProps {
  employees: Employee[];
  darkMode: boolean;
}

interface Course {
  id: string;
  title: string;
  lecturer: string;
  credits: number;
  date: string;
  category: 'onboarding' | 'professional' | 'management';
  attendeesCount: number;
}

export default function TrainingModule({ employees, darkMode }: TrainingProps) {
  const [courses, setCourses] = useState<Course[]>([
    { id: 'tr-1', title: '集团文化使命与合规底线宣导课', lecturer: '王舒雅 (HRBP)', credits: 2, date: '2026-07-15', category: 'onboarding', attendeesCount: 4 },
    { id: 'tr-2', title: 'React 19 & TypeScript 5 高级架构实战专题', lecturer: '刘卓越 (架构专家)', credits: 5, date: '2026-07-20', category: 'professional', attendeesCount: 8 },
    { id: 'tr-3', title: '从卓越工程师过渡到技术管理者的软实力突破', lecturer: '徐建华 (CEO)', credits: 4, date: '2026-07-28', category: 'management', attendeesCount: 3 }
  ]);

  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newLecturer, setNewLecturer] = useState('');
  const [newCredits, setNewCredits] = useState(3);
  const [newDate, setNewDate] = useState('2026-08-01');
  const [newCategory, setNewCategory] = useState<'onboarding' | 'professional' | 'management'>('professional');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newLecturer.trim()) return;

    const newCourse: Course = {
      id: `tr-${Date.now()}`,
      title: newTitle,
      lecturer: newLecturer,
      credits: newCredits,
      date: newDate,
      category: newCategory,
      attendeesCount: 0
    };

    setCourses([...courses, newCourse]);
    setNewTitle('');
    setNewLecturer('');
    setShowAdd(false);
    console.log(`成功编排并上架了《${newCourse.title}》培训课程`);
  };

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
            <p className={`text-lg font-bold font-mono ${darkMode ? 'text-white' : 'text-slate-800'}`}>11 人</p>
            <p className="text-[10px] opacity-60">本月报名听课总人次</p>
          </div>
        </div>
        <div className={`p-4 rounded-xl shadow-xs flex items-center gap-3 ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
          <div className="p-2 bg-emerald-100 text-emerald-800 rounded">
            <Award className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <p className={`text-lg font-bold font-mono text-emerald-600`}>15 分</p>
            <p className="text-[10px] opacity-60">满绩平均学时学分</p>
          </div>
        </div>
      </div>

      {/* Main List & Planning */}
      <div className={`p-5 rounded-xl shadow-xs ${darkMode ? 'bg-zinc-800' : 'bg-white'}`}>
        <div className="flex justify-between items-center pb-2">
          <span className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>
            争湃大学内部知识库与培训排程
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

        {/* Create Course Form */}
        {showAdd && (
          <form onSubmit={handleCreate} className="p-4 rounded-lg bg-slate-50/50 dark:bg-zinc-900/40 text-xs space-y-3 mt-4">
            <h4 className="text-sm font-bold">策划并上架一门内部专业课</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] opacity-60 mb-1">课程标题 *</label>
                <input
                  type="text"
                  required
                  placeholder="例如: 智能AI工程辅助开发工具链"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className={`w-full p-2 rounded border ${darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white'}`}
                />
              </div>
              <div>
                <label className="block text-[10px] opacity-60 mb-1">主讲讲师/特邀嘉宾 *</label>
                <input
                  type="text"
                  required
                  placeholder="例如: 张傲天"
                  value={newLecturer}
                  onChange={(e) => setNewLecturer(e.target.value)}
                  className={`w-full p-2 rounded border ${darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white'}`}
                />
              </div>
              <div>
                <label className="block text-[10px] opacity-60 mb-1">拟定授课时间 *</label>
                <input
                  type="date"
                  required
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className={`w-full p-2 rounded border ${darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white'}`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] opacity-60 mb-1">课时学分分值 *</label>
                <input
                  type="number"
                  required
                  value={newCredits}
                  onChange={(e) => setNewCredits(parseInt(e.target.value) || 0)}
                  className={`w-full p-2 rounded border ${darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white'}`}
                />
              </div>
              <div>
                <label className="block text-[10px] opacity-60 mb-1">课程分类归属</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as any)}
                  className={`w-full p-2 rounded border ${darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white'}`}
                >
                  <option value="onboarding">新员工融入基础必修</option>
                  <option value="professional">研发/销售业务专业硬实力提升</option>
                  <option value="management">核心骨干管理者软实力训战营</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-1.5">
              <button type="button" onClick={() => setShowAdd(false)} className="px-2 py-1 border rounded dark:text-zinc-300">取消</button>
              <button type="submit" className={`px-3 py-1 rounded text-white ${darkMode ? 'bg-orange-600' : 'bg-[#002FA7]'}`}>确认盖章发布</button>
            </div>
          </form>
        )}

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
                <th className="pb-3">听课登记人次</th>
                <th className="pb-3 text-right">报名或结业</th>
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
                  <td className="py-3 font-mono text-slate-600 dark:text-zinc-300">{course.attendeesCount} 人听课</td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => {
                        const updated = courses.map(c => c.id === course.id ? { ...c, attendeesCount: c.attendeesCount + 1 } : c);
                        setCourses(updated);
                        console.log("听课预登记成功");
                      }}
                      className="text-[#002FA7] dark:text-orange-400 hover:underline font-semibold"
                    >
                      点击代报签到 +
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
