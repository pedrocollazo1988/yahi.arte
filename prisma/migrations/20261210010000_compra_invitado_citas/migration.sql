-- AlterTable
ALTER TABLE `Order` ADD COLUMN `accessToken` VARCHAR(191) NULL,
    ADD COLUMN `couponCode` VARCHAR(191) NULL,
    ADD COLUMN `deliveryPhotoAt` DATETIME(3) NULL,
    ADD COLUMN `deliveryPhotoUrl` TEXT NULL,
    ADD COLUMN `fulfillment` VARCHAR(191) NOT NULL DEFAULT 'delivery',
    ADD COLUMN `seq` INTEGER NULL,
    ADD COLUMN `timeSlot` VARCHAR(191) NULL,
    ADD COLUMN `year` INTEGER NULL;

-- CreateTable
CREATE TABLE `OrderSeries` (
    `year` INTEGER NOT NULL,
    `lastSeq` INTEGER NOT NULL DEFAULT 0,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`year`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `GuestCart` (
    `id` VARCHAR(191) NOT NULL,
    `token` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NULL,
    `name` TEXT NULL,
    `items` JSON NOT NULL,
    `totalUsd` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    `consent` BOOLEAN NOT NULL DEFAULT false,
    `reminderSentAt` DATETIME(3) NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `GuestCart_token_key`(`token`),
    INDEX `GuestCart_expiresAt_idx`(`expiresAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `AppointmentType` (
    `id` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `nameEs` TEXT NOT NULL,
    `nameEn` TEXT NULL,
    `descriptionEs` TEXT NULL,
    `descriptionEn` TEXT NULL,
    `mode` VARCHAR(191) NOT NULL DEFAULT 'slot',
    `durationMin` INTEGER NOT NULL DEFAULT 60,
    `bufferMin` INTEGER NOT NULL DEFAULT 15,
    `capacityPerDay` INTEGER NOT NULL DEFAULT 1,
    `autoConfirm` BOOLEAN NOT NULL DEFAULT false,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `position` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `AppointmentType_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `RentalKit` (
    `id` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `nameEs` TEXT NOT NULL,
    `nameEn` TEXT NULL,
    `descriptionEs` TEXT NULL,
    `descriptionEn` TEXT NULL,
    `includesEs` TEXT NULL,
    `imageUrl` TEXT NULL,
    `priceUsd` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    `depositUsd` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    `quantity` INTEGER NOT NULL DEFAULT 1,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `position` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `RentalKit_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Appointment` (
    `id` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `typeId` VARCHAR(191) NOT NULL,
    `kitId` VARCHAR(191) NULL,
    `customerId` VARCHAR(191) NULL,
    `day` DATETIME(3) NOT NULL,
    `startAt` DATETIME(3) NOT NULL,
    `endAt` DATETIME(3) NOT NULL,
    `allDay` BOOLEAN NOT NULL DEFAULT false,
    `days` INTEGER NOT NULL DEFAULT 1,
    `name` TEXT NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(191) NOT NULL,
    `notes` TEXT NULL,
    `status` ENUM('PENDING', 'CONFIRMED', 'RESCHEDULED', 'CANCELLED', 'COMPLETED', 'NO_SHOW') NOT NULL DEFAULT 'PENDING',
    `token` VARCHAR(191) NOT NULL,
    `googleEventId` VARCHAR(191) NULL,
    `googleSyncError` TEXT NULL,
    `reminderSentAt` DATETIME(3) NULL,
    `cancelledAt` DATETIME(3) NULL,
    `cancelReason` TEXT NULL,
    `internalNotes` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Appointment_code_key`(`code`),
    UNIQUE INDEX `Appointment_token_key`(`token`),
    INDEX `Appointment_day_idx`(`day`),
    INDEX `Appointment_status_idx`(`status`),
    INDEX `Appointment_email_idx`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `Order_accessToken_key` ON `Order`(`accessToken`);

-- CreateIndex
CREATE UNIQUE INDEX `Order_year_seq_key` ON `Order`(`year`, `seq`);

-- AddForeignKey
ALTER TABLE `Appointment` ADD CONSTRAINT `Appointment_typeId_fkey` FOREIGN KEY (`typeId`) REFERENCES `AppointmentType`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Appointment` ADD CONSTRAINT `Appointment_kitId_fkey` FOREIGN KEY (`kitId`) REFERENCES `RentalKit`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Appointment` ADD CONSTRAINT `Appointment_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `Customer`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

