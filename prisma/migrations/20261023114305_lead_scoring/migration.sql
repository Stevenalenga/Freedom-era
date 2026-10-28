-- AlterTable
ALTER TABLE `leads` ADD COLUMN `last_contacted_at` TIMESTAMP(0) NULL,
    ADD COLUMN `meeting_at` TIMESTAMP(0) NULL,
    ADD COLUMN `meeting_notes` VARCHAR(500) NULL,
    ADD COLUMN `meeting_status` ENUM('None', 'Offered', 'Booked', 'Accepted', 'Declined', 'Completed') NOT NULL DEFAULT 'None',
    ADD COLUMN `next_follow_up_at` TIMESTAMP(0) NULL,
    ADD COLUMN `score` INTEGER NULL,
    ADD COLUMN `score_tier` ENUM('Hot', 'Warm', 'Cold') NULL,
    ADD COLUMN `scored_at` TIMESTAMP(0) NULL;

-- CreateTable
CREATE TABLE `score_questions` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `key` VARCHAR(60) NOT NULL,
    `text` VARCHAR(255) NOT NULL,
    `type` ENUM('single', 'multi') NOT NULL DEFAULT 'single',
    `weight` INTEGER NOT NULL DEFAULT 1,
    `required` BOOLEAN NOT NULL DEFAULT true,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `score_questions_key_key`(`key`),
    INDEX `idx_score_questions_active_order`(`active`, `sort_order`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `score_options` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `question_id` INTEGER NOT NULL,
    `label` VARCHAR(160) NOT NULL,
    `points` INTEGER NOT NULL DEFAULT 0,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `active` BOOLEAN NOT NULL DEFAULT true,

    INDEX `idx_score_options_question`(`question_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `lead_answers` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `lead_id` INTEGER NOT NULL,
    `question_id` INTEGER NOT NULL,
    `option_id` INTEGER NOT NULL,
    `question_text` VARCHAR(255) NOT NULL,
    `option_label` VARCHAR(160) NOT NULL,
    `points_awarded` INTEGER NOT NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `idx_lead_answers_lead`(`lead_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `scoring_settings` (
    `id` INTEGER NOT NULL DEFAULT 1,
    `hot_threshold` INTEGER NOT NULL DEFAULT 70,
    `warm_threshold` INTEGER NOT NULL DEFAULT 40,
    `updated_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `admin_users` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(180) NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `role` VARCHAR(40) NOT NULL DEFAULT 'admin',
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `admin_users_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `lead_activities` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `lead_id` INTEGER NOT NULL,
    `admin_id` INTEGER NULL,
    `type` VARCHAR(60) NOT NULL,
    `note` VARCHAR(500) NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `idx_lead_activities_lead`(`lead_id`, `created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `idx_leads_score` ON `leads`(`score`);

-- CreateIndex
CREATE INDEX `idx_leads_tier_status` ON `leads`(`score_tier`, `status`);

-- AddForeignKey
ALTER TABLE `score_options` ADD CONSTRAINT `fk_score_options_question` FOREIGN KEY (`question_id`) REFERENCES `score_questions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `lead_answers` ADD CONSTRAINT `fk_lead_answers_lead` FOREIGN KEY (`lead_id`) REFERENCES `leads`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `lead_answers` ADD CONSTRAINT `fk_lead_answers_question` FOREIGN KEY (`question_id`) REFERENCES `score_questions`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `lead_answers` ADD CONSTRAINT `fk_lead_answers_option` FOREIGN KEY (`option_id`) REFERENCES `score_options`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `lead_activities` ADD CONSTRAINT `fk_lead_activities_lead` FOREIGN KEY (`lead_id`) REFERENCES `leads`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `lead_activities` ADD CONSTRAINT `fk_lead_activities_admin` FOREIGN KEY (`admin_id`) REFERENCES `admin_users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
