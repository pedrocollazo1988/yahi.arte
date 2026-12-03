-- AlterTable
ALTER TABLE "Combo" ADD COLUMN     "icon" TEXT,
ADD COLUMN     "imageUrl" TEXT,
ADD COLUMN     "priceEssentialUsd" DECIMAL(12,2),
ADD COLUMN     "pricePremiumUsd" DECIMAL(12,2),
ADD COLUMN     "tone" TEXT;

-- AlterTable
ALTER TABLE "PortfolioItem" ADD COLUMN     "position" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "visible" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "Service" ADD COLUMN     "tone" TEXT;

-- CreateTable
CREATE TABLE "SiteSection" (
    "id" TEXT NOT NULL,
    "pageKey" TEXT NOT NULL,
    "sectionKey" TEXT NOT NULL,
    "eyebrowEs" TEXT,
    "eyebrowEn" TEXT,
    "titleEs" TEXT,
    "titleEn" TEXT,
    "textEs" TEXT,
    "textEn" TEXT,
    "ctaLabelEs" TEXT,
    "ctaLabelEn" TEXT,
    "ctaHref" TEXT,
    "imageUrl" TEXT,
    "settings" JSONB,
    "position" INTEGER NOT NULL DEFAULT 0,
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteSection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GoogleReview" (
    "id" TEXT NOT NULL,
    "externalId" TEXT NOT NULL,
    "authorName" TEXT NOT NULL,
    "authorUrl" TEXT,
    "authorPhoto" TEXT,
    "rating" INTEGER NOT NULL,
    "text" TEXT NOT NULL,
    "relativeTime" TEXT,
    "publishedAt" TIMESTAMP(3),
    "language" TEXT,
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "syncedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GoogleReview_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SiteSection_pageKey_position_idx" ON "SiteSection"("pageKey", "position");

-- CreateIndex
CREATE UNIQUE INDEX "SiteSection_pageKey_sectionKey_key" ON "SiteSection"("pageKey", "sectionKey");

-- CreateIndex
CREATE UNIQUE INDEX "GoogleReview_externalId_key" ON "GoogleReview"("externalId");
