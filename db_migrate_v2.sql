-- ============================================================
-- Migration v2: class-scoped assessment scores
-- Run once against the live database.
-- ============================================================

-- 1. Add class_id column to assessments (nullable for backward compat)
ALTER TABLE assessments
    ADD COLUMN IF NOT EXISTS class_id BIGINT REFERENCES classes(id) ON DELETE CASCADE;

-- 2. Drop the old unique index on (student_id, concept_id).
--    It is a partial index created with CREATE UNIQUE INDEX, so DROP INDEX is required.
DROP INDEX IF EXISTS unique_student_concept;
DROP INDEX IF EXISTS assessments_student_id_concept_id_key;
DROP INDEX IF EXISTS assessments_student_concept_uniq;
DROP INDEX IF EXISTS uq_assessments_student_concept;

-- 3. Create the new class-scoped partial unique index.
--    This only applies to rows that have BOTH concept_id AND class_id set,
--    so legacy rows (class_id IS NULL) are unaffected.
CREATE UNIQUE INDEX IF NOT EXISTS assessments_student_concept_class_uniq
    ON assessments (student_id, concept_id, class_id)
    WHERE concept_id IS NOT NULL AND class_id IS NOT NULL;
