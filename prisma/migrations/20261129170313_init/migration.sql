-- CreateTable
CREATE TABLE "Order" (
    "id" SERIAL NOT NULL,
    "wooOrderId" INTEGER NOT NULL,
    "wooCustomerId" INTEGER,
    "orderNumber" TEXT,
    "status" TEXT NOT NULL,
    "currency" VARCHAR(3) NOT NULL,
    "total" DECIMAL(18,4) NOT NULL,
    "discountTotal" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "shippingTotal" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "totalTax" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "paymentMethod" TEXT,
    "paymentMethodTitle" TEXT,
    "billingCity" TEXT,
    "billingState" TEXT,
    "billingCountry" VARCHAR(2),
    "shippingCity" TEXT,
    "shippingState" TEXT,
    "shippingCountry" VARCHAR(2),
    "dateCreated" TIMESTAMP(3) NOT NULL,
    "dateModified" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OrderAttribution" (
    "id" SERIAL NOT NULL,
    "orderId" INTEGER NOT NULL,
    "sourceType" TEXT,
    "utmSource" TEXT,
    "utmMedium" TEXT,
    "utmCampaign" TEXT,
    "utmId" TEXT,
    "utmContent" TEXT,
    "utmTerm" TEXT,
    "referrer" TEXT,
    "deviceType" TEXT,
    "sessionEntry" TEXT,
    "sessionStartTime" TEXT,
    "sessionCount" INTEGER,
    "sessionPages" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OrderAttribution_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OrderItem" (
    "id" SERIAL NOT NULL,
    "orderId" INTEGER NOT NULL,
    "wooItemId" INTEGER NOT NULL,
    "wooProductId" INTEGER NOT NULL,
    "wooVariationId" INTEGER,
    "productName" TEXT NOT NULL,
    "sku" TEXT,
    "quantity" DECIMAL(12,3) NOT NULL,
    "subtotal" DECIMAL(18,4) NOT NULL,
    "total" DECIMAL(18,4) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OrderItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Order_wooOrderId_key" ON "Order"("wooOrderId");

-- CreateIndex
CREATE INDEX "Order_status_idx" ON "Order"("status");

-- CreateIndex
CREATE INDEX "Order_dateCreated_idx" ON "Order"("dateCreated");

-- CreateIndex
CREATE INDEX "Order_wooCustomerId_idx" ON "Order"("wooCustomerId");

-- CreateIndex
CREATE INDEX "Order_billingCountry_idx" ON "Order"("billingCountry");

-- CreateIndex
CREATE INDEX "Order_billingCity_idx" ON "Order"("billingCity");

-- CreateIndex
CREATE UNIQUE INDEX "OrderAttribution_orderId_key" ON "OrderAttribution"("orderId");

-- CreateIndex
CREATE INDEX "OrderAttribution_utmSource_idx" ON "OrderAttribution"("utmSource");

-- CreateIndex
CREATE INDEX "OrderAttribution_utmMedium_idx" ON "OrderAttribution"("utmMedium");

-- CreateIndex
CREATE INDEX "OrderAttribution_utmCampaign_idx" ON "OrderAttribution"("utmCampaign");

-- CreateIndex
CREATE INDEX "OrderAttribution_utmId_idx" ON "OrderAttribution"("utmId");

-- CreateIndex
CREATE INDEX "OrderAttribution_sourceType_idx" ON "OrderAttribution"("sourceType");

-- CreateIndex
CREATE INDEX "OrderItem_wooProductId_idx" ON "OrderItem"("wooProductId");

-- CreateIndex
CREATE INDEX "OrderItem_productName_idx" ON "OrderItem"("productName");

-- CreateIndex
CREATE UNIQUE INDEX "OrderItem_orderId_wooItemId_key" ON "OrderItem"("orderId", "wooItemId");

-- AddForeignKey
ALTER TABLE "OrderAttribution" ADD CONSTRAINT "OrderAttribution_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;
