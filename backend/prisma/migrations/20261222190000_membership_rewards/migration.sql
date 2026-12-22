CREATE TYPE "CustomerStatus" AS ENUM ('ACTIVE', 'SUSPENDED');
CREATE TYPE "CustomerOrderStatus" AS ENUM ('PENDING', 'CONFIRMED', 'PICKING', 'PACKED', 'DISPATCHED', 'DELIVERED', 'CANCELLED', 'REFUNDED');
CREATE TYPE "OrderPaymentMethod" AS ENUM ('COD', 'ONLINE', 'APPLE_PAY');
CREATE TYPE "OrderPaymentStatus" AS ENUM ('PENDING', 'PAID', 'FAILED', 'REFUNDED');
CREATE TYPE "MembershipTierCode" AS ENUM ('SILVER', 'GOLD', 'PLATINUM', 'DIAMOND');
CREATE TYPE "MembershipStatus" AS ENUM ('ACTIVE', 'SUSPENDED', 'EXPIRED');
CREATE TYPE "MembershipCardKind" AS ENUM ('DIGITAL', 'PHYSICAL');
CREATE TYPE "LoyaltyRewardType" AS ENUM ('DISCOUNT', 'FREE_PRODUCT');
CREATE TYPE "LoyaltyRedemptionStatus" AS ENUM ('PENDING', 'COMPLETED', 'CANCELLED', 'REVERSED');
CREATE TYPE "LoyaltyTransactionType" AS ENUM ('ORDER_EARN', 'REVIEW_EARN', 'REDEMPTION', 'ADMIN_CREDIT', 'ADMIN_DEBIT', 'REVERSAL');

ALTER TABLE "inventory_movements" ALTER COLUMN "actorId" DROP NOT NULL;

