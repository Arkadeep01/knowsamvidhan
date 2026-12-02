-- Remove the unused Amendment.whyItMatters column.
-- Applies to the libSQL/Turso database. Historical migrations are left intact.
ALTER TABLE "Amendment" DROP COLUMN "whyItMatters";
