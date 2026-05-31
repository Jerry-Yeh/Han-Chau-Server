/*
  Warnings:

  - Added the required column `name` to the `user` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "Gender" AS ENUM ('MALE', 'FEMALE');

-- CreateEnum
CREATE TYPE "Amount" AS ENUM ('BEDRIDDEN', 'SEDENTARY', 'LIGHT', 'MODERATE', 'HEAVY', 'ATHLETE');

-- CreateEnum
CREATE TYPE "Level" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED');

-- CreateEnum
CREATE TYPE "Login" AS ENUM ('GOOGLE', 'FACEBOOK', 'LINE');

-- AlterTable
ALTER TABLE "user" ADD COLUMN     "amount" "Amount",
ADD COLUMN     "birth" DATE,
ADD COLUMN     "gender" "Gender",
ADD COLUMN     "height" DOUBLE PRECISION,
ADD COLUMN     "level" "Level",
ADD COLUMN     "login" "Login",
ADD COLUMN     "name" TEXT NOT NULL,
ADD COLUMN     "target_weight" DOUBLE PRECISION,
ADD COLUMN     "weight" DOUBLE PRECISION;
