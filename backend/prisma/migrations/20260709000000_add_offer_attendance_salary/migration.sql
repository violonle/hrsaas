-- Add Offer, Attendance (Shift/Assignment/Overtime/BusinessTrip/Abnormal), and SalaryConfig tables

-- Offer
CREATE TABLE `offer` (
    `id` VARCHAR(191) NOT NULL,
    `candidate_id` VARCHAR(191) NOT NULL,
    `job_id` VARCHAR(191) NULL,
    `position` VARCHAR(191) NOT NULL,
    `salary` DECIMAL(12,2) NOT NULL,
    `start_date` DATETIME(3) NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'DRAFT',
    `expires_at` DATETIME(3) NULL,
    `signed_at` DATETIME(3) NULL,
    `remark` TEXT NULL,
    `created_by` VARCHAR(191) NULL,
    `create_time` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `update_time` DATETIME(3) NOT NULL,
    `deleted` INTEGER NOT NULL DEFAULT 0,

    INDEX `offer_candidate_id_idx` (`candidate_id`),
    INDEX `offer_status_idx` (`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AttendanceShift
CREATE TABLE `attendance_shift` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `start_time` VARCHAR(191) NOT NULL,
    `end_time` VARCHAR(191) NOT NULL,
    `late_after` INTEGER NOT NULL DEFAULT 15,
    `early_leave_before` INTEGER NOT NULL DEFAULT 0,
    `rest_minutes` INTEGER NOT NULL DEFAULT 60,
    `status` INTEGER NOT NULL DEFAULT 1,
    `create_time` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `update_time` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AttendanceAssignment
CREATE TABLE `attendance_assignment` (
    `id` VARCHAR(191) NOT NULL,
    `employee_id` VARCHAR(191) NOT NULL,
    `shift_id` VARCHAR(191) NOT NULL,
    `start_date` DATETIME(3) NOT NULL,
    `end_date` DATETIME(3) NULL,
    `create_time` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `attendance_assignment_employee_id_start_date_key` (`employee_id`, `start_date`),
    INDEX `attendance_assignment_employee_id_idx` (`employee_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- OvertimeRecord
CREATE TABLE `overtime_record` (
    `id` VARCHAR(191) NOT NULL,
    `employee_id` VARCHAR(191) NOT NULL,
    `start_date` DATETIME(3) NOT NULL,
    `end_date` DATETIME(3) NOT NULL,
    `hours` DECIMAL(5,2) NOT NULL,
    `reason` TEXT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'PENDING',
    `approved_by` VARCHAR(191) NULL,
    `approved_at` DATETIME(3) NULL,
    `create_time` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `update_time` DATETIME(3) NOT NULL,
    `deleted` INTEGER NOT NULL DEFAULT 0,

    INDEX `overtime_record_employee_id_idx` (`employee_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- BusinessTrip
CREATE TABLE `business_trip` (
    `id` VARCHAR(191) NOT NULL,
    `employee_id` VARCHAR(191) NOT NULL,
    `start_date` DATETIME(3) NOT NULL,
    `end_date` DATETIME(3) NOT NULL,
    `destination` VARCHAR(191) NOT NULL,
    `purpose` TEXT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'PENDING',
    `approved_by` VARCHAR(191) NULL,
    `approved_at` DATETIME(3) NULL,
    `create_time` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `update_time` DATETIME(3) NOT NULL,
    `deleted` INTEGER NOT NULL DEFAULT 0,

    INDEX `business_trip_employee_id_idx` (`employee_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AttendanceAbnormal
CREATE TABLE `attendance_abnormal` (
    `id` VARCHAR(191) NOT NULL,
    `employee_id` VARCHAR(191) NOT NULL,
    `date` DATE NOT NULL,
    `type` VARCHAR(191) NOT NULL,
    `original_status` VARCHAR(191) NULL,
    `reason` TEXT NULL,
    `approval_status` VARCHAR(191) NOT NULL DEFAULT 'PENDING',
    `handled_by` VARCHAR(191) NULL,
    `handled_at` DATETIME(3) NULL,
    `remark` TEXT NULL,
    `create_time` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `update_time` DATETIME(3) NOT NULL,

    INDEX `attendance_abnormal_employee_id_date_idx` (`employee_id`, `date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- SalaryConfig
CREATE TABLE `salary_config` (
    `id` VARCHAR(191) NOT NULL,
    `tenant_id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `social_sec_rate` DECIMAL(5,4) NOT NULL DEFAULT 0.0800,
    `housing_fund_rate` DECIMAL(5,4) NOT NULL DEFAULT 0.0700,
    `tax_threshold` DECIMAL(12,2) NOT NULL DEFAULT 5000.00,
    `overtime_rate` DECIMAL(5,2) NOT NULL DEFAULT 1.50,
    `status` INTEGER NOT NULL DEFAULT 1,
    `create_time` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `update_time` DATETIME(3) NOT NULL,

    UNIQUE INDEX `salary_config_tenant_id_name_key` (`tenant_id`, `name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Foreign keys
ALTER TABLE `offer` ADD CONSTRAINT `offer_candidate_id_fkey` FOREIGN KEY (`candidate_id`) REFERENCES `candidate`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `offer` ADD CONSTRAINT `offer_job_id_fkey` FOREIGN KEY (`job_id`) REFERENCES `recruitment_job`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `attendance_assignment` ADD CONSTRAINT `attendance_assignment_employee_id_fkey` FOREIGN KEY (`employee_id`) REFERENCES `employee`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `attendance_assignment` ADD CONSTRAINT `attendance_assignment_shift_id_fkey` FOREIGN KEY (`shift_id`) REFERENCES `attendance_shift`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `overtime_record` ADD CONSTRAINT `overtime_record_employee_id_fkey` FOREIGN KEY (`employee_id`) REFERENCES `employee`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `business_trip` ADD CONSTRAINT `business_trip_employee_id_fkey` FOREIGN KEY (`employee_id`) REFERENCES `employee`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `attendance_abnormal` ADD CONSTRAINT `attendance_abnormal_employee_id_fkey` FOREIGN KEY (`employee_id`) REFERENCES `employee`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `salary_config` ADD CONSTRAINT `salary_config_tenant_id_fkey` FOREIGN KEY (`tenant_id`) REFERENCES `tenant`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
