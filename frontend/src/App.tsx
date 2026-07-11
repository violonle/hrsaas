import React, { useState, useEffect } from 'react';
import {
  Department,
  Position,
  Grade,
  Employee,
  OnboardingTask,
  RegularizationRequest,
  PromotionRequest,
  ResignationRequest,
  RecruitmentDemand,
  CandidateResume,
  InterviewRecord,
  OfferRecord,
  ContractRecord,
  AttendanceRecord,
  PaySlipRecord,
  SalaryChangeLog,
  PerformancePlan,
  TrainingCourse,
  ExamRecord,
  BenefitConfig,
  ApprovalFlow,
  LeaveRequest
} from './types';

import {
  initialDepartments,
  initialPositions,
  initialGrades,
  initialEmployees,
  initialOnboarding,
  initialRegularization,
  initialPromotion,
  initialResignation,
  initialRecruitmentDemands,
  initialResumes,
  initialInterviews,
  initialOffers,
  initialContracts,
  initialAttendance,
  initialPaySlips,
  initialSalaryLogs,
  initialPerformancePlans,
  initialTrainingCourses,
  initialExams,
  initialBenefits,
  initialApprovalFlows
} from './mockData';

// Component imports
import Sidebar from './components/Sidebar';
import Workbench from './components/Workbench';
import Organization from './components/Organization';
import Personnel from './components/Personnel';
import Recruitment from './components/Recruitment';
import ContractModule from './components/ContractModule';
import AttendanceModule from './components/AttendanceModule';
import PayrollModule from './components/PayrollModule';
import PerformanceModule from './components/PerformanceModule';
import TrainingModule from './components/TrainingModule';
import BenefitsModule from './components/BenefitsModule';
import WorkflowModule from './components/WorkflowModule';
import AnalyticsModule from './components/AnalyticsModule';
import SystemModule from './components/SystemModule';
import AIAssistant from './components/AIAssistant';
import SkeletonLoader from './components/SkeletonLoader';
import ConfirmDialog from './components/ConfirmDialog';
import Login from './components/Login';
import RiskRadar from './components/RiskRadar';

// Global Error Boundary — catches render errors in any child and shows a friendly fallback
class ErrorBoundary extends React.Component<
  { children: React.ReactNode; label?: string },
  { hasError: boolean; errorMsg: string }
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, errorMsg: error?.message || String(error) };
  }
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[ErrorBoundary]', this.props.label, error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center px-8">
          <div className="w-14 h-14 rounded-2xl bg-red-100 dark:bg-red-950/40 flex items-center justify-center text-2xl">⚠️</div>
          <h2 className="text-base font-bold text-red-600 dark:text-red-400">
            {this.props.label || '模块'} 加载异常
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-md leading-relaxed font-mono bg-slate-100 dark:bg-zinc-900 px-4 py-3 rounded-lg text-left">
            {this.state.errorMsg}
          </p>
          <button
            onClick={() => this.setState({ hasError: false, errorMsg: '' })}
            className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl cursor-pointer"
          >
            重新加载
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}


