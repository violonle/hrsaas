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
  ApprovalFlow
} from './types';

export const initialDepartments: Department[] = [
  { id: 'dept-1', name: '总经办', parentId: undefined, managerId: 'emp-1', managerName: '章建国', status: 'active', employeeCount: 3 },
  { id: 'dept-2', name: '研发中心', parentId: 'dept-1', managerId: 'emp-2', managerName: '刘卓越', status: 'active', employeeCount: 15 },
  { id: 'dept-3', name: '产品与设计部', parentId: 'dept-2', managerId: 'emp-3', managerName: '苏格拉', status: 'active', employeeCount: 6 },
  { id: 'dept-4', name: '人力资源部', parentId: 'dept-1', managerId: 'emp-4', managerName: '王舒雅', status: 'active', employeeCount: 4 },
  { id: 'dept-5', name: '市场销售部', parentId: 'dept-1', managerId: 'emp-5', managerName: '张傲天', status: 'active', employeeCount: 12 },
  { id: 'dept-6', name: '财务部', parentId: 'dept-1', managerId: 'emp-6', managerName: '李清照', status: 'active', employeeCount: 3 }
];

export const initialGrades: Grade[] = [
  { id: 'g-1', level: 'P1', name: '助理工程师', minSalary: 6000, maxSalary: 10000, promotionRules: '完成入职培训并通过试用期考核，独立解决日常基础问题' },
  { id: 'g-2', level: 'P2', name: '初级工程师', minSalary: 9000, maxSalary: 15000, promotionRules: '在指导下对模块进行独立开发，拥有1年以上项目实战经验' },
  { id: 'g-3', level: 'P3', name: '中级工程师', minSalary: 14000, maxSalary: 25000, promotionRules: '独立主导中型模块开发，能解决高并发或系统性能瓶颈问题' },
  { id: 'g-4', level: 'P4', name: '高级工程师', minSalary: 22000, maxSalary: 40000, promotionRules: '负责核心架构设计，具备跨部门技术协调能力，有专利或开源贡献者优先' },
  { id: 'g-5', level: 'M1', name: '基层管理者', minSalary: 18000, maxSalary: 30000, promotionRules: '具备出色的团队协作和项目管理能力，带领5人以上团队达成业务目标' },
  { id: 'g-6', level: 'M2', name: '中层管理者', minSalary: 28000, maxSalary: 55000, promotionRules: '具备宏观业务视野与战略拆解能力，带领15人以上团队达成核心财务目标' }
];

export const initialPositions: Position[] = [
  { id: 'pos-1', title: '首席执行官', departmentId: 'dept-1', departmentName: '总经办', responsibilities: '全面负责公司战略规划与日常经营决策。', requirements: '10年以上互联网高管经验，杰出的战略眼光。', gradeId: 'g-6' },
  { id: 'pos-2', title: '前端架构师', departmentId: 'dept-2', departmentName: '研发中心', responsibilities: '负责公司前端基建、通用框架及体验优化。', requirements: '5年以上前端经验，精通React/Vite及微前端架构。', gradeId: 'g-4' },
  { id: 'pos-3', title: '高级产品经理', departmentId: 'dept-3', departmentName: '产品与设计部', responsibilities: '主导HR系统产品的生命周期管理，拆解业务指标。', requirements: '3年以上产品设计经验，有中大型B端Saas经验优先。', gradeId: 'g-3' },
  { id: 'pos-4', title: '人力资源总监', departmentId: 'dept-4', departmentName: '人力资源部', responsibilities: '统筹人力资源六大模块建设，构建企业文化与组织人才。', requirements: '8年以上HR管理背景，擅长三支柱模型建设。', gradeId: 'g-6' },
  { id: 'pos-5', title: '销售总监', departmentId: 'dept-5', departmentName: '市场销售部', responsibilities: '开拓企业级SaaS客户，带领销售团队完成百万级业绩。', requirements: '5年以上大客户销售经验，具有丰富政企资源。', gradeId: 'g-6' },
  { id: 'pos-6', title: '高级前端工程师', departmentId: 'dept-2', departmentName: '研发中心', responsibilities: '负责HR系统核心前端功能实现。', requirements: '3年以上React经验，代码洁癖，关注交互体验。', gradeId: 'g-3' }
];