CREATE TABLE "customers" (
  "id" UUID NOT NULL,
  "name" VARCHAR(160) NOT NULL,
  "email" TEXT NOT NULL,
  "phone" VARCHAR(32) NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "status" "CustomerStatus" NOT NULL DEFAULT 'ACTIVE',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "customers_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "customer_orders" (
  "id" UUID NOT NULL,
  "orderNumber" VARCHAR(40) NOT NULL,
  "customerId" UUID NOT NULL,
  "status" "CustomerOrderStatus" NOT NULL DEFAULT 'PENDING',
  "paymentMethod" "OrderPaymentMethod" NOT NULL,
  "paymentStatus" "OrderPaymentStatus" NOT NULL DEFAULT 'PENDING',
  "currency" CHAR(3) NOT NULL DEFAULT 'SAR',
  "subtotal" DECIMAL(10,2) NOT NULL,
  "discount" DECIMAL(10,2) NOT NULL DEFAULT 0,
  "deliveryFee" DECIMAL(10,2) NOT NULL DEFAULT 0,
  "vatAmount" DECIMAL(10,2) NOT NULL DEFAULT 0,
  "total" DECIMAL(10,2) NOT NULL,
  "deliveryAddress" VARCHAR(500) NOT NULL,
  "paymentReference" TEXT,
  "idempotencyKey" VARCHAR(120) NOT NULL,
  "deliveredAt" TIMESTAMP(3),
  "cancelledAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "customer_orders_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "order_items" (
  "id" UUID NOT NULL,
  "orderId" UUID NOT NULL,
  "productId" UUID NOT NULL,
  "inventoryId" UUID NOT NULL,
  "sku" VARCHAR(64) NOT NULL,
  "productName" VARCHAR(200) NOT NULL,
  "quantity" INTEGER NOT NULL,
  "unitPrice" DECIMAL(10,2) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "order_items_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "membership_tiers" (
  "id" UUID NOT NULL,
  "code" "MembershipTierCode" NOT NULL,
  "nameEn" VARCHAR(80) NOT NULL,
  "nameAr" VARCHAR(80) NOT NULL,
  "color" VARCHAR(7) NOT NULL,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "minimumLifetimeSpend" DECIMAL(10,2) NOT NULL DEFAULT 0,
  "minimumPoints" INTEGER NOT NULL DEFAULT 0,
  "validityDays" INTEGER,
  "benefitsEn" TEXT NOT NULL DEFAULT '',
  "benefitsAr" TEXT NOT NULL DEFAULT '',
  "active" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "membership_tiers_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "membership_cards" (
  "id" UUID NOT NULL,
  "customerId" UUID NOT NULL,
  "membershipId" VARCHAR(40) NOT NULL,
  "serialNumber" VARCHAR(64) NOT NULL,
  "barcodeNumber" VARCHAR(64) NOT NULL,
  "tierId" UUID NOT NULL,
  "status" "MembershipStatus" NOT NULL DEFAULT 'ACTIVE',
  "kind" "MembershipCardKind" NOT NULL DEFAULT 'DIGITAL',
  "issuedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "expiresAt" TIMESTAMP(3),
  "physicalIssuedAt" TIMESTAMP(3),
  "replacedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "membership_cards_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "loyalty_wallets" (
  "id" UUID NOT NULL,
  "customerId" UUID NOT NULL,
  "availablePoints" INTEGER NOT NULL DEFAULT 0,
  "totalEarned" INTEGER NOT NULL DEFAULT 0,
  "totalRedeemed" INTEGER NOT NULL DEFAULT 0,
  "lifetimeSpend" DECIMAL(10,2) NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "loyalty_wallets_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "loyalty_settings" (
  "id" VARCHAR(40) NOT NULL DEFAULT 'default',
  "spendAmount" DECIMAL(10,2) NOT NULL DEFAULT 10,
  "pointsPerSpend" INTEGER NOT NULL DEFAULT 1,
  "reviewPoints" INTEGER NOT NULL DEFAULT 1,
  "currency" CHAR(3) NOT NULL DEFAULT 'SAR',
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "loyalty_settings_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "loyalty_rewards" (
  "id" UUID NOT NULL,
  "code" VARCHAR(64) NOT NULL,
  "type" "LoyaltyRewardType" NOT NULL,
  "nameEn" VARCHAR(160) NOT NULL,
  "nameAr" VARCHAR(160) NOT NULL,
  "descriptionEn" TEXT NOT NULL DEFAULT '',
  "descriptionAr" TEXT NOT NULL DEFAULT '',
  "pointsCost" INTEGER NOT NULL,
  "discountAmount" DECIMAL(10,2),
  "productId" UUID,
  "stockQuantity" INTEGER,
  "reservedQuantity" INTEGER NOT NULL DEFAULT 0,
  "perCustomerLimit" INTEGER,
  "requiredTierId" UUID,
  "startsAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "endsAt" TIMESTAMP(3),
  "active" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "loyalty_rewards_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "loyalty_redemptions" (
  "id" UUID NOT NULL,
  "customerId" UUID NOT NULL,
  "rewardId" UUID NOT NULL,
  "orderId" UUID,
  "inventoryId" UUID,
  "pointsSpent" INTEGER NOT NULL,
  "discountAmount" DECIMAL(10,2),
  "quantity" INTEGER NOT NULL DEFAULT 1,
  "status" "LoyaltyRedemptionStatus" NOT NULL DEFAULT 'PENDING',
  "idempotencyKey" VARCHAR(120) NOT NULL,
  "expiresAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "loyalty_redemptions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "loyalty_transactions" (
  "id" UUID NOT NULL,
  "walletId" UUID NOT NULL,
  "orderId" UUID,
  "redemptionId" UUID,
  "actorId" UUID,
  "type" "LoyaltyTransactionType" NOT NULL,
  "pointsDelta" INTEGER NOT NULL,
  "amountSar" DECIMAL(10,2),
  "reason" VARCHAR(500) NOT NULL,
  "idempotencyKey" VARCHAR(120),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "loyalty_transactions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "product_reviews" (
  "id" UUID NOT NULL,
  "customerId" UUID NOT NULL,
  "productId" UUID NOT NULL,
  "orderItemId" UUID NOT NULL,
  "rating" INTEGER NOT NULL,
  "body" VARCHAR(2000) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "product_reviews_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "customers_email_key" ON "customers"("email");
CREATE UNIQUE INDEX "customers_phone_key" ON "customers"("phone");
CREATE INDEX "customers_status_createdAt_idx" ON "customers"("status", "createdAt");
CREATE UNIQUE INDEX "customer_orders_orderNumber_key" ON "customer_orders"("orderNumber");
CREATE UNIQUE INDEX "customer_orders_idempotencyKey_key" ON "customer_orders"("idempotencyKey");
CREATE INDEX "customer_orders_customerId_createdAt_idx" ON "customer_orders"("customerId", "createdAt");
CREATE INDEX "customer_orders_status_paymentStatus_createdAt_idx" ON "customer_orders"("status", "paymentStatus", "createdAt");
CREATE INDEX "order_items_orderId_idx" ON "order_items"("orderId");
CREATE INDEX "order_items_productId_createdAt_idx" ON "order_items"("productId", "createdAt");
CREATE INDEX "order_items_inventoryId_idx" ON "order_items"("inventoryId");
CREATE UNIQUE INDEX "membership_tiers_code_key" ON "membership_tiers"("code");
CREATE INDEX "membership_tiers_active_sortOrder_idx" ON "membership_tiers"("active", "sortOrder");
CREATE UNIQUE INDEX "membership_cards_customerId_key" ON "membership_cards"("customerId");
CREATE UNIQUE INDEX "membership_cards_membershipId_key" ON "membership_cards"("membershipId");
CREATE UNIQUE INDEX "membership_cards_serialNumber_key" ON "membership_cards"("serialNumber");
CREATE UNIQUE INDEX "membership_cards_barcodeNumber_key" ON "membership_cards"("barcodeNumber");
CREATE INDEX "membership_cards_tierId_status_idx" ON "membership_cards"("tierId", "status");
CREATE INDEX "membership_cards_status_expiresAt_idx" ON "membership_cards"("status", "expiresAt");
CREATE UNIQUE INDEX "loyalty_wallets_customerId_key" ON "loyalty_wallets"("customerId");
CREATE INDEX "loyalty_wallets_availablePoints_idx" ON "loyalty_wallets"("availablePoints");
CREATE UNIQUE INDEX "loyalty_rewards_code_key" ON "loyalty_rewards"("code");
CREATE INDEX "loyalty_rewards_active_startsAt_endsAt_idx" ON "loyalty_rewards"("active", "startsAt", "endsAt");
CREATE INDEX "loyalty_rewards_type_active_idx" ON "loyalty_rewards"("type", "active");
CREATE UNIQUE INDEX "loyalty_redemptions_orderId_key" ON "loyalty_redemptions"("orderId");
CREATE UNIQUE INDEX "loyalty_redemptions_idempotencyKey_key" ON "loyalty_redemptions"("idempotencyKey");
CREATE INDEX "loyalty_redemptions_customerId_createdAt_idx" ON "loyalty_redemptions"("customerId", "createdAt");
CREATE INDEX "loyalty_redemptions_status_expiresAt_idx" ON "loyalty_redemptions"("status", "expiresAt");
CREATE INDEX "loyalty_redemptions_inventoryId_idx" ON "loyalty_redemptions"("inventoryId");
CREATE UNIQUE INDEX "loyalty_transactions_idempotencyKey_key" ON "loyalty_transactions"("idempotencyKey");
CREATE UNIQUE INDEX "loyalty_transactions_orderId_type_key" ON "loyalty_transactions"("orderId", "type");
CREATE INDEX "loyalty_transactions_walletId_createdAt_idx" ON "loyalty_transactions"("walletId", "createdAt");
CREATE INDEX "loyalty_transactions_type_createdAt_idx" ON "loyalty_transactions"("type", "createdAt");
CREATE UNIQUE INDEX "product_reviews_customerId_orderItemId_key" ON "product_reviews"("customerId", "orderItemId");
CREATE INDEX "product_reviews_productId_createdAt_idx" ON "product_reviews"("productId", "createdAt");

ALTER TABLE "customer_orders" ADD CONSTRAINT "customer_orders_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "customer_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_inventoryId_fkey" FOREIGN KEY ("inventoryId") REFERENCES "inventory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "membership_cards" ADD CONSTRAINT "membership_cards_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "membership_cards" ADD CONSTRAINT "membership_cards_tierId_fkey" FOREIGN KEY ("tierId") REFERENCES "membership_tiers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "loyalty_wallets" ADD CONSTRAINT "loyalty_wallets_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "loyalty_rewards" ADD CONSTRAINT "loyalty_rewards_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "loyalty_rewards" ADD CONSTRAINT "loyalty_rewards_requiredTierId_fkey" FOREIGN KEY ("requiredTierId") REFERENCES "membership_tiers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "loyalty_redemptions" ADD CONSTRAINT "loyalty_redemptions_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "loyalty_redemptions" ADD CONSTRAINT "loyalty_redemptions_rewardId_fkey" FOREIGN KEY ("rewardId") REFERENCES "loyalty_rewards"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "loyalty_redemptions" ADD CONSTRAINT "loyalty_redemptions_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "customer_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "loyalty_redemptions" ADD CONSTRAINT "loyalty_redemptions_inventoryId_fkey" FOREIGN KEY ("inventoryId") REFERENCES "inventory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "loyalty_transactions" ADD CONSTRAINT "loyalty_transactions_walletId_fkey" FOREIGN KEY ("walletId") REFERENCES "loyalty_wallets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "loyalty_transactions" ADD CONSTRAINT "loyalty_transactions_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "customer_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "loyalty_transactions" ADD CONSTRAINT "loyalty_transactions_redemptionId_fkey" FOREIGN KEY ("redemptionId") REFERENCES "loyalty_redemptions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "loyalty_transactions" ADD CONSTRAINT "loyalty_transactions_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "admin_users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "product_reviews" ADD CONSTRAINT "product_reviews_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "product_reviews" ADD CONSTRAINT "product_reviews_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "product_reviews" ADD CONSTRAINT "product_reviews_orderItemId_fkey" FOREIGN KEY ("orderItemId") REFERENCES "order_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

INSERT INTO "membership_tiers" ("id", "code", "nameEn", "nameAr", "color", "sortOrder", "minimumLifetimeSpend", "minimumPoints", "active", "updatedAt")
VALUES
  (md5('tier:SILVER')::uuid, 'SILVER', 'Silver', 'فضي', '#C0C0C0', 1, 0, 0, true, CURRENT_TIMESTAMP),
  (md5('tier:GOLD')::uuid, 'GOLD', 'Gold', 'ذهبي', '#D4AF67', 2, 0, 0, false, CURRENT_TIMESTAMP),
  (md5('tier:PLATINUM')::uuid, 'PLATINUM', 'Platinum', 'بلاتيني', '#A9B4C2', 3, 0, 0, false, CURRENT_TIMESTAMP),
  (md5('tier:DIAMOND')::uuid, 'DIAMOND', 'Diamond', 'ماسي', '#6CCBE8', 4, 0, 0, false, CURRENT_TIMESTAMP)
ON CONFLICT ("code") DO NOTHING;

INSERT INTO "loyalty_settings" ("id", "spendAmount", "pointsPerSpend", "reviewPoints", "currency", "updatedAt")
VALUES ('default', 10, 1, 1, 'SAR', CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "loyalty_rewards" ("id", "code", "type", "nameEn", "nameAr", "descriptionEn", "descriptionAr", "pointsCost", "discountAmount", "perCustomerLimit", "active", "updatedAt")
VALUES
  (md5('reward:PTS100-SAR5')::uuid, 'PTS100-SAR5', 'DISCOUNT', 'SAR 5 discount', 'خصم ٥ ريالات', 'Redeem 100 points for SAR 5 off an eligible order.', 'استبدل ١٠٠ نقطة بخصم ٥ ريالات على طلب مؤهل.', 100, 5, NULL, true, CURRENT_TIMESTAMP),
  (md5('reward:PTS500-SAR30')::uuid, 'PTS500-SAR30', 'DISCOUNT', 'SAR 30 discount', 'خصم ٣٠ ريالاً', 'Redeem 500 points for SAR 30 off an eligible order.', 'استبدل ٥٠٠ نقطة بخصم ٣٠ ريالاً على طلب مؤهل.', 500, 30, NULL, true, CURRENT_TIMESTAMP),
  (md5('reward:PTS1000-SAR75')::uuid, 'PTS1000-SAR75', 'DISCOUNT', 'SAR 75 discount', 'خصم ٧٥ ريالاً', 'Redeem 1,000 points for SAR 75 off an eligible order.', 'استبدل ١٬٠٠٠ نقطة بخصم ٧٥ ريالاً على طلب مؤهل.', 1000, 75, NULL, true, CURRENT_TIMESTAMP)
ON CONFLICT ("code") DO NOTHING;
