-- Branches, phase 2: supplements, classes, lockers, leads, salaried staff and
-- equipment belong to a branch too. Everything that exists is filed under the
-- gym's main branch, which is made first for any gym that signed up after
-- branches arrived and has never needed one.

-- AlterTable
ALTER TABLE "Supplement" ADD COLUMN "branchId" TEXT;
ALTER TABLE "Class" ADD COLUMN "branchId" TEXT;
ALTER TABLE "Locker" ADD COLUMN "branchId" TEXT;
ALTER TABLE "Lead" ADD COLUMN "branchId" TEXT;
ALTER TABLE "StaffMember" ADD COLUMN "branchId" TEXT;
ALTER TABLE "Equipment" ADD COLUMN "branchId" TEXT;

-- Locker numbers repeat between branches: "12" at each.
DROP INDEX "Locker_gymId_number_key";
CREATE UNIQUE INDEX "Locker_gymId_branchId_number_key" ON "Locker"("gymId", "branchId", "number");

-- AddForeignKey
ALTER TABLE "Supplement" ADD CONSTRAINT "Supplement_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Class" ADD CONSTRAINT "Class_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Locker" ADD CONSTRAINT "Locker_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Lead" ADD CONSTRAINT "Lead_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "StaffMember" ADD CONSTRAINT "StaffMember_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Equipment" ADD CONSTRAINT "Equipment_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Backfill: a main branch for every gym that lacks one, then everything filed under it.
INSERT INTO "Branch" ("id", "gymId", "name", "isMain", "createdAt")
SELECT gen_random_uuid()::text, g."id", 'Main Branch', true, CURRENT_TIMESTAMP
FROM "Gym" g
WHERE NOT EXISTS (SELECT 1 FROM "Branch" b WHERE b."gymId" = g."id");

-- A gym whose branches were all added by hand still has one counted as main:
-- the oldest, the same one the app falls back to.
UPDATE "Branch" b SET "isMain" = true
WHERE b."id" IN (
  SELECT DISTINCT ON ("gymId") "id" FROM "Branch" ORDER BY "gymId", "isMain" DESC, "createdAt" ASC
) AND NOT EXISTS (SELECT 1 FROM "Branch" o WHERE o."gymId" = b."gymId" AND o."isMain");

UPDATE "Supplement" t SET "branchId" = b."id" FROM "Branch" b WHERE b."gymId" = t."gymId" AND b."isMain" AND t."branchId" IS NULL;
UPDATE "Class" t SET "branchId" = b."id" FROM "Branch" b WHERE b."gymId" = t."gymId" AND b."isMain" AND t."branchId" IS NULL;
UPDATE "Locker" t SET "branchId" = b."id" FROM "Branch" b WHERE b."gymId" = t."gymId" AND b."isMain" AND t."branchId" IS NULL;
UPDATE "Lead" t SET "branchId" = b."id" FROM "Branch" b WHERE b."gymId" = t."gymId" AND b."isMain" AND t."branchId" IS NULL;
UPDATE "Equipment" t SET "branchId" = b."id" FROM "Branch" b WHERE b."gymId" = t."gymId" AND b."isMain" AND t."branchId" IS NULL;

-- Salaried staff with a login go where that login works; the rest to the main branch.
UPDATE "StaffMember" s SET "branchId" = u."branchId" FROM "User" u WHERE u."id" = s."userId" AND u."branchId" IS NOT NULL;
UPDATE "StaffMember" t SET "branchId" = b."id" FROM "Branch" b WHERE b."gymId" = t."gymId" AND b."isMain" AND t."branchId" IS NULL;