export const initialEmployees: Employee[] = [
  {
    id: 'emp-1',
    name: '章建国',
    email: 'ceo@company.com',
    phone: '13800000001',
    departmentId: 'dept-1',
    departmentName: '总经办',
    positionId: 'pos-1',
    positionTitle: '首席执行官',
    gradeId: 'g-6',
    gradeLevel: 'M2',
    status: 'active',
    onboardingDate: '2020-01-01',
    contractStartDate: '2023-01-01',
    contractEndDate: '2028-01-01',
    baseSalary: 50000,
    bonusSalary: 20000,
    history: [
      { date: '2020-01-01', type: 'onboarding', description: '作为公司联合创始人及首席执行官入职。' }
    ]
  },
  {
    id: 'emp-2',
    name: '刘卓越',
    email: 'tech_director@company.com',
    phone: '13800000002',
    departmentId: 'dept-2',
    departmentName: '研发中心',
    positionId: 'pos-2',
    positionTitle: '前端架构师',
    gradeId: 'g-4',
    gradeLevel: 'P4',
    status: 'active',
    onboardingDate: '2022-03-15',
    contractStartDate: '2022-03-15',
    contractEndDate: '2025-03-14',
    baseSalary: 35000,
    bonusSalary: 8000,
    history: [
      { date: '2022-03-15', type: 'onboarding', description: '入职担任前端高级开发工程师（P3级）。' },
      { date: '2024-01-01', type: 'promotion', description: '凭借在HRM系统架构重构中的卓越贡献晋升为前端架构师（P4级）。' }
    ]
  },
  {
    id: 'emp-3',
    name: '苏格拉',
    email: 'su@company.com',
    phone: '13800000003',
    departmentId: 'dept-3',
    departmentName: '产品与设计部',
    positionId: 'pos-3',
    positionTitle: '高级产品经理',
    gradeId: 'g-3',
    gradeLevel: 'P3',
    status: 'active',
    onboardingDate: '2023-05-10',
    contractStartDate: '2023-05-10',
    contractEndDate: '2026-05-09',
    baseSalary: 18000,
    bonusSalary: 4000,
    history: [
      { date: '2023-05-10', type: 'onboarding', description: '正式加入公司产品设计部，负责B端主流程产品规划。' }
    ]
  },
  {
    id: 'emp-4',
    name: '王舒雅',
    email: 'hr_director@company.com',
    phone: '13800000004',
    departmentId: 'dept-4',
    departmentName: '人力资源部',
    positionId: 'pos-4',
    positionTitle: '人力资源总监',
    gradeId: 'g-6',
    gradeLevel: 'M2',
    status: 'active',
    onboardingDate: '2021-06-01',
    contractStartDate: '2024-06-01',
    contractEndDate: '2027-06-01',
    baseSalary: 28000,
    bonusSalary: 6000,
    history: [
      { date: '2021-06-01', type: 'onboarding', description: '作为人力资源总监加入，主导完成了薪酬绩效大重构。' }
    ]
  },
  {
    id: 'emp-5',
    name: '张傲天',
    email: 'sales@company.com',
    phone: '13800000005',
    departmentId: 'dept-5',
    departmentName: '市场销售部',
    positionId: 'pos-5',
    positionTitle: '销售总监',
    gradeId: 'g-6',
    gradeLevel: 'M2',
    status: 'active',
    onboardingDate: '2023-02-12',
    contractStartDate: '2023-02-12',
    contractEndDate: '2026-02-11',
    baseSalary: 25000,
    bonusSalary: 15000,
    history: [
      { date: '2023-02-12', type: 'onboarding', description: '入职担任华东区销售总监。' }
    ]
  },
  {
    id: 'emp-6',
    name: '李清照',
    email: 'finance@company.com',
    phone: '13800000006',
    departmentId: 'dept-6',
    departmentName: '财务部',
    positionId: 'pos-6',
    positionTitle: '高级财务分析师',
    gradeId: 'g-3',
    gradeLevel: 'P3',
    status: 'active',
    onboardingDate: '2022-11-01',
    contractStartDate: '2022-11-01',
    contractEndDate: '2025-10-31',
    baseSalary: 17000,
    bonusSalary: 3000,
    history: [
      { date: '2022-11-01', type: 'onboarding', description: '入职财务部，主管全面预算与成本核算工作。' }
    ]
  },
  {
    id: 'emp-7',
    name: '周杰伦',
    email: 'jay@company.com',
    phone: '13800000007',
    departmentId: 'dept-2',
    departmentName: '研发中心',
    positionId: 'pos-6',
    positionTitle: '高级前端工程师',
    gradeId: 'g-3',
    gradeLevel: 'P3',
    status: 'probation',
    onboardingDate: '2026-05-01',
    contractStartDate: '2026-05-01',
    contractEndDate: '2029-04-30',
    baseSalary: 19000,
    bonusSalary: 3500,
    history: [
      { date: '2026-05-01', type: 'onboarding', description: '入职研发中心担任前端工程师，进入3个月试用期。' }
    ]
  }
];

