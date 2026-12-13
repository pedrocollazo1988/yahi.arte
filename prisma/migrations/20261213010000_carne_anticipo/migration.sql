-- Carné de identidad y pago anticipado opcional (25 %) en pedidos, solicitudes de evento y citas.
ALTER TABLE `Order` ADD COLUMN `buyerIdCard` VARCHAR(11) NULL,
    ADD COLUMN `depositPercent` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `depositUsd` DECIMAL(12, 2) NOT NULL DEFAULT 0;

ALTER TABLE `EventRequest` ADD COLUMN `idCard` VARCHAR(11) NULL,
    ADD COLUMN `depositPercent` INTEGER NOT NULL DEFAULT 0;

ALTER TABLE `Appointment` ADD COLUMN `idCard` VARCHAR(11) NULL,
    ADD COLUMN `depositPercent` INTEGER NOT NULL DEFAULT 0;
