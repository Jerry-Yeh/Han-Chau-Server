/*
  Warnings:

  - You are about to drop the column `plan_id` on the `workout_record` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "workout_plan_exercise" DROP CONSTRAINT "workout_plan_exercise_workout_plan_id_fkey";

-- DropForeignKey
ALTER TABLE "workout_record" DROP CONSTRAINT "workout_record_plan_id_fkey";

-- AlterTable
ALTER TABLE "workout_record" DROP COLUMN "plan_id";

-- AddForeignKey
ALTER TABLE "workout_plan_exercise" ADD CONSTRAINT "workout_plan_exercise_workout_plan_id_fkey" FOREIGN KEY ("workout_plan_id") REFERENCES "workout_plan"("id") ON DELETE CASCADE ON UPDATE CASCADE;