export const initialOnboarding: OnboardingTask[] = [
  {
    id: 'onb-1',
    employeeName: '周杰伦',
    positionTitle: '高级前端工程师',
    departmentName: '研发中心',
    status: 'pending',
    collectedDocs: ['身价证明', '最高学历毕业证书', '前公司离职证明'],
    tasks: [
      { title: '入职合同签署', assignedTo: '王舒雅', done: true },
      { title: '工位设备分配及网络配置', assignedTo: '系统管理员', done: true },
      { title: '研发环境及项目权限开通', assignedTo: '刘卓越', done: false },
      { title: '入职一对一谈话(HRBP)', assignedTo: '人力资源部', done: false }
    ],
    date: '2026-05-01'
  },
  {
    id: 'onb-2',
    employeeName: '林俊杰',
    positionTitle: '初级交互设计师',
    departmentName: '产品与设计部',
    status: 'approved',
    collectedDocs: ['身份证复印件', '本科学位证'],
    tasks: [
      { title: '入职登记表填写', assignedTo: '王舒雅', done: true },
      { title: '设计软件 Figma 企业版账号分配', assignedTo: '苏格拉', done: true }
    ],
    date: '2026-06-15'
  }
];

export const initialRegularization: RegularizationRequest[] = [
  {
    id: 'reg-1',
    employeeId: 'emp-7',
    employeeName: '周杰伦',
    departmentName: '研发中心',
    positionTitle: '高级前端工程师',
    onboardingDate: '2026-05-01',
    status: 'pending',
    selfEvaluation: '在试用期的两个月中，我积极融入研发团队，完成了HRM考勤、薪资两大前端模块的精细化重构。优化了大表单渲染速度，页面卡顿时间降低了40%。同时，我严格遵守团队代码规范，期待能够按期转正并和团队一起打造更高品质的企业SaaS服务。',
    managerEvaluation: '周杰伦入职以来表现极其优异，对核心技术攻坚效率极高，协作态度良好，符合并超出了高级前端的期望。建议予以按期转正。',
    date: '2026-07-01'
  }
];

export const initialPromotion: PromotionRequest[] = [
  {
    id: 'prm-1',
    employeeId: 'emp-3',
    employeeName: '苏格拉',
    currentTitle: '高级产品经理',
    targetTitle: '资深产品经理',
    currentGrade: 'g-3 (P3)',
    targetGrade: 'g-4 (P4)',
    status: 'pending',
    reason: '苏格拉在过去一年主导了公司级AI助手方案的商业化落地，帮助平台用户留存率提高了18%，并获得了客户的一致好评。其产品规划及执行能力已达到资深产品(P4)的标准。',
    date: '2026-07-05'
  }
];

