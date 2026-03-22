-- ============================================================
-- School Management – full schema + seed data
-- Safe to run: uses IF NOT EXISTS everywhere
-- ============================================================

-- Custom ENUM types
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('ADMIN', 'TEACHER', 'STUDENT', 'PARENT');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE gender_type AS ENUM ('male', 'female');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE class_gender_type AS ENUM ('male', 'female', 'co-ed');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ── users ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id         BIGSERIAL PRIMARY KEY,
    name       VARCHAR(150) NOT NULL,
    email      VARCHAR(255) UNIQUE NOT NULL,
    password   VARCHAR(255) NOT NULL,
    role       user_role NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- ── students ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS students (
    id      BIGSERIAL PRIMARY KEY,
    user_id BIGINT UNIQUE NOT NULL,
    grade   INTEGER NOT NULL DEFAULT 0,
    gender  gender_type NOT NULL DEFAULT 'male',
    CONSTRAINT fk_student_user FOREIGN KEY (user_id)
        REFERENCES users(id) ON DELETE CASCADE
);

-- ── teachers ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS teachers (
    id      BIGSERIAL PRIMARY KEY,
    user_id BIGINT UNIQUE NOT NULL,
    CONSTRAINT fk_teacher_user FOREIGN KEY (user_id)
        REFERENCES users(id) ON DELETE CASCADE
);