export default function App() {
  const [activeTab, setActiveTab] = useState<string>('workbench');

  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [isTabLoading, setIsTabLoading] = useState<boolean>(false);

  // Authentication State
  const [token, setToken] = useState<string | null>(localStorage.getItem('accessToken'));
  const [username, setUsername] = useState<string | null>(localStorage.getItem('username'));

  const handleLoginSuccess = (newToken: string, user: string) => {
    localStorage.setItem('accessToken', newToken);
    localStorage.setItem('username', user);
    setToken(newToken);
    setUsername(user);
  };

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('username');
    setToken(null);
    setUsername(null);
  };

  // Check if API response indicates auth failure - force logout
  const checkAuthResponse = (response: Response) => {
    if (response.status === 401) {
      handleLogout();
      return false;
    }
    return true;
  };

  // Unified API call with error handling
  const apiCall = async (url: string, options: RequestInit = {}): Promise<any> => {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...(options.headers as Record<string, string> || {}),
      },
    });
    if (!checkAuthResponse(response)) {
      throw new Error('认证失败，请重新登录');
    }
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || `请求失败: ${response.status}`);
    }
    return data;
  };

  // Unified global ConfirmDialog state
  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    type?: 'danger' | 'warning' | 'info';
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  const showConfirm = (options: {
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    type?: 'danger' | 'warning' | 'info';
    onConfirm: () => void;
  }) => {
    setConfirmState({
      isOpen: true,
      ...options,
    });
  };

  // Tab loading shimmer effect
  useEffect(() => {
    setIsTabLoading(true);
    const timer = setTimeout(() => {
      setIsTabLoading(false);
    }, 450);
    return () => clearTimeout(timer);
  }, [activeTab]);

  // Core Databases in State (starts with empty or mock fallback, then loaded via backend)
  const [departments, setDepartments] = useState<Department[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [grades, setGrades] = useState<Grade[]>(initialGrades);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [onboarding, setOnboarding] = useState<OnboardingTask[]>(initialOnboarding);
  const [regularization, setRegularization] = useState<RegularizationRequest[]>(initialRegularization);
  const [promotion, setPromotion] = useState<PromotionRequest[]>(initialPromotion);
  const [resignation, setResignation] = useState<ResignationRequest[]>(initialResignation);
  const [recruitmentDemands, setRecruitmentDemands] = useState<RecruitmentDemand[]>(initialRecruitmentDemands);
  const [resumes, setResumes] = useState<CandidateResume[]>(initialResumes);
  const [interviews, setInterviews] = useState<InterviewRecord[]>(initialInterviews);
  const [offers, setOffers] = useState<OfferRecord[]>(initialOffers);
  const [contracts, setContracts] = useState<ContractRecord[]>(initialContracts);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(initialAttendance);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [payslips, setPayslips] = useState<PaySlipRecord[]>(initialPaySlips);
  const [salaryLogs, setSalaryLogs] = useState<SalaryChangeLog[]>(initialSalaryLogs);
  const [performanceRecords, setPerformanceRecords] = useState<any[]>([]);
  const [pendingApprovals, setPendingApprovals] = useState<any[]>([]);
  const [dashboardData, setDashboardData] = useState<any>(null);
  // Lazy-loaded collections (loaded from backend on mount)
  const [performancePlans, setPerformancePlans] = useState<PerformancePlan[]>(initialPerformancePlans);
  const [trainingCourses, setTrainingCourses] = useState<TrainingCourse[]>(initialTrainingCourses);
  const [exams, setExams] = useState<ExamRecord[]>(initialExams);
  const [benefits, setBenefits] = useState<BenefitConfig[]>(initialBenefits);
  // Load backend database collections reactively
  useEffect(() => {
    if (!token) return;

    const fetchMainData = async () => {
      try {
        const headers = { Authorization: `Bearer ${token}` };

        // 1. Fetch departments tree
        const deptRes = await fetch('/api/departments', { headers });
        if (!checkAuthResponse(deptRes)) return;
        const deptData = await deptRes.json();
        if (deptRes.ok && deptData.code === 200) {
          // Flatten recursive tree structure if needed, or map directly
          const flattenDepartments = (depts: any[]): Department[] => {
            let result: Department[] = [];
            for (const d of depts) {
              result.push({
                id: d.id,
                name: d.departmentName,
                parentId: d.parentId || undefined,
                managerId: d.managerId || undefined,
                managerName: d.managedBy?.name || undefined,
                status: d.status === 1 ? 'active' : 'inactive',
                employeeCount: d.employees?.length || d._count?.employees || 0,
              });
              if (d.children && d.children.length > 0) {
                result = [...result, ...flattenDepartments(d.children)];
              }
            }
            return result;
          };
          setDepartments(flattenDepartments(deptData.data));
        }

        // 2. Fetch positions
        const posRes = await fetch('/api/positions', { headers });
        const posData = await posRes.json();
        if (posRes.ok && posData.code === 200) {
          setPositions(
            posData.data.map((p: any) => ({
              id: p.id,
              title: p.positionName,
              departmentId: p.departmentId || '',
              departmentName: p.department?.departmentName || '',
              responsibilities: p.description || '',
              requirements: p.requirement || '',
              gradeId: p.levelId || 'g-1',
            }))
          );
        }

        // 3. Fetch employees
        const empRes = await fetch('/api/employees', { headers });
        const empData = await empRes.json();
        if (empRes.ok && empData.code === 200) {
          setEmployees(
            empData.data.items.map((e: any) => ({
              id: e.id,
              name: e.name,
              departmentId: e.departmentId,
              departmentName: e.department?.departmentName || '未分配',
              positionId: e.positionId,
              positionTitle: e.position?.positionName || '未分配',
              gradeId: e.position?.levelId || 'g-1',
              gradeLevel: e.position?.level?.levelCode || 'P1',
              email: e.email || '',
              phone: e.phone || '',
              status: e.status === 'ACTIVE' ? 'active' : e.status === 'PROBATION' ? 'probation' : 'inactive',
              onboardingDate: e.entryDate ? e.entryDate.split('T')[0] : '',
              contractStartDate: e.contracts?.[0]?.startDate ? e.contracts[0].startDate.split('T')[0] : '',
              contractEndDate: e.contracts?.[0]?.endDate ? e.contracts[0].endDate.split('T')[0] : '',
              baseSalary: Number(e.salaries?.[0]?.baseSalary || 10000),
              bonusSalary: Number(e.salaries?.[0]?.bonus || 2000),
              history: e.statusHistory?.map((h: any) => ({
                date: h.changeDate ? h.changeDate.split('T')[0] : '',
                type: h.actionType === 'ENTRY' ? 'onboarding' : h.actionType === 'PROMOTION' ? 'promotion' : 'transfer',
                description: h.remark || '',
              })) || [],
            }))
          );

          // Extract onboarding, regularization, promotion, resignation from employee data
          const onboardingList: OnboardingTask[] = [];
          const regularizationList: RegularizationRequest[] = [];
          const promotionList: PromotionRequest[] = [];
          const resignationList: ResignationRequest[] = [];

          for (const emp of empData.data.items) {
            if (emp.statusHistory) {
              for (const h of emp.statusHistory) {
                if (h.actionType === 'ENTRY') {
                  onboardingList.push({
                    id: h.id,
                    employeeName: emp.name,
                    positionTitle: emp.position?.positionName || '',
                    departmentName: emp.department?.departmentName || '',
                    status: 'approved',
                    collectedDocs: [],
                    tasks: [],
                    date: h.changeDate ? h.changeDate.split('T')[0] : ''
                  });
                } else if (h.actionType === 'REGULARIZE') {
                  regularizationList.push({
                    id: h.id,
                    employeeId: emp.id,
                    employeeName: emp.name,
                    departmentName: emp.department?.departmentName || '',
                    positionTitle: emp.position?.positionName || '',
                    onboardingDate: emp.entryDate ? emp.entryDate.split('T')[0] : '',
                    selfEvaluation: h.remark || '',
                    status: 'approved',
                    date: h.changeDate ? h.changeDate.split('T')[0] : ''
                  });
                } else if (h.actionType === 'PROMOTION') {
                  promotionList.push({
                    id: h.id,
                    employeeId: emp.id,
                    employeeName: emp.name,
                    currentTitle: '',
                    targetTitle: emp.position?.positionName || '',
                    currentGrade: '',
                    targetGrade: emp.position?.level?.levelCode || '',
                    status: 'approved',
                    reason: h.remark || '',
                    date: h.changeDate ? h.changeDate.split('T')[0] : ''
                  });
                } else if (h.actionType === 'LEAVE') {
                  resignationList.push({
                    id: h.id,
                    employeeId: emp.id,
                    employeeName: emp.name,
                    departmentName: emp.department?.departmentName || '',
                    positionTitle: emp.position?.positionName || '',
                    reason: h.remark || '',
                    lastDate: h.changeDate ? h.changeDate.split('T')[0] : '',
                    handoverStatus: 'completed',
                    status: 'approved',
                    date: h.changeDate ? h.changeDate.split('T')[0] : ''
                  });
                }
              }
            }
          }

          setOnboarding(onboardingList.length > 0 ? onboardingList : initialOnboarding);
          setRegularization(regularizationList.length > 0 ? regularizationList : initialRegularization);
          setPromotion(promotionList.length > 0 ? promotionList : initialPromotion);
          setResignation(resignationList.length > 0 ? resignationList : initialResignation);
        }

        // 4. Fetch attendance records
        const currentMonth = new Date().toISOString().slice(0, 7);
        const attRes = await fetch(`/api/attendance?employeeId=ALL&month=${currentMonth}`, { headers });
        const attData = await attRes.json();
        if (attRes.ok && attData.code === 200) {
          setAttendance(
            attData.data.map((a: any) => ({
              id: a.id,
              employeeId: a.employeeId,
              employeeName: a.employee?.name || '未知员工',
              date: a.date.split('T')[0],
              clockInTime: a.clockIn ? a.clockIn.split('T')[1].substring(0, 5) : undefined,
              clockOutTime: a.clockOut ? a.clockOut.split('T')[1].substring(0, 5) : undefined,
              status: a.status === 'EARLY_LEAVE' ? 'early_leave' : a.status.toLowerCase(),
            }))
          );
        }

        // 5. Fetch leave requests
        const leaveRes = await fetch('/api/leave-requests', { headers });
        const leaveData = await leaveRes.json();
        if (leaveRes.ok && leaveData.code === 200) {
          setLeaveRequests(
            leaveData.data.map((l: any) => ({
              id: l.id,
              employeeId: l.employeeId,
              employeeName: l.employee?.name || '未知员工',
              leaveType: l.leaveType,
              startDate: l.startDate.split('T')[0],
              endDate: l.endDate.split('T')[0],
              days: l.days,
              reason: l.reason || '',
              status: l.status,
            }))
          );
        }

        // 5.1 Fetch recruitment jobs (demands)
        try {
          const jobsRes = await fetch('/api/jobs', { headers });
          const jobsData = await jobsRes.json();
          if (jobsRes.ok && jobsData.code === 200) {
            setRecruitmentDemands(
              jobsData.data.map((j: any) => ({
                id: j.id,
                title: j.position,
                departmentId: j.departmentId,
                departmentName: j.department?.departmentName || '',
                headCount: j.headCount,
                requirement: j.requirement || '',
                status: j.status === 'OPEN' ? 'open' : 'closed',
                createTime: j.createTime
              }))
            );
          }
        } catch (e) {
          console.error('Error fetching recruitment jobs:', e);
        }

        // 5.2 Fetch candidates (resumes)
        try {
          const candidatesRes = await fetch('/api/jobs', { headers });
          const candidatesData = await candidatesRes.json();
          if (candidatesRes.ok && candidatesData.code === 200) {
            const allCandidates: CandidateResume[] = [];
            for (const job of candidatesData.data || []) {
              const candRes = await fetch(`/api/jobs/${job.id}/candidates`, { headers });
              const candData = await candRes.json();
              if (candRes.ok && candData.code === 200) {
                for (const c of candData.data || []) {
                  allCandidates.push({
                    id: c.id,
                    name: c.name,
                    gender: '男',
                    education: '',
                    experienceYears: 0,
                    currentCompany: '',
                    currentTitle: '',
                    skills: [],
                    status: c.stage?.toLowerCase() || 'new'
                  });
                }
              }
            }
            setResumes(allCandidates.length > 0 ? allCandidates : initialResumes);
          }
        } catch (e) {
          console.error('Error fetching candidates:', e);
        }

        // 6. Fetch payslips
        const payRes = await fetch(`/api/salary?month=${currentMonth}`, { headers });
        const payData = await payRes.json();
        if (payRes.ok && payData.code === 200) {
          setPayslips(
            payData.data.map((s: any) => ({
              id: s.id,
              employeeId: s.employeeId,
              employeeName: s.employee?.name || '未知员工',
              month: s.month,
              base: Number(s.baseSalary),
              bonus: Number(s.bonus),
              overtimePay: 0,
              socialSecDeduction: Math.round(Number(s.baseSalary) * 0.08),
              taxDeduction: Math.round(Number(s.baseSalary) * 0.02),
              netPay: Number(s.totalSalary),
              status: s.status === 'PAID' ? 'paid' : s.status === 'CONFIRMED' ? 'sent' : 'calculated',
            }))
          );
        }

        // 7. Fetch performance cycles and records
        try {
          const perfCyclesRes = await fetch('/api/performance/cycles', { headers });
          const perfCyclesData = await perfCyclesRes.json();
          if (perfCyclesRes.ok && perfCyclesData.code === 200) {
            const activeCycle = perfCyclesData.data?.find((c: any) => c.status === 'IN_PROGRESS');
            if (activeCycle) {
              const perfRecordsRes = await fetch(`/api/performance/cycles/${activeCycle.id}/records`, { headers });
              const perfRecordsData = await perfRecordsRes.json();
              if (perfRecordsRes.ok && perfRecordsData.code === 200) {
                setPerformanceRecords(perfRecordsData.data || []);
              }
            }
          }
        } catch (e) {
          console.error('Error fetching performance data:', e);
        }

        // 8. Fetch pending approvals
        try {
          const approvalsRes = await fetch('/api/approvals/pending', { headers });
          const approvalsData = await approvalsRes.json();
          if (approvalsRes.ok && approvalsData.code === 200) {
            setPendingApprovals(approvalsData.data || []);
          }
        } catch (e) {
          console.error('Error fetching approvals data:', e);
        }

        // 9. Fetch dashboard data
        try {
          const dashRes = await fetch('/api/dashboard', { headers });
          const dashData = await dashRes.json();
          if (dashRes.ok && dashData.code === 200) {
            setDashboardData(dashData.data);
          }
        } catch (e) {
          console.error('Error fetching dashboard data:', e);
        }
      } catch (err) {
        console.error('Error fetching backend core data:', err);
      }
    };

    fetchMainData();
  }, [token]);


  // Apply dark class to body
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Handler: Add employee
  // Reload employees from backend
  const reloadEmployees = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const empRes = await fetch('/api/employees', { headers });
      const empData = await empRes.json();
      if (empRes.ok && empData.code === 200) {
        setEmployees(
          empData.data.items.map((e: any) => ({
            id: e.id,
            name: e.name,
            departmentId: e.departmentId,
            departmentName: e.department?.departmentName || '未分配',
            positionId: e.positionId,
            positionTitle: e.position?.positionName || '未分配',
            gradeId: e.position?.levelId || 'g-1',
            gradeLevel: e.position?.level?.levelCode || 'P1',
            email: e.email || '',
            phone: e.phone || '',
            status: e.status === 'ACTIVE' ? 'active' : e.status === 'PROBATION' ? 'probation' : 'inactive',
            onboardingDate: e.entryDate ? e.entryDate.split('T')[0] : '',
            contractStartDate: e.contracts?.[0]?.startDate ? e.contracts[0].startDate.split('T')[0] : '',
            contractEndDate: e.contracts?.[0]?.endDate ? e.contracts[0].endDate.split('T')[0] : '',
            baseSalary: Number(e.salaries?.[0]?.baseSalary || 10000),
            bonusSalary: Number(e.salaries?.[0]?.bonus || 2000),
            history: e.statusHistory?.map((h: any) => ({
              date: h.changeDate ? h.changeDate.split('T')[0] : '',
              type: h.actionType === 'ENTRY' ? 'onboarding' : h.actionType === 'PROMOTION' ? 'promotion' : 'transfer',
              description: h.remark || '',
            })) || [],
          }))
        );
      }
    } catch (err) {
      console.error('Error reloading employees:', err);
    }
  };

  const handleAddEmployee = async (emp: Partial<Employee>) => {
    try {
      const response = await fetch('/api/employees', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: emp.name || '未命名',
          gender: 'MALE', // Default gender
          phone: emp.phone || '',
          email: emp.email || '',
          departmentId: emp.departmentId || 'dept-2',
          positionId: emp.positionId || 'pos-6',
          entryDate: emp.onboardingDate ? new Date(emp.onboardingDate).toISOString() : new Date().toISOString(),
          status: emp.status === 'active' ? 'ACTIVE' : emp.status === 'probation' ? 'PROBATION' : 'INACTIVE',
        }),
      });

      const resData = await response.json();
      if (response.ok && resData.code === 200) {
        await reloadEmployees();
      } else {
        alert(resData.message || '新增员工失败');
      }
    } catch (err) {
      alert('保存失败，无法连接到后端服务器');
    }
  };

  // Handler: Update Employee
  const handleUpdateEmployee = async (id: string, updatedFields: Partial<Employee>) => {
    try {
      const body: any = {};
      if (updatedFields.name !== undefined) body.name = updatedFields.name;
      if (updatedFields.phone !== undefined) body.phone = updatedFields.phone;
      if (updatedFields.email !== undefined) body.email = updatedFields.email;
      if (updatedFields.departmentId !== undefined) body.departmentId = updatedFields.departmentId;
      if (updatedFields.positionId !== undefined) body.positionId = updatedFields.positionId;
      if (updatedFields.status !== undefined) {
        body.status = updatedFields.status === 'active' ? 'ACTIVE' : updatedFields.status === 'probation' ? 'PROBATION' : 'TERMINATED';
      }

      const response = await fetch(`/api/employees/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      const resData = await response.json();
      if (response.ok && resData.code === 200) {
        await reloadEmployees();
      } else {
        alert(resData.message || '更新员工失败');
      }
    } catch (err) {
      alert('更新失败，无法连接到后端服务器');
    }
  };

  // Handler: Request regular
  const handleAddRegularization = async (reg: Partial<RegularizationRequest>) => {
    try {
      await apiCall(`/api/employees/${reg.employeeId}/regularize`, {
        method: 'POST',
        body: JSON.stringify({ remark: reg.selfEvaluation || '试用期转正' })
      });
      await reloadEmployees();
    } catch (e: any) {
      console.error(e);
      alert(`转正失败: ${e.message}`);
    }
  };

  const handleInitiatePromotion = async (req: Partial<PromotionRequest>) => {
    try {
      await apiCall(`/api/employees/${req.employeeId}/transfer`, {
        method: 'POST',
        body: JSON.stringify({ remark: req.reason || '调岗晋升' })
      });
      await reloadEmployees();
    } catch (e: any) {
      console.error(e);
      alert(`晋升失败: ${e.message}`);
    }
  };

  const handleInitiateResignation = async (req: Partial<ResignationRequest>) => {
    try {
      await apiCall(`/api/employees/${req.employeeId}/resign`, {
        method: 'POST',
        body: JSON.stringify({ lastWorkingDate: req.lastDate || new Date().toISOString(), reason: req.reason || '个人原因' })
      });
      await reloadEmployees();
    } catch (e: any) {
      console.error(e);
      alert(`离职操作失败: ${e.message}`);
    }
  };

  // Handler: Add OnboardingTask
  const handleAddOnboarding = (onb: Partial<OnboardingTask>) => {
    const newOnb: OnboardingTask = {
      id: `onb-${Date.now()}`,
      employeeName: onb.employeeName || '',
      positionTitle: onb.positionTitle || '',
      departmentName: onb.departmentName || '',
      status: 'pending',
      collectedDocs: onb.collectedDocs || [],
      tasks: onb.tasks || [],
      date: '2026-07-07'
    };
    setOnboarding(prev => [newOnb, ...prev]);
  };

  // Approve workflows reactively!
  const handleApproveRegularization = (reqId: string) => {
    const req = regularization.find(r => r.id === reqId);
    if (!req) return;

    showConfirm({
      title: '核准员工转正申请',
      message: `确认核准试用期员工 [${req.employeeName}] 的转正提请案？批准后其劳动状态将变更为“正式在职”，并正式解锁绩效奖金基数。`,
      confirmText: '核准转正',
      type: 'info',
      onConfirm: () => {
        // 1. Update request status
        setRegularization(prev => prev.map(r => r.id === reqId ? { ...r, status: 'approved' } : r));
        // 2. Change Employee status to 'active'
        handleUpdateEmployee(req.employeeId, {
          status: 'active',
          history: [
            ...(employees.find(e => e.id === req.employeeId)?.history || []),
            { date: '2026-07-07', type: 'regularization', description: '试用转正申请获批，成为正式员工。' }
          ]
        });
        console.log(`【工作流联动】员工 [${req.employeeName}] 试用转正已审核批准！在职状态已更新。`);
      }
    });
  };

  const handleApprovePromotion = (reqId: string) => {
    const req = promotion.find(p => p.id === reqId);
    if (!req) return;

    showConfirm({
      title: '批准岗位晋升/异动调薪',
      message: `您正在审批 [${req.employeeName}] 的晋升异动案。生效后，员工岗位将变更为 [${req.targetTitle}]，对应职级变更为 [${req.targetGrade}]。`,
      confirmText: '核准晋升',
      type: 'info',
      onConfirm: () => {
        // 1. Update request status
        setPromotion(prev => prev.map(p => p.id === reqId ? { ...p, status: 'approved' } : p));
        // 2. Update employee grades
        handleUpdateEmployee(req.employeeId, {
          positionTitle: req.targetTitle,
          gradeLevel: req.targetGrade.split(' ')[0], // Extract level P4 etc.
          history: [
            ...(employees.find(e => e.id === req.employeeId)?.history || []),
            { date: '2026-07-07', type: 'promotion', description: `异动生效：晋升为 [${req.targetTitle}]，对应职级: [${req.targetGrade}]。` }
          ]
        });
        console.log(`【工作流联动】调岗晋升申请 [${req.employeeName}] 已经审核批准，岗位/级别已生效更新！`);
      }
    });
  };

  const handleApproveResignation = (reqId: string) => {
    const req = resignation.find(r => r.id === reqId);
    if (!req) return;

    showConfirm({
      title: '签署离职辞呈并核准归档',
      message: `确认签发批准 [${req.employeeName}] 的辞职申请？批准后，将终止其劳动契约，相关社保公积金扣缴计划将封存，此操作无法撤销。`,
      confirmText: '签署同意并归档',
      type: 'warning',
      onConfirm: () => {
        // 1. Update request status
        setResignation(prev => prev.map(r => r.id === reqId ? { ...r, status: 'approved', handoverStatus: 'completed' } : r));
        // 2. Change Employee status to 'inactive'
        handleUpdateEmployee(req.employeeId, {
          status: 'inactive',
          history: [
            ...(employees.find(e => e.id === req.employeeId)?.history || []),
            { date: '2026-07-07', type: 'transfer', description: `办理离任手续归档，终止劳动合同合同。` }
          ]
        });
        console.log(`【工作流联动】离职申请 [${req.employeeName}] 已核准归档。在职档案封存。`);
      }
    });
  };

  // Workbench wrappers for approving
  const handleWorkbenchApproveRegularization = (id: string, approve: boolean) => {
    if (approve) {
      handleApproveRegularization(id);
    } else {
      const req = regularization.find(r => r.id === id);
      showConfirm({
        title: '拒绝驳回转正提请',
        message: `确认驳回试用员工 [${req?.employeeName || ''}] 的转正提议？驳回后，申请将被退回至用人科室，试用期可能面临调整或延期。`,
        confirmText: '确认驳回',
        type: 'danger',
        onConfirm: () => {
          setRegularization(prev => prev.map(r => r.id === id ? { ...r, status: 'rejected' } : r));
        }
      });
    }
  };

  const handleWorkbenchApprovePromotion = (id: string, approve: boolean) => {
    if (approve) {
      handleApprovePromotion(id);
    } else {
      const req = promotion.find(p => p.id === id);
      showConfirm({
        title: '驳回晋升调薪申请',
        message: `您正在驳回 [${req?.employeeName || ''}] 的岗位职级晋升案，该员工职级和薪水将继续维持现状。`,
        confirmText: '确认驳回',
        type: 'danger',
        onConfirm: () => {
          setPromotion(prev => prev.map(p => p.id === id ? { ...p, status: 'rejected' } : p));
        }
      });
    }
  };

  const handleWorkbenchApproveResignation = (id: string, approve: boolean) => {
    if (approve) {
      handleApproveResignation(id);
    } else {
      const req = resignation.find(r => r.id === id);
      showConfirm({
        title: '驳回/拒绝员工离职申请',
        message: `确认驳回员工 [${req?.employeeName || ''}] 的离职辞呈？离职手续将挂起并转为深度沟通劝留状态。`,
        confirmText: '驳回申请',
        type: 'warning',
        onConfirm: () => {
          setResignation(prev => prev.map(r => r.id === id ? { ...r, status: 'rejected' } : r));
        }
      });
    }
  };

  const handleWorkbenchApproveOnboarding = (id: string) => {
    const task = onboarding.find(o => o.id === id);
    showConfirm({
      title: '确认新员工到岗材料齐备',
      message: `确认新员工 [${task?.employeeName || ''}] 的入职纸质/电子材料（身份证、学历、离职证明等）及办公计算设备已发放完毕？`,
      confirmText: '确认入职',
      type: 'info',
      onConfirm: () => {
        setOnboarding(prev => prev.map(o => o.id === id ? { ...o, status: 'approved' } : o));
        console.log('新员工入职材料与设备环境配置已全部确认核对，归档成功。');
      }
    });
  };

  // Recruitment actions
  const handleAddDemand = (dem: Partial<RecruitmentDemand>) => {
    const newDem: RecruitmentDemand = {
      id: `rec-${Date.now()}`,
      title: dem.title || '',
      departmentName: dem.departmentName || '研发中心',
      headcount: dem.headcount || 1,
      urgency: dem.urgency || 'medium',
      status: 'pending',
      description: dem.description || '',
      requirements: dem.requirements || ''
    };
    setRecruitmentDemands(prev => [newDem, ...prev]);
  };

  const handleUpdateDemand = (id: string, fields: Partial<RecruitmentDemand>) => {
    setRecruitmentDemands(prev => prev.map(d => d.id === id ? { ...d, ...fields } : d));
  };

  const handleAddResume = (res: Partial<CandidateResume>) => {
    const newRes: CandidateResume = {
      id: `res-${Date.now()}`,
      name: res.name || '未命名',
      gender: res.gender || '男',
      education: res.education || '大学本科',
      experienceYears: res.experienceYears || 3,
      currentCompany: res.currentCompany || '',
      currentTitle: res.currentTitle || '',
      skills: res.skills || [],
      status: 'new'
    };
    setResumes(prev => [newRes, ...prev]);
  };

  const handleUpdateResume = (id: string, fields: Partial<CandidateResume>) => {
    setResumes(prev => prev.map(r => r.id === id ? { ...r, ...fields } : r));
  };

  const handleAddInterview = async (int: Partial<InterviewRecord>) => {
    try {
      await apiCall('/api/interviews', {
        method: 'POST',
        body: JSON.stringify({
          candidateId: int.candidateId || '',
          scheduledAt: (int.date || new Date().toISOString().split('T')[0]) + 'T' + ((int.timeSlot || '10:00').split('-')[0]?.trim() || '10:00') + ':00',
          interviewers: JSON.stringify([int.interviewerName || '面试官']),
          round: 1,
        })
      });
      await reloadInterviews();
    } catch (e: any) {
      console.error(e);
      alert(`添加面试失败: ${e.message}`);
    }
  };

  const handleUpdateInterview = async (id: string, fields: Partial<InterviewRecord>) => {
    try {
      const body: any = {};
      if (fields.feedback) body.feedback = fields.feedback;
      if (fields.status === 'completed') body.result = 'PASS'; else if (fields.status === 'canceled') body.result = 'FAIL';
      await apiCall(`/api/interviews/${id}`, { method: 'PUT', body: JSON.stringify(body) });
      await reloadInterviews();
    } catch (e: any) {
      console.error(e);
      alert(`更新面试失败: ${e.message}`);
    }
  };

  const handleAddOffer = async (off: Partial<OfferRecord>) => {
    try {
      await apiCall('/api/offers', {
        method: 'POST',
        body: JSON.stringify({
          candidateId: off.candidateId || '',
          position: off.positionTitle || '',
          salary: off.salary || 10000,
          startDate: new Date().toISOString().split('T')[0],
          jobId: null,
        })
      });
      await reloadOffers();
    } catch (e: any) {
      console.error(e);
      alert(`添加Offer失败: ${e.message}`);
    }
  };

  const handleUpdateOffer = async (id: string, fields: Partial<OfferRecord>) => {
    try {
      if (fields.status === 'pending_approval') {
        await apiCall(`/api/offers/${id}/submit`, { method: 'PUT' });
      } else if (fields.status === 'sent') {
        await apiCall(`/api/offers/${id}/send`, { method: 'PUT' });
      } else if (fields.status === 'accepted') {
        await apiCall(`/api/offers/${id}/accept`, { method: 'PUT' });
      } else if (fields.status === 'declined') {
        await apiCall(`/api/offers/${id}/decline`, { method: 'PUT' });
      }
      await reloadOffers();
    } catch (e: any) {
      console.error(e);
      alert(`更新Offer失败: ${e.message}`);
    }
  };

  // Training handlers
  const handleCreateCourse = async (course: any) => {
    try {
      await apiCall('/api/training/courses', {
        method: 'POST',
        body: JSON.stringify({ name: course.title, teacher: course.lecturer, duration: (course.credits || 3) * 60 })
      });
    } catch (e: any) {
      console.error(e);
      alert(`创建课程失败: ${e.message}`);
    }
  };

  const handleSubmitEvaluation = async (employeeId: string, score: number, result: string, comment: string) => {
    try {
      // Use performance API instead of regularize endpoint
      await apiCall('/api/performance/records', {
        method: 'POST',
        body: JSON.stringify({
          employeeId,
          selfScore: score,
          finalScore: score,
          result,
          managerComment: comment
        })
      });
    } catch (e: any) {
      console.error(e);
      alert(`提交绩效评定失败: ${e.message}`);
    }
  };

  const handleClaimWelfare = async (dto: { employeeId: string; type: string; name: string; amount: number; date: string; description?: string }) => {
    try {
      await apiCall('/api/benefits/welfare', { method: 'POST', body: JSON.stringify(dto) });
    } catch (e: any) {
      console.error(e);
      alert(`发放福利失败: ${e.message}`);
    }
  };

  const handleEnrollTraining = async (courseId: string, employeeId: string) => {
    try {
      await apiCall('/api/training/enroll', { method: 'POST', body: JSON.stringify({ courseId, employeeId }) });
    } catch (e: any) {
      console.error(e);
      alert(`报名培训失败: ${e.message}`);
    }
  };

  // Contracts
  const handleAddContract = async (cnt: Partial<ContractRecord>) => {
    try {
      await apiCall('/api/contracts', {
        method: 'POST',
        body: JSON.stringify({
          employeeId: cnt.employeeId || '',
          contractType: cnt.type === 'labor' ? 'FIXED_TERM' : 'CONSULTANCY',
          startDate: cnt.startDate || new Date().toISOString().split('T')[0],
          endDate: cnt.endDate || new Date(Date.now() + 3*365*24*3600*1000).toISOString().split('T')[0],
        })
      });
      await reloadContracts();
    } catch (e: any) {
      console.error(e);
      alert(`添加合同失败: ${e.message}`);
    }
  };

  const handleUpdateContract = async (id: string, fields: Partial<ContractRecord>) => {
    try {
      await apiCall(`/api/contracts/${id}`, { method: 'PUT', body: JSON.stringify(fields) });
      await reloadContracts();
    } catch (e: any) {
      console.error(e);
      alert(`更新合同失败: ${e.message}`);
    }
  };

  // Attendance Reload & Handlers
  const reloadAttendance = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const currentMonth = new Date().toISOString().slice(0, 7);
      const attRes = await fetch(`/api/attendance?employeeId=ALL&month=${currentMonth}`, { headers });
      const attData = await attRes.json();
      if (attRes.ok && attData.code === 200) {
        setAttendance(
          attData.data.map((a: any) => ({
            id: a.id,
            employeeId: a.employeeId,
            employeeName: a.employee?.name || '未知员工',
            date: a.date.split('T')[0],
            clockInTime: a.clockIn ? a.clockIn.split('T')[1].substring(0, 5) : undefined,
            clockOutTime: a.clockOut ? a.clockOut.split('T')[1].substring(0, 5) : undefined,
            status: a.status === 'EARLY_LEAVE' ? 'early_leave' : a.status.toLowerCase(),
          }))
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const reloadLeaveRequests = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const leaveRes = await fetch('/api/leave-requests', { headers });
      const leaveData = await leaveRes.json();
      if (leaveRes.ok && leaveData.code === 200) {
        setLeaveRequests(
          leaveData.data.map((l: any) => ({
            id: l.id,
            employeeId: l.employeeId,
            employeeName: l.employee?.name || '未知员工',
            leaveType: l.leaveType,
            startDate: l.startDate.split('T')[0],
            endDate: l.endDate.split('T')[0],
            days: l.days,
            reason: l.reason || '',
            status: l.status,
          }))
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const reloadOffers = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const res = await fetch('/api/offers', { headers });
      const data = await res.json();
      if (res.ok && data.code === 200) {
        setOffers(data.data.map((o: any) => ({
          id: o.id,
          candidateId: o.candidateId,
          candidateName: o.candidate?.name || '',
          positionTitle: o.position,
          departmentName: o.job?.position || '',
          salary: Number(o.salary),
          status: o.status.toLowerCase(),
          date: o.createTime?.split('T')[0] || '',
        })));
      }
    } catch (e) { console.error(e); }
  };

  const reloadInterviews = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const res = await fetch('/api/interviews', { headers });
      const data = await res.json();
      if (res.ok && data.code === 200) {
        setInterviews(data.data.map((i: any) => ({
          id: i.id,
          candidateId: i.candidateId,
          candidateName: i.candidate?.name || '',
          positionTitle: i.candidate?.job?.position || '',
          interviewerName: JSON.parse(i.interviewers || '[]').join(', ') || '面试官',
          date: i.scheduledAt?.split('T')[0] || '',
          timeSlot: i.scheduledAt ? i.scheduledAt.split('T')[1]?.substring(0, 5) + ' - ' + new Date(new Date(i.scheduledAt).getTime() + 5400000).toISOString().split('T')[1].substring(0, 5) : '14:00-15:30',
          status: i.result === 'PASS' ? 'completed' : i.result === 'FAIL' ? 'completed' : i.result === 'PENDING' ? 'scheduled' : 'scheduled',
          feedback: i.feedback || '',
        })));
      }
    } catch (e) { console.error(e); }
  };

  const reloadContracts = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const res = await fetch('/api/contracts', { headers });
      const data = await res.json();
      if (res.ok && data.code === 200) {
        setContracts(data.data.map((c: any) => ({
          id: c.id,
          employeeId: c.employeeId,
          employeeName: c.employee?.name || '',
          code: c.contractType || '劳动合同',
          type: c.contractType === 'FIXED_TERM' ? 'labor' : 'consultancy',
          startDate: c.startDate?.split('T')[0] || '',
          endDate: c.endDate?.split('T')[0] || '',
          status: c.status === 'ACTIVE' ? 'active' : 'expired',
        })));
      }
    } catch (e) { console.error(e); }
  };

  const reloadPayslips = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const currentMonth = new Date().toISOString().slice(0, 7);
      const payRes = await fetch(`/api/salary?month=${currentMonth}`, { headers });
      const payData = await payRes.json();
      if (payRes.ok && payData.code === 200) {
        setPayslips(
          payData.data.map((s: any) => ({
            id: s.id,
            employeeId: s.employeeId,
            employeeName: s.employee?.name || '未知员工',
            month: s.month,
            base: Number(s.baseSalary),
            bonus: Number(s.bonus),
            overtimePay: 0,
            socialSecDeduction: Math.round(Number(s.baseSalary) * 0.08),
            taxDeduction: Math.round(Number(s.baseSalary) * 0.02),
            netPay: Number(s.totalSalary),
            status: s.status === 'PAID' ? 'paid' : s.status === 'CONFIRMED' ? 'sent' : 'calculated',
          }))
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddAttendance = async (att: Partial<AttendanceRecord>) => {
    try {
      const headers = {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      };
      const dateStr = att.date || new Date().toISOString().split('T')[0];
      const isClockOut = !!att.clockOutTime;
      const endpoint = isClockOut ? '/api/attendance/clock-out' : '/api/attendance/clock-in';
      const empId = att.employeeId;
      
      await apiCall(endpoint, {
        method: 'POST',
        body: JSON.stringify({ date: dateStr, ...(empId && { employeeId: empId }) })
      });
      await reloadAttendance();
    } catch (e: any) {
      console.error('Error adding attendance:', e);
      alert(`打卡失败: ${e.message}`);
    }
  };

  const handleUpdateAttendance = async (id: string, fields: Partial<AttendanceRecord>) => {
    if (fields.clockOutTime) {
      try {
        await apiCall('/api/attendance/clock-out', {
          method: 'POST',
          body: JSON.stringify({ date: new Date().toISOString().split('T')[0] })
        });
        await reloadAttendance();
      } catch (e: any) {
        console.error('Error updating attendance:', e);
        alert(`打卡失败: ${e.message}`);
      }
    }
  };

  const handleAddLeaveRequest = async (dto: { employeeId: string; leaveType: string; startDate: string; endDate: string; reason: string }) => {
    try {
      await apiCall('/api/leave-requests', {
        method: 'POST',
        body: JSON.stringify(dto)
      });
      await reloadLeaveRequests();
    } catch (e: any) {
      console.error('Error adding leave request:', e);
      alert(`提交请假失败: ${e.message}`);
    }
  };

  const handleApproveLeaveRequest = async (id: string, approved: boolean) => {
    try {
      await apiCall(`/api/leave-requests/${id}/approve`, {
        method: 'PUT',
        body: JSON.stringify({ approved })
      });
      await reloadLeaveRequests();
    } catch (e: any) {
      console.error('Error approving leave request:', e);
      alert(`审批请假失败: ${e.message}`);
    }
  };

  // Payroll Handlers
  const handleAddPayslip = async (slip: Partial<PaySlipRecord>) => {
    try {
      await apiCall('/api/salary', {
        method: 'POST',
        body: JSON.stringify({
          employeeId: slip.employeeId,
          month: slip.month || new Date().toISOString().slice(0, 7),
          baseSalary: slip.base || 10000,
          bonus: slip.bonus || 2000,
          totalSalary: slip.netPay || 10800,
        })
      });
      await reloadPayslips();
    } catch (e: any) {
      console.error('Error adding payslip:', e);
      alert(`添加薪资单失败: ${e.message}`);
    }
  };

  const handleUpdatePayslip = async (id: string, fields: Partial<PaySlipRecord>) => {
    if (fields.status === 'paid' || fields.status === 'sent') {
      try {
        await apiCall(`/api/salary/${id}/confirm`, {
          method: 'PUT'
        });
        await reloadPayslips();
      } catch (e: any) {
        console.error('Error updating payslip:', e);
        alert(`确认薪资失败: ${e.message}`);
      }
    }
  };

  // Approval handlers
  const handleApproveRequest = async (instanceId: string, approved: boolean, comment?: string) => {
    try {
      await apiCall(`/api/approvals/instances/${instanceId}/process`, {
        method: 'PUT',
        body: JSON.stringify({ action: approved ? 'APPROVE' : 'REJECT', comment })
      });
      // Reload pending approvals
      const approvalsRes = await apiCall('/api/approvals/pending');
      setPendingApprovals(approvalsRes.data || []);
      alert(approved ? '审批通过' : '已驳回');
    } catch (e: any) {
      console.error('Error processing approval:', e);
      alert(`审批操作失败: ${e.message}`);
    }
  };

  // Reload departments from backend
  const reloadDepartments = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const deptRes = await fetch('/api/departments', { headers });
      const deptData = await deptRes.json();
      if (deptRes.ok && deptData.code === 200) {
        const flattenDepartments = (depts: any[]): Department[] => {
          let result: Department[] = [];
          for (const d of depts) {
            result.push({
              id: d.id,
              name: d.departmentName,
              parentId: d.parentId || undefined,
              managerId: d.managerId || undefined,
              managerName: d.managedBy?.name || undefined,
              status: d.status === 1 ? 'active' : 'inactive',
              employeeCount: d.employees?.length || d._count?.employees || 0,
            });
            if (d.children && d.children.length > 0) {
              result = [...result, ...flattenDepartments(d.children)];
            }
          }
          return result;
        };
        setDepartments(flattenDepartments(deptData.data));
      }
    } catch (err) {
      console.error('Error reloading departments:', err);
    }
  };

  // Organization edits via API
  const handleAddDepartment = async (dept: Partial<Department>) => {
    try {
      const response = await fetch('/api/departments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          departmentName: dept.name || '新开发中心',
          parentId: dept.parentId || null,
          status: 1,
        }),
      });

      const resData = await response.json();
      if (response.ok && resData.code === 200) {
        await reloadDepartments();
      } else {
        alert(resData.message || '新增部门失败');
      }
    } catch (err) {
      alert('保存失败，无法连接到后端服务器');
    }
  };

  const handleUpdateDepartment = async (id: string, fields: Partial<Department>) => {
    try {
      const response = await fetch(`/api/departments/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          departmentName: fields.name,
          parentId: fields.parentId || null,
          managerId: fields.managerId || null,
          status: fields.status === 'active' ? 1 : 0,
        }),
      });

      const resData = await response.json();
      if (response.ok && resData.code === 200) {
        await reloadDepartments();
      } else {
        alert(resData.message || '更新部门失败');
      }
    } catch (err) {
      alert('保存失败，无法连接到后端服务器');
    }
  };

  const handleDeleteDepartment = (id: string) => {
    const dept = departments.find(d => d.id === id);
    showConfirm({
      title: '确认删除用人部门科室？',
      message: `您正在申请删除部门 [${dept?.name || ''}]。此操作将彻底剔除此架构节点，请确保该部门内已无下辖在职员工或子级科室，此操作不可逆。`,
      confirmText: '确认彻底删除',
      type: 'danger',
      onConfirm: async () => {
        try {
          const response = await fetch(`/api/departments/${id}`, {
            method: 'DELETE',
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          const resData = await response.json();
          if (response.ok && resData.code === 200) {
            await reloadDepartments();
          } else {
            alert(resData.message || '删除失败，部门下可能有在职员工或子级科室');
          }
        } catch (err) {
          alert('删除失败，无法连接到后端服务器');
        }
      }
    });
  };

  const handleAddPosition = (pos: Partial<Position>) => {
    const newPos: Position = {
      id: `pos-${Date.now()}`,
      title: pos.title || '职位名',
      departmentId: pos.departmentId || 'dept-2',
      departmentName: pos.departmentName || '研发中心',
      responsibilities: pos.responsibilities || '职责说明',
      requirements: pos.requirements || '任职要求',
      gradeId: pos.gradeId || 'g-1'
    };
    setPositions(prev => [...prev, newPos]);
  };

  const handleDeletePosition = (id: string) => {
    const pos = positions.find(p => p.id === id);
    showConfirm({
      title: '确认注销当前岗位编制？',
      message: `确认注销岗位 [${pos?.title || ''}] 及其对应的职能描述？注销后相关招聘和调动方案将不可选配此岗位。`,
      confirmText: '确认注销岗位',
      type: 'danger',
      onConfirm: () => {
        setPositions(prev => prev.filter(p => p.id !== id));
      }
    });
  };

  const handleUpdateGrade = (id: string, fields: Partial<Grade>) => {
    setGrades(prev => prev.map(g => g.id === id ? { ...g, ...fields } : g));
  };

  if (!token) {
    return <Login onLoginSuccess={handleLoginSuccess} darkMode={darkMode} />;
  }

  return (
    <div
      className={`flex h-screen w-screen overflow-hidden ${
        darkMode ? 'bg-zinc-950 text-zinc-100' : 'bg-slate-50 text-slate-800'
      }`}
    >
      {/* 1. Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        username={username || ''}
        onLogout={handleLogout}
      />

      {/* 2. Main content viewport */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Upper Header banner with breadcrumb */}
        <header className={`px-6 py-4 flex justify-between items-center ${
          darkMode ? 'bg-zinc-900' : 'bg-white'
        }`}>
          <div className="text-sm font-bold uppercase tracking-wider opacity-75">
            {activeTab === 'workbench' && '工作台 / 仪表盘'}
            {activeTab === 'organization' && '企业架构 / 组织及职位体系'}
            {activeTab === 'personnel' && '核心人事 / 员工生命周期管理'}
            {activeTab === 'recruitment' && '端到端招聘 / AI 匹配评估'}
            {activeTab === 'contract' && '合同与保密协议续签管理'}
            {activeTab === 'attendance' && 'GPS 考勤打卡与综合排班表'}
            {activeTab === 'payroll' && '薪酬体系 / 月度核算与直连发放'}
            {activeTab === 'performance' && 'KPI & OKR 绩效量化评估'}
            {activeTab === 'training' && '内部培训 / 课件讲义与考试测验'}
            {activeTab === 'benefits' && '福利发放 / 弹性体检商业医疗补充'}
            {activeTab === 'workflow' && '多级行政工作流签批'}
            {activeTab === 'analytics' && '数据大盘 / 学历、人员流动分析'}
            {activeTab === 'system' && '系统管理 / 安全合规审计与角色'}
            {activeTab === 'ai-assistant' && 'AI HR 智能大模型助手脑'}
            {activeTab === 'risk-radar' && 'AI 主动洞察引擎 / 组织风险雷达'}
          </div>

          <div className="text-xs opacity-60 flex items-center gap-2 font-mono">
            <span>Server Sync Time: UTC 2026-07-07</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          </div>
        </header>
        <div className="h-[1px] w-full bg-gradient-to-r from-slate-200 via-slate-200/30 to-transparent dark:from-zinc-800 dark:via-zinc-800/30 dark:to-transparent" />

        {/* Dynamic Inner Main Container */}
        <main className="flex-1 overflow-y-auto p-6">
          {isTabLoading ? (
            <SkeletonLoader 
              type={
                activeTab === 'workbench' || activeTab === 'training' || activeTab === 'benefits' || activeTab === 'risk-radar'
                  ? 'grid' 
                  : activeTab === 'analytics' 
                  ? 'chart' 
                  : activeTab === 'organization' || activeTab === 'contract' || activeTab === 'attendance' || activeTab === 'payroll' || activeTab === 'system'
                  ? 'table' 
                  : 'detail'
              } 
              darkMode={darkMode} 
            />
          ) : (
            <>
              {activeTab === 'workbench' && (
            <Workbench
              employees={employees}
              onboarding={onboarding}
              regularization={regularization}
              promotion={promotion}
              resignation={resignation}
              onApproveRegularization={handleWorkbenchApproveRegularization}
              onApprovePromotion={handleWorkbenchApprovePromotion}
              onApproveResignation={handleWorkbenchApproveResignation}
              onApproveOnboarding={handleWorkbenchApproveOnboarding}
              darkMode={darkMode}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'organization' && (
            <Organization
              departments={departments}
              positions={positions}
              grades={grades}
              employees={employees}
              onAddDepartment={handleAddDepartment}
              onUpdateDepartment={handleUpdateDepartment}
              onDeleteDepartment={handleDeleteDepartment}
              onAddPosition={handleAddPosition}
              onDeletePosition={handleDeletePosition}
              onUpdateGrade={handleUpdateGrade}
              darkMode={darkMode}
            />
          )}

          {activeTab === 'personnel' && (
            <Personnel
              employees={employees}
              departments={departments}
              positions={positions}
              grades={grades}
              onboarding={onboarding}
              regularization={regularization}
              promotion={promotion}
              resignation={resignation}
              onAddEmployee={handleAddEmployee}
              onUpdateEmployee={handleUpdateEmployee}
              onInitiatePromotion={handleInitiatePromotion}
              onInitiateResignation={handleInitiateResignation}
              onAddOnboarding={handleAddOnboarding}
              onAddRegularization={handleAddRegularization}
              payslips={payslips}
              attendance={attendance}
              contracts={contracts}
              darkMode={darkMode}
            />
          )}

          {activeTab === 'recruitment' && (
            <Recruitment
              recruitmentDemands={recruitmentDemands}
              resumes={resumes}
              interviews={interviews}
              offers={offers}
              positions={positions}
              onAddDemand={handleAddDemand}
              onUpdateDemand={handleUpdateDemand}
              onAddResume={handleAddResume}
              onUpdateResume={handleUpdateResume}
              onAddInterview={handleAddInterview}
              onUpdateInterview={handleUpdateInterview}
              onAddOffer={handleAddOffer}
              onUpdateOffer={handleUpdateOffer}
              darkMode={darkMode}
              token={token || ''}
            />
          )}

          {activeTab === 'contract' && (
            <ContractModule
              contracts={contracts}
              employees={employees}
              onAddContract={handleAddContract}
              onUpdateContract={handleUpdateContract}
              darkMode={darkMode}
            />
          )}

          {activeTab === 'attendance' && (
            <AttendanceModule
              attendance={attendance}
              employees={employees}
              leaveRequests={leaveRequests}
              onAddAttendance={handleAddAttendance}
              onUpdateAttendance={handleUpdateAttendance}
              onAddLeaveRequest={handleAddLeaveRequest}
              onApproveLeaveRequest={handleApproveLeaveRequest}
              darkMode={darkMode}
              token={token || ''}
            />
          )}

          {activeTab === 'payroll' && (
            <PayrollModule
              payslips={payslips}
              employees={employees}
              attendance={attendance}
              onAddPayslip={handleAddPayslip}
              onUpdatePayslip={handleUpdatePayslip}
              darkMode={darkMode}
            />
          )}

          {activeTab === 'performance' && (
            <PerformanceModule
              employees={employees}
              onUpdateEmployee={handleUpdateEmployee}
              onSubmitEvaluation={handleSubmitEvaluation}
              darkMode={darkMode}
            />
          )}

          {activeTab === 'training' && (
            <TrainingModule
              employees={employees}
              courses={trainingCourses.map((tc: any) => ({
                id: tc.id, title: tc.title, lecturer: tc.trainer || tc.teacher || '',
                credits: Math.round((tc.durationHours || tc.duration || 60) / 60),
                date: tc.date || '',
                category: tc.category === 'onboarding' ? 'onboarding' as const : tc.category === 'management' ? 'management' as const : 'professional' as const,
                attendeesCount: tc.enrolledCount || 0,
              }))}
              onCreateCourse={handleCreateCourse}
              onEnrollCourse={handleEnrollTraining}
              darkMode={darkMode}
            />
          )}

          {activeTab === 'benefits' && (
            <BenefitsModule
              employees={employees}
              welfareRecords={benefits.map((b: any) => ({ id: b.id, name: b.name, type: b.type || 'OTHER', amount: b.amount || 0 }))}
              onClaimWelfare={handleClaimWelfare}
              darkMode={darkMode}
            />
          )}

          {activeTab === 'workflow' && (
            <WorkflowModule
              onboarding={onboarding}
              regularization={regularization}
              promotion={promotion}
              resignation={resignation}
              onUpdateOnboarding={(id, fields) => setOnboarding(prev => prev.map(o => o.id === id ? { ...o, ...fields } : o))}
              onUpdateRegularization={(id, fields) => setRegularization(prev => prev.map(r => r.id === id ? { ...r, ...fields } : r))}
              onUpdatePromotion={(id, fields) => setPromotion(prev => prev.map(p => p.id === id ? { ...p, ...fields } : p))}
              onUpdateResignation={(id, fields) => setResignation(prev => prev.map(r => r.id === id ? { ...r, ...fields } : r))}
              onApproveRegularization={handleApproveRegularization}
              onApprovePromotion={handleApprovePromotion}
              onApproveResignation={handleApproveResignation}
              darkMode={darkMode}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsModule
              employees={employees}
              departments={departments}
              darkMode={darkMode}
              dashboardData={dashboardData}
            />
          )}

          {activeTab === 'system' && (
            <SystemModule
              darkMode={darkMode}
              token={token || ''}
            />
          )}

          {activeTab === 'login' && (
            <Login onLoginSuccess={handleLoginSuccess} darkMode={darkMode} />
          )}

          {activeTab === 'ai-assistant' && (
            <AIAssistant
              employees={employees}
              darkMode={darkMode}
              token={token || ''}
            />
          )}

          {activeTab === 'risk-radar' && (
            <ErrorBoundary label="组织风险雷达">
              <RiskRadar
                darkMode={darkMode}
                token={token || ''}
              />
            </ErrorBoundary>
          )}

            </>
          )}
        </main>
      </div>

      {/* Global Unified Confirm Dialog */}
      <ConfirmDialog
        isOpen={confirmState.isOpen}
        title={confirmState.title}
        message={confirmState.message}
        confirmText={confirmState.confirmText}
        cancelText={confirmState.cancelText}
        type={confirmState.type}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState(prev => ({ ...prev, isOpen: false }))}
        darkMode={darkMode}
      />
    </div>
  );
}