export const initialResignation: ResignationRequest[] = [
  {
    id: 'rsg-1',
    employeeId: 'emp-6',
    employeeName: '李清照',
    departmentName: '财务部',
    positionTitle: '高级财务分析师',
    status: 'pending',
    reason: '由于家庭原因，需要移居异地生活，无法继续在本地全职办公。非常感谢公司多年来的培养和照顾。',
    handoverStatus: 'pending',
    lastDate: '2026-08-01',
    date: '2026-07-02'
  }
];

export const initialRecruitmentDemands: RecruitmentDemand[] = [
  {
    id: 'rec-1',
    title: '资深Java后端专家',
    departmentName: '研发中心',
    headcount: 2,
    urgency: 'high',
    status: 'recruiting',
    description: '负责云原生HR系统的底层高并发引擎、业务流组件设计，保证微服务架构的高可用性。',
    requirements: '5年以上Java底座开发经验，深刻理解Spring Cloud、Netty及高吞吐MQ，有大规模集群调优背景优先。'
  },
  {
    id: 'rec-2',
    title: '资深HRBP经理',
    departmentName: '人力资源部',
    headcount: 1,
    urgency: 'medium',
    status: 'pending',
    description: '深入了解研发部门的业务发展与人力需求，提供端到端的招聘、绩效、人才发展闭环服务。',
    requirements: '3年以上互联网行业HRBP经验，优秀的同理心与跨部门沟通和推动能力。'
  }
];

export const initialResumes: CandidateResume[] = [
  {
    id: 'res-1',
    name: '陈奕迅',
    gender: '男',
    education: '香港大学 计算机硕士',
    experienceYears: 6,
    currentCompany: '网易云音乐',
    currentTitle: '高级Java专家',
    skills: ['Spring Boot', 'Redis', 'Kafka', 'MySQL', 'Dubbo'],
    status: 'interviewing',
    score: 88,
    matchReason: '简历匹配度极高。拥有知名互联网音乐大厂的核心交易微服务重构经验，对高并发和数据库读写分离有深刻理解。'
  },
  {
    id: 'res-2',
    name: '王菲',
    gender: '女',
    education: '复旦大学 人力资源本科',
    experienceYears: 4,
    currentCompany: '字节跳动',
    currentTitle: '研发部HRBP',
    skills: ['人才测评', '敏捷教练', '绩效追踪', '高管寻访'],
    status: 'screened',
    score: 92,
    matchReason: '曾对口服务200+规模的研发中心，能深度与技术Leader共创人才标准，极强的沟通感染力。'
  },
  {
    id: 'res-3',
    name: '张学友',
    gender: '男',
    education: '西安交通大学 软件工程学士',
    experienceYears: 2,
    currentCompany: '美团',
    currentTitle: '初级后端开发',
    skills: ['Java', 'Spring Cloud', 'SQL'],
    status: 'new'
  }
];

export const initialInterviews: InterviewRecord[] = [
  {
    id: 'int-1',
    candidateId: 'res-1',
    candidateName: '陈奕迅',
    positionTitle: '资深Java后端专家',
    interviewerName: '刘卓越',
    date: '2026-07-08',
    timeSlot: '14:00 - 15:30',
    status: 'scheduled'
  }
];

export const initialOffers: OfferRecord[] = [
  {
    id: 'off-1',
    candidateId: 'res-2',
    candidateName: '王菲',
    positionTitle: '资深HRBP经理',
    departmentName: '人力资源部',
    salary: 22000,
    status: 'pending_approval',
    date: '2026-07-06'
  }
];

