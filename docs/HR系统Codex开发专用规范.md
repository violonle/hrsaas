# HR系统 Codex 开发专用规范

## 1. 项目目标

开发企业级HR
SaaS系统，覆盖组织、人事、招聘、合同、考勤、薪资、绩效、培训、数据分析等模块。

系统要求： - 前后端分离 - 模块化设计 - REST API规范 - RBAC权限体系 -
数据库结构清晰 - 支持持续迭代开发

# 2. 技术架构要求

## 前端

技术栈： - Vue3 - TypeScript - Vite - Element Plus - Pinia - Axios

目录：

src/ ├── api ├── views ├── components ├── stores ├── router └── utils

## 后端

推荐： - Spring Boot / NestJS

要求： - Controller层 - Service层 - Repository层 - DTO数据传输 -
参数校验 - 统一异常处理

## 数据库

MySQL

要求： - 主键统一使用id - 创建时间create_time - 更新时间update_time -
逻辑删除deleted

# 3. 开发模块顺序

## Sprint 1 基础系统

开发内容：

### 登录认证

页面： - 登录页 - 用户信息页

接口：

POST /api/auth/login

功能： - 用户登录 - Token生成 - 登录状态维护

### 权限管理

数据：

sys_user

sys_role

sys_permission

功能： - 用户管理 - 角色管理 - 菜单权限 - 数据权限

# Sprint 2 组织与人事

## 组织管理

页面：

/organization/tree

功能： - 组织树展示 - 部门新增 - 部门编辑 - 部门停用

接口：

GET /api/departments

POST /api/departments

PUT /api/departments/{id}

## 员工管理

页面：

/employee/list

功能： - 员工列表 - 员工详情 - 新增员工 - 修改员工信息

接口：

GET /api/employees

POST /api/employees

GET /api/employees/{id}

数据库：

employee

字段：

id employee_no name department_id position_id entry_date status

# Sprint 3 招聘与合同

## 招聘管理

模块：

招聘需求

简历管理

面试管理

Offer管理

接口：

/api/recruitments

/api/candidates

/api/interviews

## 合同管理

功能：

-   合同录入
-   合同查询
-   到期提醒

数据库：

employee_contract

# Sprint 4 考勤与薪资

## 考勤管理

功能：

-   打卡记录
-   请假
-   加班
-   出差

接口：

/api/attendance

## 薪资管理

功能：

-   薪资配置
-   工资计算
-   工资单生成

数据库：

salary_record

# Sprint 5 绩效与培训

## 绩效管理

功能：

-   KPI配置
-   OKR配置
-   评分流程
-   结果归档

## 培训管理

功能：

-   课程管理
-   培训计划
-   学习记录

# 4. API开发规范

统一返回：

{ code:200, message:"success", data:{} }

接口要求：

每个接口必须包含：

-   请求方式
-   URL
-   参数说明
-   返回结构
-   权限要求

# 5. 页面开发规范

每个页面必须输出：

1.  页面路径

2.  页面组件结构

3.  数据字段

4.  API调用

5.  用户交互逻辑

# 6. 数据库开发规范

每个业务模块输出：

-   建表SQL
-   字段说明
-   索引设计
-   数据关系图

# 7. 权限模型

采用RBAC：

用户(User)

↓

角色(Role)

↓

权限(Permission)

支持：

-   菜单权限
-   操作权限
-   数据权限

# 8. Codex执行规则

生成代码时必须：

1.  遵循项目目录结构

2.  每个模块独立开发

3.  输出完整代码文件

4.  输出数据库迁移脚本

5.  输出接口文档

6.  输出测试数据

7.  保证模块可运行

# 9. 首批开发任务

执行顺序：

1.  初始化项目

2.  完成数据库基础表

3.  完成登录认证

4.  完成权限系统

5.  完成组织管理

6.  完成人事档案管理

7.  按Sprint逐步扩展其他模块
