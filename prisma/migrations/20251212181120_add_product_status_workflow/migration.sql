-- CreateEnum
CREATE TYPE "approvalStatus" AS ENUM ('pending', 'approved', 'rejected');

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "approvalstatus" "approvalStatus" NOT NULL DEFAULT 'pending';