export const initialContracts: ContractRecord[] = [
  { id: 'con-1', employeeId: 'emp-1', employeeName: '章建国', code: '劳动合同-CEO-20230101', type: 'labor', startDate: '2023-01-01', endDate: '2028-01-01', status: 'active' },
  { id: 'con-2', employeeId: 'emp-2', employeeName: '刘卓越', code: '劳动合同-DEV-20220315', type: 'labor', startDate: '2022-03-15', endDate: '2025-03-14', status: 'active' },
  { id: 'con-3', employeeId: 'emp-3', employeeName: '苏格拉', code: '保密协议-PROD-20230510', type: 'confidentiality', startDate: '2023-05-10', endDate: '2026-05-09', status: 'expiring_soon' },
  { id: 'con-4', employeeId: 'emp-4', employeeName: '王舒雅', code: '劳动合同-HR-20240601', type: 'labor', startDate: '2024-06-01', endDate: '2027-06-01', status: 'active' }
];

export const initialAttendance: AttendanceRecord[] = [
  { id: 'att-1', employeeId: 'emp-1', employeeName: '章建国', date: '2026-07-06', clockInTime: '08:52', clockOutTime: '18:30', status: 'normal' },
  { id: 'att-2', employeeId: 'emp-2', employeeName: '刘卓越', date: '2026-07-06', clockInTime: '09:05', clockOutTime: '21:12', status: 'normal' },
  { id: 'att-3', employeeId: 'emp-3', employeeName: '苏格拉', date: '2026-07-06', clockInTime: '09:32', clockOutTime: '18:45', status: 'late' },
  { id: 'att-4', employeeId: 'emp-4', employeeName: '王舒雅', date: '2026-07-06', clockInTime: '08:58', clockOutTime: '18:05', status: 'normal' },
  { id: 'att-5', employeeId: 'emp-5', employeeName: '张傲天', date: '2026-07-06', clockInTime: '09:02', clockOutTime: '19:40', status: 'normal' }
];

export const initialPaySlips: PaySlipRecord[] = [
  { id: 'ps-1', employeeId: 'emp-2', employeeName: '刘卓越', month: '2026-06', base: 35000, bonus: 8000, overtimePay: 1200, socialSecDeduction: 3200, taxDeduction: 4500, netPay: 36500, status: 'paid' },
  { id: 'ps-2', employeeId: 'emp-3', employeeName: '苏格拉', month: '2026-06', base: 18000, bonus: 4000, overtimePay: 0, socialSecDeduction: 1800, taxDeduction: 1500, netPay: 18700, status: 'paid' },
  { id: 'ps-3', employeeId: 'emp-4', employeeName: '王舒雅', month: '2026-06', base: 28000, bonus: 6000, overtimePay: 400, socialSecDeduction: 2600, taxDeduction: 3100, netPay: 28700, status: 'calculated' }
];

export const initialSalaryLogs: SalaryChangeLog[] = [
  { id: 'log-1', employeeName: '刘卓越', oldSalary: 28000, newSalary: 35000, reason: '晋升为前端架构师，岗位基薪调整。', operator: '王舒雅', date: '2024-01-01' }
];

export const initialPerformancePlans: PerformancePlan[] = [
  {
    id: 'perf-1',
    employeeName: '刘卓越',
    cycleName: '2026 Q2',
    type: 'OKR',
    status: 'completed',
    finalScore: 4.8,
    grade: 'S',
    objectives: [
      { title: '大客户交付体验重塑', target: 'HRM前端全模块白屏加载速度提升至1.2s内，高频核心模块做到秒开。', weight: 40, selfScore: 4.8, managerScore: 4.9 },
      { title: '前端架构模块化及标准化', target: '抽取至少5个企业通用基础业务库并完成文档输出，降低二次开发成本30%。', weight: 30, selfScore: 4.5, managerScore: 4.7 },
      { title: '团队技术梯队建设', target: '开展不少于4次大组技术分享沙龙，帮带至少2名初中级工程师晋升下一职级。', weight: 30, selfScore: 4.8, managerScore: 4.8 }
    ]
  },
  {
    id: 'perf-2',
    employeeName: '苏格拉',
    cycleName: '2026 Q2',
    type: 'KPI',
    status: 'self_evaluating',
    objectives: [
      { title: 'AI招聘匹配模块设计落地', target: '主导AI大模型简历诊断与自动打分匹配度1.0版本按时于6月底前交付。', weight: 50, selfScore: 4.5 },
      { title: 'Saas多租户配置后台设计', target: '完成租户自主流配置后台交互重写，将客户支持工单下降15%。', weight: 30, selfScore: 4.0 },
      { title: '产品文档与原型规范', target: '建立标准产品敏捷文档体系，保证前后端研发一期评审通过率提升。', weight: 20, selfScore: 4.2 }
    ]
  }
];

