-- Feedback belongs to a branch: the sender's home branch, so each branch reads
-- and is scored on what was said about it. Existing feedback goes to the
-- member's home branch, or the gym's main branch when there is none (anonymous
-- feedback, or a member without a home branch).

-- AlterTable
ALTER TABLE "Feedback" ADD COLUMN "branchId" TEXT;

-- CreateIndex
CREATE INDEX "Feedback_gymId_branchId_idx" ON "Feedback"("gymId", "branchId");

-- AddForeignKey
ALTER TABLE "Feedback" ADD CONSTRAINT "Feedback_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Backfill
UPDATE "Feedback" f SET "branchId" = m."branchId" FROM "Member" m WHERE m."id" = f."memberId" AND m."branchId" IS NOT NULL;
UPDATE "Feedback" t SET "branchId" = b."id" FROM "Branch" b WHERE b."gymId" = t."gymId" AND b."isMain" AND t."branchId" IS NULL;
