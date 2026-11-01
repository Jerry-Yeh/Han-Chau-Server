-- CreateEnum
CREATE TYPE "ExerciseLevel" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED');

-- AlterTable
-- Hand-written: convert existing values in place instead of Prisma's DROP/ADD COLUMN (which loses data).
ALTER TABLE "exercise" ALTER COLUMN "level" TYPE "ExerciseLevel" USING (
  CASE "level"
    WHEN 1 THEN 'BEGINNER'
    WHEN 2 THEN 'INTERMEDIATE'
    WHEN 3 THEN 'ADVANCED'
  END
)::"ExerciseLevel";
