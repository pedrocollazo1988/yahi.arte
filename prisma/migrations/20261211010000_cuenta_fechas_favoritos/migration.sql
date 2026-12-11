-- AlterTable
ALTER TABLE `Customer` ADD COLUMN `wishlist` JSON NULL;

-- AlterTable
ALTER TABLE `CustomerDate` ADD COLUMN `label` VARCHAR(191) NULL,
    ADD COLUMN `remindedYear` INTEGER NULL;
