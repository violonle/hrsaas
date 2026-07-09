-- Add Benefits tables (SocialInsuranceRecord, WelfareRecord)

CREATE TABLE `social_insurance_record` (
    `id` VARCHAR(191) NOT NULL,
    `employee_id` VARCHAR(191) NOT NULL,
    `month` VARCHAR(191) NOT NULL,
    `pension_base` DECIMAL(12,2) NOT NULL,
    `pension_personal` DECIMAL(12,2) NOT NULL,
    `medical_personal` DECIMAL(12,2) NOT NULL,
    `unemployment_personal` DECIMAL(12,2) NOT NULL,
    `pension_company` DECIMAL(12,2) NOT NULL,
    `medical_company` DECIMAL(12,2) NOT NULL,
    `unemployment_company` DECIMAL(12,2) NOT NULL,
    `injury_company` DECIMAL(12,2) NOT NULL,
    `maternity_company` DECIMAL(12,2) NOT NULL,
    `housing_fund_base` DECIMAL(12,2) NOT NULL,
    `housing_fund_personal` DECIMAL(12,2) NOT NULL,
    `housing_fund_company` DECIMAL(12,2) NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'DRAFT',
    `remark` TEXT NULL,
    `create_time` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `update_time` DATETIME(3) NOT NULL,
    `deleted` INTEGER NOT NULL DEFAULT 0,

    UNIQUE INDEX `social_insurance_record_employee_id_month_key` (`employee_id`, `month`),
    INDEX `social_insurance_record_employee_id_idx` (`employee_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `welfare_record` (
    `id` VARCHAR(191) NOT NULL,
    `employee_id` VARCHAR(191) NOT NULL,
    `type` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `amount` DECIMAL(12,2) NOT NULL,
    `date` DATETIME(3) NOT NULL,
    `description` TEXT NULL,
    `create_time` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `update_time` DATETIME(3) NOT NULL,
    `deleted` INTEGER NOT NULL DEFAULT 0,

    INDEX `welfare_record_employee_id_idx` (`employee_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `social_insurance_record` ADD CONSTRAINT `social_insurance_record_employee_id_fkey` FOREIGN KEY (`employee_id`) REFERENCES `employee`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `welfare_record` ADD CONSTRAINT `welfare_record_employee_id_fkey` FOREIGN KEY (`employee_id`) REFERENCES `employee`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
