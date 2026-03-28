CREATE TYPE "UserRole" AS ENUM ('SALES', 'MANAGER', 'ADMIN');
CREATE TYPE "FollowUpType" AS ENUM ('CALL', 'MEETING', 'VISIT', 'WECHAT', 'EMAIL', 'OTHER');
CREATE TYPE "FollowUpStatus" AS ENUM ('IN_PROGRESS', 'COMPLETED', 'WAITING', 'ON_HOLD');
CREATE TYPE "StageImpact" AS ENUM ('ADVANCED', 'STABLE', 'AT_RISK');

CREATE TABLE "User" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "email" TEXT,
  "role" "UserRole" NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Customer" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "industry" TEXT,
  "contactName" TEXT,
  "contactPhone" TEXT,
  "contactEmail" TEXT,
  "address" TEXT,
  "stage" TEXT,
  "ownerId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Customer_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "FollowUp" (
  "id" TEXT NOT NULL,
  "customerId" TEXT NOT NULL,
  "salespersonId" TEXT NOT NULL,
  "type" "FollowUpType" NOT NULL,
  "status" "FollowUpStatus" NOT NULL,
  "stageImpact" "StageImpact" NOT NULL DEFAULT 'STABLE',
  "followUpTime" TIMESTAMP(3) NOT NULL,
  "content" TEXT NOT NULL,
  "resultSummary" TEXT,
  "nextFollowUpTime" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "FollowUp_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE INDEX "Customer_ownerId_idx" ON "Customer"("ownerId");
CREATE INDEX "Customer_stage_idx" ON "Customer"("stage");
CREATE INDEX "FollowUp_customerId_followUpTime_idx" ON "FollowUp"("customerId", "followUpTime" DESC);
CREATE INDEX "FollowUp_salespersonId_followUpTime_idx" ON "FollowUp"("salespersonId", "followUpTime" DESC);
CREATE INDEX "FollowUp_nextFollowUpTime_idx" ON "FollowUp"("nextFollowUpTime");

ALTER TABLE "Customer"
ADD CONSTRAINT "Customer_ownerId_fkey"
FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "FollowUp"
ADD CONSTRAINT "FollowUp_customerId_fkey"
FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "FollowUp"
ADD CONSTRAINT "FollowUp_salespersonId_fkey"
FOREIGN KEY ("salespersonId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
