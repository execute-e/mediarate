-- CreateEnum
CREATE TYPE "MediaStatusType" AS ENUM ('PLANNED', 'IN_PROGRESS', 'ON_HOLD', 'DROPPED', 'COMPLETED');

-- CreateTable
CREATE TABLE "MediaStatus" (
    "id" TEXT NOT NULL,
    "status" "MediaStatusType" NOT NULL,
    "userId" TEXT NOT NULL,
    "mediaId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MediaStatus_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MediaStatus_userId_status_updatedAt_idx" ON "MediaStatus"("userId", "status", "updatedAt");

-- CreateIndex
CREATE INDEX "MediaStatus_mediaId_idx" ON "MediaStatus"("mediaId");

-- CreateIndex
CREATE UNIQUE INDEX "MediaStatus_userId_mediaId_key" ON "MediaStatus"("userId", "mediaId");

-- AddForeignKey
ALTER TABLE "MediaStatus" ADD CONSTRAINT "MediaStatus_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MediaStatus" ADD CONSTRAINT "MediaStatus_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "Media"("id") ON DELETE CASCADE ON UPDATE CASCADE;
