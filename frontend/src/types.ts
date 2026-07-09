export interface Department {
  id: string;
  name: string;
  parentId?: string;
  managerId?: string;
  managerName?: string;
  status: 'active' | 'inactive';
  employeeCount: number;
  budgetHeadcount?: number;
}

export interface Position {
  id: string;
  title: string;
  departmentId: string;
  departmentName: string;
  responsibilities: string;
  requirements: string;
  gradeId: string;
}

export interface Grade {
  id: string;
  level: string; // e.g. T1, T2, M1, M2
  name: string; // e.g. Junior, Senior, Manager
  minSalary: number;
  maxSalary: number;
  promotionRules: string;
}

export interface Employee {
  id: string;
  name: string;
  avatar?: string;
  departmentId: string;
  departmentName: string;
  positionId: string;
  positionTitle: string;
  gradeId: string;
  gradeLevel: string;
  email: string;
  phone: string;
  status: 'active' | 'probation' | 'inactive';
  onboardingDate: string;
  contractStartDate: string;
  contractEndDate: string;
  baseSalary: number;
  bonusSalary: number;
  resumeUrl?: string;
  education?: string;
  history: {
    date: string;
    type: 'onboarding' | 'promotion' | 'transfer' | 'salary_change' | 'regularization';
    description: string;
  }[];
}

export interface OnboardingTask {
  id: string;
  employeeName: string;
  positionTitle: string;
  departmentName: string;
  status: 'pending' | 'approved' | 'rejected';
  collectedDocs: string[]; // ['ID Card', 'Degree', 'Resign Certificate']
  tasks: { title: string; assignedTo: string; done: boolean }[];
  date: string;
}

export interface RegularizationRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  departmentName: string;
  positionTitle: string;
  onboardingDate: string;
  status: 'pending' | 'approved' | 'rejected';
  selfEvaluation: string;
  managerEvaluation?: string;
  date: string;
}

export interface PromotionRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  currentTitle: string;
  targetTitle: string;
  currentGrade: string;
  targetGrade: string;
  status: 'pending' | 'approved' | 'rejected';
  reason: string;
  date: string;
}

export interface ResignationRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  departmentName: string;
  positionTitle: string;
  status: 'pending' | 'approved' | 'rejected';
  reason: string;
  handoverStatus: 'pending' | 'completed';
  lastDate: string;
  date: string;
}

export interface RecruitmentDemand {
  id: string;
  title: string;
  departmentName: string;
  headcount: number;
  urgency: 'high' | 'medium' | 'low';
  status: 'pending' | 'recruiting' | 'filled' | 'closed';
  description: string;
  requirements: string;
}

export interface CandidateResume {
  id: string;
  name: string;
  gender: string;
  education: string;
  experienceYears: number;
  currentCompany?: string;
  currentTitle?: string;
  skills: string[];
  status: 'new' | 'screened' | 'interviewing' | 'offered' | 'rejected';
  interviewFeedback?: string;
  score?: number;
  matchReason?: string;
}

export interface InterviewRecord {
  id: string;
  candidateId: string;
  candidateName: string;
  positionTitle: string;
  interviewerName: string;
  date: string;
  timeSlot: string;
  status: 'scheduled' | 'completed' | 'canceled';
  rating?: number; // 1-5
  feedback?: string;
}

export interface OfferRecord {
  id: string;
  candidateId: string;
  candidateName: string;
  positionTitle: string;
  departmentName: string;
  salary: number;
  status: 'draft' | 'pending_approval' | 'sent' | 'accepted' | 'declined';
  date: string;
}

export interface ContractRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  code: string;
  type: 'labor' | 'confidentiality' | 'training' | 'consultancy';
  startDate: string;
  endDate: string;
  status: 'active' | 'expiring_soon' | 'expired' | 'terminated';
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  clockInTime?: string;
  clockOutTime?: string;
  status: 'normal' | 'late' | 'early_leave' | 'absent' | 'leave' | 'overtime';
  latitude?: number;
  longitude?: number;
}

export interface PaySlipRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  month: string; // YYYY-MM
  base: number;
  bonus: number;
  overtimePay: number;
  socialSecDeduction: number;
  taxDeduction: number;
  netPay: number;
  status: 'draft' | 'calculated' | 'sent' | 'paid';
}

export interface SalaryChangeLog {
  id: string;
  employeeName: string;
  oldSalary: number;
  newSalary: number;
  reason: string;
  operator: string;
  date: string;
}

export interface PerformancePlan {
  id: string;
  employeeName: string;
  cycleName: string; // e.g. 2026 Q2
  type: 'KPI' | 'OKR';
  objectives: { title: string; target: string; weight: number; selfScore?: number; managerScore?: number }[];
  status: 'draft' | 'active' | 'self_evaluating' | 'manager_evaluating' | 'completed';
  finalScore?: number;
  grade?: 'S' | 'A' | 'B' | 'C' | 'D';
}

export interface TrainingCourse {
  id: string;
  title: string;
  trainer: string;
  date: string;
  durationHours: number;
  status: 'upcoming' | 'ongoing' | 'completed';
  enrolledCount: number;
  category: 'onboarding' | 'technical' | 'management' | 'compliance';
}

export interface ExamRecord {
  id: string;
  courseTitle: string;
  questionsCount: number;
  questions: { id: string; question: string; options: string[]; answerIndex: number }[];
}

export interface BenefitConfig {
  id: string;
  name: string;
  companyRate: number; // percentage
  employeeRate: number; // percentage
  description: string;
}

export interface ApprovalFlow {
  id: string;
  name: string;
  triggerType: 'leave' | 'onboarding' | 'regularization' | 'promotion' | 'resignation' | 'recruitment' | 'offer';
  steps: { role: string; userName?: string; durationDays: number }[];
  status: 'active' | 'inactive';
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  leaveType: string; // 'ANNUAL', 'SICK', 'MATERNITY', 'PATERNITY', 'PERSONAL'
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