-- ── classes ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS classes (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(150) NOT NULL,
    grade       INTEGER NOT NULL DEFAULT 0,
    gender_type class_gender_type NOT NULL DEFAULT 'co-ed',
    teacher_id  BIGINT,
    CONSTRAINT fk_class_teacher FOREIGN KEY (teacher_id)
        REFERENCES teachers(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_classes_grade ON classes(grade);

-- ── student_classes ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS student_classes (
    id         BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL,
    class_id   BIGINT NOT NULL,
    CONSTRAINT fk_sc_student FOREIGN KEY (student_id)
        REFERENCES students(id) ON DELETE CASCADE,
    CONSTRAINT fk_sc_class FOREIGN KEY (class_id)
        REFERENCES classes(id) ON DELETE CASCADE,
    CONSTRAINT unique_student_class UNIQUE (student_id, class_id)
);

-- ── standards ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS standards (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(150) NOT NULL,
    description TEXT
);

-- ── assessments ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS assessments (
    id               BIGSERIAL PRIMARY KEY,
    student_id       BIGINT NOT NULL,
    standard_id      BIGINT NOT NULL,
    student_score    NUMERIC(3,1),
    teacher_score    NUMERIC(3,1),
    student_notes    TEXT,
    teacher_feedback TEXT,
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_assessment_student  FOREIGN KEY (student_id)  REFERENCES students(id)  ON DELETE CASCADE,
    CONSTRAINT fk_assessment_standard FOREIGN KEY (standard_id) REFERENCES standards(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_assessment_student  ON assessments(student_id);
CREATE INDEX IF NOT EXISTS idx_assessment_standard ON assessments(standard_id);

-- ============================================================
-- Seed data (skip if already present)
-- ============================================================

-- Standards
INSERT INTO standards (name, description) VALUES
  ('Movement Skills',          'Basic movement and motor skills'),
  ('Movement Concepts',        'Understanding of movement principles'),
  ('Health and Fitness',       'Physical health and wellness'),
  ('Teamwork and Leadership',  'Collaboration and leadership skills')
ON CONFLICT DO NOTHING;

-- Users (admin + teachers + students)
INSERT INTO users (name, email, password, role) VALUES
  ('Admin User',     'admin@micds.org',         'admin123', 'ADMIN'),
  ('John Teacher',   'john.teacher@micds.org',  'pass123',  'TEACHER'),
  ('Sarah Teacher',  'sarah.teacher@micds.org', 'pass123',  'TEACHER'),
  ('Emily Carter',   'emily@micds.org',         'pass123',  'STUDENT'),
  ('Michael Brown',  'michael@micds.org',       'pass123',  'STUDENT'),
  ('Sophia Davis',   'sophia@micds.org',        'pass123',  'STUDENT'),
  ('Daniel Wilson',  'daniel@micds.org',        'pass123',  'STUDENT'),
  ('Olivia Taylor',  'olivia@micds.org',        'pass123',  'STUDENT')
ON CONFLICT (email) DO NOTHING;

-- Teachers (linked to teacher users)
INSERT INTO teachers (user_id)
  SELECT id FROM users WHERE email IN ('john.teacher@micds.org', 'sarah.teacher@micds.org')
ON CONFLICT (user_id) DO NOTHING;

-- Students
INSERT INTO students (user_id, grade, gender)
  SELECT id, 7, 'female' FROM users WHERE email = 'emily@micds.org'
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO students (user_id, grade, gender)
  SELECT id, 7, 'male' FROM users WHERE email = 'michael@micds.org'
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO students (user_id, grade, gender)
  SELECT id, 6, 'female' FROM users WHERE email = 'sophia@micds.org'
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO students (user_id, grade, gender)
  SELECT id, 6, 'male' FROM users WHERE email = 'daniel@micds.org'
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO students (user_id, grade, gender)
  SELECT id, 7, 'female' FROM users WHERE email = 'olivia@micds.org'
ON CONFLICT (user_id) DO NOTHING;

-- Classes
INSERT INTO classes (name, grade, gender_type, teacher_id)
  SELECT 'Ultimate Frisbee', 7, 'female', t.id
  FROM teachers t JOIN users u ON t.user_id = u.id
  WHERE u.email = 'john.teacher@micds.org'
  AND NOT EXISTS (SELECT 1 FROM classes WHERE name = 'Ultimate Frisbee');

INSERT INTO classes (name, grade, gender_type, teacher_id)
  SELECT 'Flag Football', 7, 'male', t.id
  FROM teachers t JOIN users u ON t.user_id = u.id
  WHERE u.email = 'john.teacher@micds.org'
  AND NOT EXISTS (SELECT 1 FROM classes WHERE name = 'Flag Football');

INSERT INTO classes (name, grade, gender_type, teacher_id)
  SELECT 'Tennis', 6, 'co-ed', t.id
  FROM teachers t JOIN users u ON t.user_id = u.id
  WHERE u.email = 'sarah.teacher@micds.org'
  AND NOT EXISTS (SELECT 1 FROM classes WHERE name = 'Tennis');

INSERT INTO classes (name, grade, gender_type, teacher_id)
  SELECT 'Yoga', 5, 'co-ed', t.id
  FROM teachers t JOIN users u ON t.user_id = u.id
  WHERE u.email = 'sarah.teacher@micds.org'
  AND NOT EXISTS (SELECT 1 FROM classes WHERE name = 'Yoga');

-- Student–class enrolments
INSERT INTO student_classes (student_id, class_id)
  SELECT s.id, c.id
  FROM students s
  JOIN users u ON s.user_id = u.id
  JOIN classes c ON c.name = 'Ultimate Frisbee'
  WHERE u.email = 'emily@micds.org'
ON CONFLICT DO NOTHING;

INSERT INTO student_classes (student_id, class_id)
  SELECT s.id, c.id
  FROM students s
  JOIN users u ON s.user_id = u.id
  JOIN classes c ON c.name = 'Ultimate Frisbee'
  WHERE u.email = 'olivia@micds.org'
ON CONFLICT DO NOTHING;

INSERT INTO student_classes (student_id, class_id)
  SELECT s.id, c.id
  FROM students s
  JOIN users u ON s.user_id = u.id
  JOIN classes c ON c.name = 'Flag Football'
  WHERE u.email = 'michael@micds.org'
ON CONFLICT DO NOTHING;

INSERT INTO student_classes (student_id, class_id)
  SELECT s.id, c.id
  FROM students s
  JOIN users u ON s.user_id = u.id
  JOIN classes c ON c.name = 'Tennis'
  WHERE u.email IN ('sophia@micds.org', 'daniel@micds.org')
ON CONFLICT DO NOTHING;

-- Assessments
INSERT INTO assessments (student_id, standard_id, student_score, teacher_score, student_notes, teacher_feedback)
  SELECT s.id, st.id, 3, 4, 'I practiced several exercises', 'Good progress'
  FROM students s JOIN users u ON s.user_id = u.id
  JOIN standards st ON st.name = 'Movement Skills'
  WHERE u.email = 'emily@micds.org'
  AND NOT EXISTS (SELECT 1 FROM assessments a WHERE a.student_id = s.id AND a.standard_id = st.id);

INSERT INTO assessments (student_id, standard_id, student_score, teacher_score, student_notes, teacher_feedback)
  SELECT s.id, st.id, 2, 3, 'Need improvement', 'Keep practicing'
  FROM students s JOIN users u ON s.user_id = u.id
  JOIN standards st ON st.name = 'Movement Concepts'
  WHERE u.email = 'emily@micds.org'
  AND NOT EXISTS (SELECT 1 FROM assessments a WHERE a.student_id = s.id AND a.standard_id = st.id);

INSERT INTO assessments (student_id, standard_id, student_score, teacher_score, student_notes, teacher_feedback)
  SELECT s.id, st.id, 4, 4, 'I understood clearly', 'Excellent'
  FROM students s JOIN users u ON s.user_id = u.id
  JOIN standards st ON st.name = 'Movement Skills'
  WHERE u.email = 'michael@micds.org'
  AND NOT EXISTS (SELECT 1 FROM assessments a WHERE a.student_id = s.id AND a.standard_id = st.id);
