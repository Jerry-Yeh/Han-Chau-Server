/*
  Warnings:

  - You are about to drop the column `plan_id` on the `workout_record` table. All the data in the column will be lost.
  - You are about to drop the `workout_record_exercise` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `workout_record_exercise_set` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `template_id` to the `workout_record` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `time` on the `workout_record` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- DropForeignKey
ALTER TABLE "workout_record" DROP CONSTRAINT "workout_record_plan_id_fkey";

-- DropForeignKey
ALTER TABLE "workout_record_exercise" DROP CONSTRAINT "workout_record_exercise_exercise_id_fkey";

-- DropForeignKey
ALTER TABLE "workout_record_exercise" DROP CONSTRAINT "workout_record_exercise_workout_record_id_fkey";

-- DropForeignKey
ALTER TABLE "workout_record_exercise_set" DROP CONSTRAINT "workout_record_exercise_set_workout_record_exercise_id_fkey";

-- AlterTable
ALTER TABLE "workout_record" DROP COLUMN "plan_id",
ADD COLUMN     "template_id" TEXT NOT NULL,
ALTER COLUMN "note" DROP NOT NULL,
DROP COLUMN "time",
ADD COLUMN     "time" TIMESTAMP(3) NOT NULL;

-- DropTable
DROP TABLE "workout_record_exercise";

-- DropTable
DROP TABLE "workout_record_exercise_set";

-- CreateTable
CREATE TABLE "workout_record_set" (
    "id" TEXT NOT NULL,
    "exercise_id" INTEGER NOT NULL,
    "workout_record_id" TEXT NOT NULL,
    "reps" INTEGER NOT NULL,
    "weight" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "workout_record_set_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "workout_record" ADD CONSTRAINT "workout_record_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "workout_plan_template"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workout_record_set" ADD CONSTRAINT "workout_record_set_exercise_id_fkey" FOREIGN KEY ("exercise_id") REFERENCES "exercise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workout_record_set" ADD CONSTRAINT "workout_record_set_workout_record_id_fkey" FOREIGN KEY ("workout_record_id") REFERENCES "workout_record"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
