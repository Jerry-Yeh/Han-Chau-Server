/*
  Warnings:

  - You are about to drop the column `template_id` on the `workout_record` table. All the data in the column will be lost.
  - You are about to drop the column `time` on the `workout_record` table. All the data in the column will be lost.
  - You are about to drop the `workout_plan_template` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `workout_plan_template_exercise` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `workout_record_set` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `date` to the `workout_record` table without a default value. This is not possible if the table is not empty.
  - Added the required column `plan_id` to the `workout_record` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "workout_plan_template" DROP CONSTRAINT "workout_plan_template_user_id_fkey";

-- DropForeignKey
ALTER TABLE "workout_plan_template_exercise" DROP CONSTRAINT "workout_plan_template_exercise_exercise_id_fkey";

-- DropForeignKey
ALTER TABLE "workout_plan_template_exercise" DROP CONSTRAINT "workout_plan_template_exercise_workout_plan_template_id_fkey";

-- DropForeignKey
ALTER TABLE "workout_record" DROP CONSTRAINT "workout_record_template_id_fkey";

-- DropForeignKey
ALTER TABLE "workout_record_set" DROP CONSTRAINT "workout_record_set_exercise_id_fkey";

-- DropForeignKey
ALTER TABLE "workout_record_set" DROP CONSTRAINT "workout_record_set_workout_record_id_fkey";

-- AlterTable
ALTER TABLE "workout_record" DROP COLUMN "template_id",
DROP COLUMN "time",
ADD COLUMN     "date" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "plan_id" TEXT NOT NULL;

-- DropTable
DROP TABLE "workout_plan_template";

-- DropTable
DROP TABLE "workout_plan_template_exercise";

-- DropTable
DROP TABLE "workout_record_set";

-- CreateTable
CREATE TABLE "workout_plan" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "workout_plan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workout_plan_exercise" (
    "id" TEXT NOT NULL,
    "sets" INTEGER NOT NULL,
    "reps" INTEGER NOT NULL,
    "exercise_id" INTEGER NOT NULL,
    "workout_plan_id" TEXT NOT NULL,

    CONSTRAINT "workout_plan_exercise_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workout_record_exercise" (
    "id" TEXT NOT NULL,
    "exercise_id" INTEGER NOT NULL,
    "workout_record_id" TEXT NOT NULL,

    CONSTRAINT "workout_record_exercise_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workout_record_exercise_set" (
    "id" TEXT NOT NULL,
    "reps" INTEGER NOT NULL,
    "weight" DOUBLE PRECISION NOT NULL,
    "workout_record_exercise_id" TEXT NOT NULL,

    CONSTRAINT "workout_record_exercise_set_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "workout_plan" ADD CONSTRAINT "workout_plan_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workout_plan_exercise" ADD CONSTRAINT "workout_plan_exercise_exercise_id_fkey" FOREIGN KEY ("exercise_id") REFERENCES "exercise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workout_plan_exercise" ADD CONSTRAINT "workout_plan_exercise_workout_plan_id_fkey" FOREIGN KEY ("workout_plan_id") REFERENCES "workout_plan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workout_record" ADD CONSTRAINT "workout_record_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "workout_plan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workout_record_exercise" ADD CONSTRAINT "workout_record_exercise_exercise_id_fkey" FOREIGN KEY ("exercise_id") REFERENCES "exercise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workout_record_exercise" ADD CONSTRAINT "workout_record_exercise_workout_record_id_fkey" FOREIGN KEY ("workout_record_id") REFERENCES "workout_record"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workout_record_exercise_set" ADD CONSTRAINT "workout_record_exercise_set_workout_record_exercise_id_fkey" FOREIGN KEY ("workout_record_exercise_id") REFERENCES "workout_record_exercise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
