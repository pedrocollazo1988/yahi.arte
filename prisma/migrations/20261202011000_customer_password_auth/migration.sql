-- Contraseña de cliente + 2FA con el código de correo existente.
ALTER TABLE "CustomerAccount" ADD COLUMN "passwordHash" TEXT;
ALTER TABLE "CustomerAccount" ADD COLUMN "passwordUpdatedAt" TIMESTAMP(3);
ALTER TABLE "CustomerAccount" ADD COLUMN "failedLoginCount" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "CustomerAccount" ADD COLUMN "lockedUntil" TIMESTAMP(3);

CREATE INDEX "CustomerAccount_lockedUntil_idx" ON "CustomerAccount"("lockedUntil");

ALTER TABLE "CustomerLoginCode" ADD COLUMN "purpose" TEXT NOT NULL DEFAULT 'login';

CREATE INDEX "CustomerLoginCode_email_purpose_createdAt_idx" ON "CustomerLoginCode"("email", "purpose", "createdAt");