export const initialTrainingCourses: TrainingCourse[] = [
  { id: 'tr-1', title: '大厂敏捷开发与HR核心流程精讲', trainer: '苏格拉', date: '2026-07-15', durationHours: 4, status: 'upcoming', enrolledCount: 18, category: 'onboarding' },
  { id: 'tr-2', title: '基于大模型的HR招聘提效实战', trainer: 'AI应用组专聘讲师', date: '2026-06-20', durationHours: 6, status: 'completed', enrolledCount: 32, category: 'technical' },
  { id: 'tr-3', title: '职场心理与高效跨部门沟通艺术', trainer: '王舒雅', date: '2026-07-02', durationHours: 3, status: 'ongoing', enrolledCount: 12, category: 'management' }
];

export const initialExams: ExamRecord[] = [
  {
    id: 'ex-1',
    courseTitle: '基于大模型的HR招聘提效实战 结业测验',
    questionsCount: 4,
    questions: [
      {
        id: 'q1',
        question: '大模型在简历匹配过程中的“幻觉问题”应如何最大程度规避？',
        options: ['完全不给大模型提示词约束', '通过Few-shot（少样本提示）及给定的结构化JSON数据模版进行强硬边界控制', '让大模型自由发挥并开启最大创造力参数', '忽略不计'],
        answerIndex: 1
      },
      {
        id: 'q2',
        question: '关于“智能人才档案流转”的表述中，哪一个是错误的？',
        options: ['系统应支持一键对候选人档案脱敏', 'HR可以任意将未公开的简历群发至外部邮箱', '智能人才档案包含履历、面试日志、技能标签等多维信息', '档案数据需要安全存储及可配置访问权限'],
        answerIndex: 1
      },
      {
        id: 'q3',
        question: '在人事合同管理中，通常提前多少天对即将到期的合同进行自动续签提醒最为合适？',
        options: ['1天', '5天', '30天', '180天'],
        answerIndex: 2
      },
      {
        id: 'q4',
        question: '标准HRD驾驶舱（Dashboard）里的核心“人员流动率”主要是指什么？',
        options: ['在职人数增加率', '期间内流失员工与期初/期末在职比率', '员工在办公室里的走动频繁度', '新入职人数'],
        answerIndex: 1
      }
    ]
  }
];

export const initialBenefits: BenefitConfig[] = [
  { id: 'ben-1', name: '养老保险', companyRate: 16, employeeRate: 8, description: '按照国家法定基数及比例，为正式员工全额足额缴纳。' },
  { id: 'ben-2', name: '公积金 (五险一金核心)', companyRate: 12, employeeRate: 12, description: '最高标准的补充住房公积金缴纳，购房贷款核心支持。' },
  { id: 'ben-3', name: '高端补充商业医疗保险', companyRate: 100, employeeRate: 0, description: '全额报销门诊医疗，含子女连带报销福利，免除后顾之忧。' }
];

export const initialApprovalFlows: ApprovalFlow[] = [
  { id: 'flw-1', name: '新员工转正申请审批流', triggerType: 'regularization', steps: [{ role: 'HRBP初审', userName: '王舒雅', durationDays: 2 }, { role: '部门总监核定', userName: '刘卓越', durationDays: 3 }, { role: '首席执行官终审', userName: '章建国', durationDays: 5 }], status: 'active' },
  { id: 'flw-2', name: '日常病假事假审批流', triggerType: 'leave', steps: [{ role: '直线经理审批', durationDays: 1 }, { role: 'HR考勤备案', userName: '王舒雅', durationDays: 1 }], status: 'active' }
];
