# HR系统数据库设计

## 数据库设计原则

采用关系型数据库设计，核心围绕员工生命周期。

# 核心表设计

## sys_user 用户表

字段： - id - username - password - role_id - status - create_time

## org_department 部门表

字段： - id - parent_id - department_name - manager_id - status

## employee 员工表

字段： - id - employee_no - name - gender - phone - department_id -
position_id - entry_date - status

## employee_contract 员工合同表

字段： - id - employee_id - contract_type - start_date - end_date -
status

## recruitment_job 招聘需求表

字段： - id - position - department_id - requirement - status

## candidate 简历表

字段： - id - name - phone - resume_url - evaluation

## attendance_record 考勤表

字段： - id - employee_id - date - clock_in - clock_out - status

## salary_record 薪资表

字段： - id - employee_id - month - base_salary - bonus - total_salary

## performance_record 绩效表

字段： - id - employee_id - cycle - score - result

## training_course 培训课程表

字段： - id - name - teacher - duration

## approval_process 审批流程表

字段： - id - business_type - node_config - status

## 数据关系

员工(employee) →部门(org_department)

员工(employee) →合同(employee_contract)

员工(employee) →薪资(salary_record)

员工(employee) →绩效(performance_record)
