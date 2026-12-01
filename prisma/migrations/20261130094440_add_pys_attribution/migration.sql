-- AlterTable
ALTER TABLE "OrderAttribution" ADD COLUMN     "attributionProvider" TEXT,
ADD COLUMN     "landingPage" TEXT,
ADD COLUMN     "lastPysLanding" TEXT,
ADD COLUMN     "lastPysSource" TEXT,
ADD COLUMN     "lastPysUtmCampaign" TEXT,
ADD COLUMN     "lastPysUtmContent" TEXT,
ADD COLUMN     "lastPysUtmId" TEXT,
ADD COLUMN     "lastPysUtmMedium" TEXT,
ADD COLUMN     "lastPysUtmSource" TEXT,
ADD COLUMN     "lastPysUtmTerm" TEXT,
ADD COLUMN     "nativeDeviceType" TEXT,
ADD COLUMN     "nativeReferrer" TEXT,
ADD COLUMN     "nativeUtmCampaign" TEXT,
ADD COLUMN     "nativeUtmContent" TEXT,
ADD COLUMN     "nativeUtmId" TEXT,
ADD COLUMN     "nativeUtmMedium" TEXT,
ADD COLUMN     "nativeUtmSource" TEXT,
ADD COLUMN     "nativeUtmTerm" TEXT,
ADD COLUMN     "pysBrowserTime" TEXT,
ADD COLUMN     "pysLanding" TEXT,
ADD COLUMN     "pysSource" TEXT,
ADD COLUMN     "pysUtmCampaign" TEXT,
ADD COLUMN     "pysUtmContent" TEXT,
ADD COLUMN     "pysUtmId" TEXT,
ADD COLUMN     "pysUtmMedium" TEXT,
ADD COLUMN     "pysUtmSource" TEXT,
ADD COLUMN     "pysUtmTerm" TEXT;

-- CreateIndex
CREATE INDEX "OrderAttribution_attributionProvider_idx" ON "OrderAttribution"("attributionProvider");

-- CreateIndex
CREATE INDEX "OrderAttribution_nativeUtmSource_idx" ON "OrderAttribution"("nativeUtmSource");

-- CreateIndex
CREATE INDEX "OrderAttribution_nativeUtmCampaign_idx" ON "OrderAttribution"("nativeUtmCampaign");

-- CreateIndex
CREATE INDEX "OrderAttribution_pysUtmSource_idx" ON "OrderAttribution"("pysUtmSource");

-- CreateIndex
CREATE INDEX "OrderAttribution_pysUtmCampaign_idx" ON "OrderAttribution"("pysUtmCampaign");

-- CreateIndex
CREATE INDEX "OrderAttribution_pysUtmId_idx" ON "OrderAttribution"("pysUtmId");

-- CreateIndex
CREATE INDEX "OrderAttribution_lastPysUtmSource_idx" ON "OrderAttribution"("lastPysUtmSource");

-- CreateIndex
CREATE INDEX "OrderAttribution_lastPysUtmCampaign_idx" ON "OrderAttribution"("lastPysUtmCampaign");
