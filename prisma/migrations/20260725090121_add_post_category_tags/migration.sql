-- AlterTable
ALTER TABLE "Post" ADD COLUMN     "category" TEXT NOT NULL DEFAULT 'Kỷ niệm',
ADD COLUMN     "tags" TEXT[] DEFAULT ARRAY[]::TEXT[];
