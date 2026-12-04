-- CreateEnum
CREATE TYPE "ResumeType" AS ENUM ('BUILDER', 'ATS_UPLOAD');

-- Add nullable column first
ALTER TABLE "Resume" ADD COLUMN "type" "ResumeType";

-- Classify existing resumes
UPDATE "Resume"
SET "type" = CASE
  WHEN "fileUrl" IS NOT NULL
    OR "cloudinaryId" IS NOT NULL
    OR "fileName" IS NOT NULL
  THEN 'ATS_UPLOAD'::"ResumeType"
  ELSE 'BUILDER'::"ResumeType"
END;

-- Set default and make the column required
ALTER TABLE "Resume"
ALTER COLUMN "type" SET DEFAULT 'BUILDER',
ALTER COLUMN "type" SET NOT NULL;