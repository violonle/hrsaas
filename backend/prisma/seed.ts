import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // 1. Create Default Tenant
  const tenant = await prisma.tenant.upsert({
    where: { code: 'corp_default' },
    update: {},
    create: {
      name: 'Default HR Enterprise',
      code: 'corp_default',
      status: 1,
    },
  });
  console.log(`Tenant created: ${tenant.name} (${tenant.id})`);

  // 2. Create Base Roles
  const roles = [
    { name: '超级管理员', code: 'SUPER_ADMIN', desc: '拥有系统所有权限' },
    { name: 'HR管理员', code: 'HR_ADMIN', desc: '负责人事、招聘、薪酬、合同管理' },
    { name: '部门负责人', code: 'DEPT_MANAGER', desc: '负责部门 management、审批与绩效考评' },
    { name: '普通员工', code: 'EMPLOYEE', desc: '提供自助查询、请假申请等功能' },
  ];

  const dbRoles: Record<string, any> = {};
  for (const r of roles) {
    dbRoles[r.code] = await prisma.sysRole.upsert({
      where: { roleCode: r.code },
      update: { roleName: r.name, description: r.desc },
      create: {
        roleName: r.name,
        roleCode: r.code,
        description: r.desc,
        status: 1,
      },
    });
  }
  console.log('Roles seeded.');

  // 3. Define Permissions
  const permissionsList = [
    // Department
    { name: '查询组织部门', code: 'department:read', type: 'API', sort: 1 },
    { name: '编辑组织部门', code: 'department:write', type: 'API', sort: 2 },
    { name: '删除组织部门', code: 'department:delete', type: 'API', sort: 3 },
    // Employee
    { name: '查询员工档案', code: 'employee:read', type: 'API', sort: 10 },
    { name: '编辑员工档案', code: 'employee:write', type: 'API', sort: 11 },
    // Contracts
    { name: '查询员工合同', code: 'contract:read', type: 'API', sort: 20 },
    { name: '编辑员工合同', code: 'contract:write', type: 'API', sort: 21 },
    // Recruitment
    { name: '查询招聘简历', code: 'recruitment:read', type: 'API', sort: 30 },
    { name: '编辑招聘简历', code: 'recruitment:write', type: 'API', sort: 31 },
    // Attendance
    { name: '查询考勤打卡', code: 'attendance:read', type: 'API', sort: 40 },
    { name: '编辑考勤打卡', code: 'attendance:write', type: 'API', sort: 41 },
    // Salary
    { name: '查询薪资档案', code: 'salary:read', type: 'API', sort: 50 },
    { name: '编辑薪资薪酬', code: 'salary:write', type: 'API', sort: 51 },
    // Performance
    { name: '查询绩效考评', code: 'performance:read', type: 'API', sort: 60 },
    { name: '编辑绩效考核', code: 'performance:write', type: 'API', sort: 61 },
    // User & Access
    { name: '查询系统用户', code: 'user:read', type: 'API', sort: 70 },
    { name: '编辑系统用户', code: 'user:write', type: 'API', sort: 71 },
    { name: '权限设置查看', code: 'permission:read', type: 'API', sort: 80 },
    { name: '权限设置编辑', code: 'permission:write', type: 'API', sort: 81 },
    // Risk Radar
    { name: '查询风险雷达', code: 'risk:read', type: 'API', sort: 90 },
    { name: '编辑风险雷达', code: 'risk:write', type: 'API', sort: 91 },
  ];

  const dbPermissions = [];
  for (const p of permissionsList) {
    const perm = await prisma.sysPermission.upsert({
      where: { permissionCode: p.code },
      update: { name: p.name, sort: p.sort },
      create: {
        name: p.name,
        permissionCode: p.code,
        type: p.type,
        sort: p.sort,
        status: 1,
      },
    });
    dbPermissions.push(perm);
  }
  console.log('Permissions seeded.');

  // 4. Link All Permissions to SUPER_ADMIN
  const superAdminRole = dbRoles['SUPER_ADMIN'];
  await prisma.sysRolePermission.deleteMany({
    where: { roleId: superAdminRole.id },
  });
  await prisma.sysRolePermission.createMany({
    data: dbPermissions.map((p) => ({
      roleId: superAdminRole.id,
      permissionId: p.id,
    })),
  });
  console.log('Linked all permissions to SUPER_ADMIN role.');

  // 5. Create Default SUPER_ADMIN User
  const adminUsername = process.env.SEED_ADMIN_USERNAME || 'admin';
  const rawAdminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@123456';
  const hashedPassword = await bcrypt.hash(rawAdminPassword, 10);

  const adminUser = await prisma.sysUser.upsert({
    where: { username: adminUsername },
    update: { password: hashedPassword },
    create: {
      tenantId: tenant.id,
      username: adminUsername,
      password: hashedPassword,
      status: 1,
    },
  });
  console.log(`Admin User created/updated: ${adminUser.username}`);

  // Link Admin User to SUPER_ADMIN role
  const existingUserRole = await prisma.sysUserRole.findUnique({
    where: {
      userId_roleId: {
        userId: adminUser.id,
        roleId: superAdminRole.id,
      },
    },
  });

  if (!existingUserRole) {
    await prisma.sysUserRole.create({
      data: {
        userId: adminUser.id,
        roleId: superAdminRole.id,
      },
    });
    console.log('Linked Admin User to SUPER_ADMIN role.');
  }

  // ============================================================
  // 6. Seed Mock Organisation Data matching frontend mockData.ts
  // ============================================================
  console.log('Cleaning old organisation data...');
  await prisma.employeeContract.deleteMany({});
  await prisma.attendanceRecord.deleteMany({});
  await prisma.leaveRequest.deleteMany({});
  await prisma.salaryRecord.deleteMany({});
  await prisma.employeeStatusHistory.deleteMany({});
  await prisma.employee.deleteMany({});
  await prisma.orgPosition.deleteMany({});
  await prisma.orgJobLevel.deleteMany({});
  await prisma.orgDepartment.deleteMany({});
  console.log('Cleaned old organisation data.');

  // A. Job Levels
  const grades = [
    { id: 'g-1', levelCode: 'P1', levelName: '助理工程师', description: '助理工程师职级' },
    { id: 'g-2', levelCode: 'P2', levelName: '初级工程师', description: '初级工程师职级' },
    { id: 'g-3', levelCode: 'P3', levelName: '中级工程师', description: '中级工程师职级' },
    { id: 'g-4', levelCode: 'P4', levelName: '高级工程师', description: '高级工程师职级' },
    { id: 'g-5', levelCode: 'M1', levelName: '基层管理者', description: '基层管理者职级' },
    { id: 'g-6', levelCode: 'M2', levelName: '中层管理者', description: '中层管理者职级' }
  ];

  for (const g of grades) {
    await prisma.orgJobLevel.create({
      data: {
        id: g.id,
        levelCode: g.levelCode,
        levelName: g.levelName,
        description: g.description,
      }
    });
  }
  console.log('Job levels seeded.');

  // B. Departments
  const departments = [
    { id: 'dept-1', departmentName: '总经办', parentId: null, managerId: null, sort: 1 },
    { id: 'dept-2', departmentName: '研发中心', parentId: 'dept-1', managerId: null, sort: 2 },
    { id: 'dept-3', departmentName: '产品与设计部', parentId: 'dept-2', managerId: null, sort: 3 },
    { id: 'dept-4', departmentName: '人力资源部', parentId: 'dept-1', managerId: null, sort: 4 },
    { id: 'dept-5', departmentName: '市场销售部', parentId: 'dept-1', managerId: null, sort: 5 },
    { id: 'dept-6', departmentName: '财务部', parentId: 'dept-1', managerId: null, sort: 6 }
  ];

  for (const d of departments) {
    await prisma.orgDepartment.create({
      data: {
        id: d.id,
        tenantId: tenant.id,
        departmentName: d.departmentName,
        parentId: d.parentId,
        managerId: d.managerId,
        sort: d.sort,
        status: 1
      }
    });
  }
  console.log('Departments seeded.');

  // C. Positions
  const positions = [
    { id: 'pos-1', positionName: '首席执行官', positionCode: 'CEO', description: '全面负责公司战略规划与日常经营决策。', requirement: '10年以上互联网高管经验，杰出的战略眼光。', levelId: 'g-6' },
    { id: 'pos-2', positionName: '前端架构师', positionCode: 'FE_ARCH', description: '负责公司前端基建、通用框架及体验优化。', requirement: '5年以上前端经验，精通React/Vite及微前端架构。', levelId: 'g-4' },
    { id: 'pos-3', positionName: '高级产品经理', positionCode: 'PM_SR', description: '主导HR系统产品的生命周期管理，拆解业务指标。', requirement: '3年以上产品设计经验，有中大型B端Saas经验优先。', levelId: 'g-3' },
    { id: 'pos-4', positionName: '人力资源总监', positionCode: 'HRD', description: '统筹人力资源六大模块建设，构建企业 culture 与组织人才。', requirement: '8年以上HR管理背景，擅长三支柱模型建设。', levelId: 'g-6' },
    { id: 'pos-5', positionName: '销售总监', positionCode: 'SD', description: '开拓企业级SaaS客户，带领销售团队完成百万级业绩。', requirement: '5年以上大客户销售经验，具有丰富政企资源。', levelId: 'g-6' },
    { id: 'pos-6', positionName: '高级前端工程师', positionCode: 'FE_SR', description: '负责HR系统核心前端功能实现。', requirement: '3年以上React经验，代码洁癖，关注交互体验。', levelId: 'g-3' }
  ];

  for (const p of positions) {
    await prisma.orgPosition.create({
      data: {
        id: p.id,
        positionName: p.positionName,
        positionCode: p.positionCode,
        description: p.description,
        requirement: p.requirement,
        levelId: p.levelId,
        status: 1
      }
    });
  }
  console.log('Positions seeded.');

  // D. Employees
  const employeesData = [
    {
      id: 'emp-1',
      name: '章建国',
      email: 'ceo@company.com',
      phone: '13800000001',
      gender: 'MALE',
      departmentId: 'dept-1',
      positionId: 'pos-1',
      levelId: 'g-6',
      status: 'ACTIVE',
      entryDate: new Date('2020-01-01'),
      contractStartDate: new Date('2023-01-01'),
      contractEndDate: new Date('2028-01-01'),
      baseSalary: 50000,
      bonusSalary: 20000,
      employeeNo: 'EMP-20200101-0001'
    },
    {
      id: 'emp-2',
      name: '刘卓越',
      email: 'tech_director@company.com',
      phone: '13800000002',
      gender: 'MALE',
      departmentId: 'dept-2',
      positionId: 'pos-2',
      levelId: 'g-4',
      status: 'ACTIVE',
      entryDate: new Date('2022-03-15'),
      contractStartDate: new Date('2022-03-15'),
      contractEndDate: new Date('2025-03-14'),
      baseSalary: 35000,
      bonusSalary: 8000,
      employeeNo: 'EMP-20220315-0001'
    },
    {
      id: 'emp-3',
      name: '苏格拉',
      email: 'su@company.com',
      phone: '13800000003',
      gender: 'MALE',
      departmentId: 'dept-3',
      positionId: 'pos-3',
      levelId: 'g-3',
      status: 'ACTIVE',
      entryDate: new Date('2023-05-10'),
      contractStartDate: new Date('2023-05-10'),
      contractEndDate: new Date('2026-05-09'),
      baseSalary: 18000,
      bonusSalary: 4000,
      employeeNo: 'EMP-20230510-0001'
    },
    {
      id: 'emp-4',
      name: '王舒雅',
      email: 'hr_director@company.com',
      phone: '13800000004',
      gender: 'FEMALE',
      departmentId: 'dept-4',
      positionId: 'pos-4',
      levelId: 'g-6',
      status: 'ACTIVE',
      entryDate: new Date('2021-06-01'),
      contractStartDate: new Date('2024-06-01'),
      contractEndDate: new Date('2027-06-01'),
      baseSalary: 28000,
      bonusSalary: 6000,
      employeeNo: 'EMP-20210601-0001'
    },
    {
      id: 'emp-5',
      name: '张傲天',
      email: 'sales@company.com',
      phone: '13800000005',
      gender: 'MALE',
      departmentId: 'dept-5',
      positionId: 'pos-5',
      levelId: 'g-6',
      status: 'ACTIVE',
      entryDate: new Date('2023-02-12'),
      contractStartDate: new Date('2023-02-12'),
      contractEndDate: new Date('2026-02-11'),
      baseSalary: 25000,
      bonusSalary: 15000,
      employeeNo: 'EMP-20230212-0001'
    },
    {
      id: 'emp-6',
      name: '李清照',
      email: 'finance@company.com',
      phone: '13800000006',
      gender: 'FEMALE',
      departmentId: 'dept-6',
      positionId: 'pos-6',
      levelId: 'g-3',
      status: 'ACTIVE',
      entryDate: new Date('2022-11-01'),
      contractStartDate: new Date('2022-11-01'),
      contractEndDate: new Date('2026-08-05'), // Expires within 30 days of July 8, 2026!
      baseSalary: 17000,
      bonusSalary: 3000,
      employeeNo: 'EMP-20221101-0001'
    },
    {
      id: 'emp-7',
      name: '周杰伦',
      email: 'jay@company.com',
      phone: '13800000007',
      gender: 'MALE',
      departmentId: 'dept-2',
      positionId: 'pos-6',
      levelId: 'g-3',
      status: 'PROBATION',
      entryDate: new Date('2026-05-01'),
      probationEnd: new Date('2026-08-01'), // Probation ends soon!
      contractStartDate: new Date('2026-05-01'),
      contractEndDate: new Date('2029-04-30'),
      baseSalary: 19000,
      bonusSalary: 3500,
      employeeNo: 'EMP-20260501-0001'
    }
  ];

  for (const emp of employeesData) {
    await prisma.employee.create({
      data: {
        id: emp.id,
        tenantId: tenant.id,
        employeeNo: emp.employeeNo,
        name: emp.name,
        gender: emp.gender,
        phone: emp.phone,
        email: emp.email,
        departmentId: emp.departmentId,
        positionId: emp.positionId,
        levelId: emp.levelId,
        entryDate: emp.entryDate,
        probationEnd: (emp as any).probationEnd ?? null,
        status: emp.status
      }
    });

    // Also seed contract
    await prisma.employeeContract.create({
      data: {
        employeeId: emp.id,
        contractType: 'FIXED_TERM',
        startDate: emp.contractStartDate,
        endDate: emp.contractEndDate,
        status: 'ACTIVE'
      }
    });

    // Also seed salary record
    await prisma.salaryRecord.create({
      data: {
        employeeId: emp.id,
        baseSalary: emp.baseSalary,
        bonus: emp.bonusSalary,
        month: '2026-07',
        totalSalary: emp.baseSalary + emp.bonusSalary,
        status: 'CONFIRMED'
      }
    });
  }
  console.log('Employees, Contracts, Salaries seeded.');

  // E. Update department managers
  const deptManagers = [
    { id: 'dept-1', managerId: 'emp-1' },
    { id: 'dept-2', managerId: 'emp-2' },
    { id: 'dept-3', managerId: 'emp-3' },
    { id: 'dept-4', managerId: 'emp-4' },
    { id: 'dept-5', managerId: 'emp-5' },
    { id: 'dept-6', managerId: 'emp-6' }
  ];

  for (const dm of deptManagers) {
    await prisma.orgDepartment.update({
      where: { id: dm.id },
      data: { managerId: dm.managerId }
    });
  }
  console.log('Department managers linked.');

  // F. Attendance records
  const attendanceData = [
    { id: 'att-1', employeeId: 'emp-1', date: new Date('2026-07-06T00:00:00.000Z'), clockIn: new Date('2026-07-06T08:52:00.000Z'), clockOut: new Date('2026-07-06T18:30:00.000Z'), status: 'NORMAL' },
    { id: 'att-3', employeeId: 'emp-3', date: new Date('2026-07-06T00:00:00.000Z'), clockIn: new Date('2026-07-06T09:32:00.000Z'), clockOut: new Date('2026-07-06T18:45:00.000Z'), status: 'LATE' },
    { id: 'att-4', employeeId: 'emp-4', date: new Date('2026-07-06T00:00:00.000Z'), clockIn: new Date('2026-07-06T08:58:00.000Z'), clockOut: new Date('2026-07-06T18:05:00.000Z'), status: 'NORMAL' },
    { id: 'att-5', employeeId: 'emp-5', date: new Date('2026-07-06T00:00:00.000Z'), clockIn: new Date('2026-07-06T09:02:00.000Z'), clockOut: new Date('2026-07-06T19:40:00.000Z'), status: 'NORMAL' }
  ];

  for (const att of attendanceData) {
    await prisma.attendanceRecord.create({
      data: {
        id: att.id,
        employeeId: att.employeeId,
        date: att.date,
        clockIn: att.clockIn,
        clockOut: att.clockOut,
        status: att.status
      }
    });
  }

  // Generate 30 days of attendance records for emp-2 and emp-7 in dept-2
  // We want to trigger Rule 1: avgOvertime / deptBaseline >= 1.4 in the last 14 days
  // Let's generate records from June 8, 2026 to July 7, 2026
  console.log('Generating structured attendance mock data for Rule 1 (Overtime)...');
  for (let i = 0; i < 30; i++) {
    const date = new Date('2026-06-08T00:00:00.000Z');
    date.setDate(date.getDate() + i);
    // Skip weekends
    if (date.getDay() === 0 || date.getDay() === 6) continue;

    // First 16 days: normal work hours, very small overtime (e.g. clockout at 18:30)
    // Last 14 days: heavy overtime (e.g. clockout at 21:30)
    const isHeavyOvertimePeriod = i >= 16;
    const clockOutHourEmp2 = isHeavyOvertimePeriod ? 21 : 18;
    const clockOutMinEmp2 = isHeavyOvertimePeriod ? 30 : 30;
    const clockOutHourEmp7 = isHeavyOvertimePeriod ? 22 : 18;
    const clockOutMinEmp7 = isHeavyOvertimePeriod ? 0 : 20;

    await prisma.attendanceRecord.create({
      data: {
        employeeId: 'emp-2',
        date,
        clockIn: new Date(date.getTime() + 9 * 60 * 60 * 1000 + 5 * 60 * 1000), // 09:05
        clockOut: new Date(date.getTime() + clockOutHourEmp2 * 60 * 60 * 1000 + clockOutMinEmp2 * 60 * 1000),
        status: 'NORMAL'
      }
    });

    await prisma.attendanceRecord.create({
      data: {
        employeeId: 'emp-7',
        date,
        clockIn: new Date(date.getTime() + 8 * 60 * 60 * 1000 + 55 * 60 * 1000), // 08:55
        clockOut: new Date(date.getTime() + clockOutHourEmp7 * 60 * 60 * 1000 + clockOutMinEmp7 * 60 * 1000),
        status: 'NORMAL'
      }
    });
  }

  // Seeding leave requests for Rule 2 (Leave abnormal)
  console.log('Seeding leave requests for Rule 2 (Leave abnormal)...');
  const leaves = [
    { employeeId: 'emp-3', leaveType: 'PERSONAL', startDate: new Date('2026-06-15T09:00:00Z'), endDate: new Date('2026-06-15T18:00:00Z'), days: 1, reason: '个人事务', status: 'APPROVED' },
    { employeeId: 'emp-3', leaveType: 'SICK', startDate: new Date('2026-06-22T09:00:00Z'), endDate: new Date('2026-06-22T13:00:00Z'), days: 0.5, reason: '身体不适感冒', status: 'APPROVED' },
    { employeeId: 'emp-3', leaveType: 'PERSONAL', startDate: new Date('2026-06-29T14:00:00Z'), endDate: new Date('2026-06-29T18:00:00Z'), days: 0.5, reason: '家里有事', status: 'APPROVED' },
    { employeeId: 'emp-3', leaveType: 'SICK', startDate: new Date('2026-07-02T09:00:00Z'), endDate: new Date('2026-07-02T13:00:00Z'), days: 0.5, reason: '牙疼就医', status: 'APPROVED' }
  ];
  for (const l of leaves) {
    await prisma.leaveRequest.create({
      data: l
    });
  }
  console.log('Leave requests seeded.');

  console.log('🎉 Database seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
