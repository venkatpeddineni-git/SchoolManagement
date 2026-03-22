CREATE TYPE user_role AS ENUM (
    'ADMIN',
    'TEACHER',
    'STUDENT',
    'PARENT'
);

CREATE TYPE gender_type AS ENUM (
    'male',
    'female'
);

CREATE TYPE class_gender_type AS ENUM (
    'male',
    'female',
    'co-ed'
);

CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role user_role NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);



CREATE TABLE students (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT UNIQUE NOT NULL,
    grade INTEGER NOT NULL,
    gender gender_type NOT NULL,

    CONSTRAINT fk_student_user
        FOREIGN KEY(user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);



CREATE TABLE teachers (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT UNIQUE NOT NULL,

    CONSTRAINT fk_teacher_user
        FOREIGN KEY(user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);

CREATE TABLE classes (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    grade INTEGER NOT NULL,
    gender_type class_gender_type NOT NULL,
    teacher_id BIGINT,

    CONSTRAINT fk_class_teacher
        FOREIGN KEY(teacher_id)
        REFERENCES teachers(id)
        ON DELETE SET NULL
);


CREATE INDEX idx_classes_grade ON classes(grade);

CREATE TABLE student_classes (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL,
    class_id BIGINT NOT NULL,

    CONSTRAINT fk_student_classes_student
        FOREIGN KEY(student_id)
        REFERENCES students(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_student_classes_class
        FOREIGN KEY(class_id)
        REFERENCES classes(id)
        ON DELETE CASCADE,

    CONSTRAINT unique_student_class UNIQUE(student_id, class_id)
);


CREATE TABLE standards (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT
);


CREATE TABLE assessments (
    id BIGSERIAL PRIMARY KEY,

    student_id BIGINT NOT NULL,
    standard_id BIGINT NOT NULL,

    student_score NUMERIC(3,1),
    teacher_score NUMERIC(3,1),

    student_notes TEXT,
    teacher_feedback TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_assessment_student
        FOREIGN KEY(student_id)
        REFERENCES students(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_assessment_standard
        FOREIGN KEY(standard_id)
        REFERENCES standards(id)
        ON DELETE CASCADE
);

CREATE INDEX idx_assessment_student ON assessments(student_id);
CREATE INDEX idx_assessment_standard ON assessments(standard_id);


INSERT INTO standards(name, description)
VALUES
('Standard 1', 'Basic understanding'),
('Standard 2', 'Intermediate knowledge'),
('Standard 3', 'Advanced knowledge');




INSERT INTO users (name, email, password, role)
VALUES
('Admin User', 'admin@micds.org', 'admin123', 'ADMIN'),

('John Teacher', 'john.teacher@micds.org', 'pass123', 'TEACHER'),
('Sarah Teacher', 'sarah.teacher@micds.org', 'pass123', 'TEACHER'),

('Emily Carter', 'emily@micds.org', 'pass123', 'STUDENT'),
('Michael Brown', 'michael@micds.org', 'pass123', 'STUDENT'),
('Sophia Davis', 'sophia@micds.org', 'pass123', 'STUDENT'),
('Daniel Wilson', 'daniel@micds.org', 'pass123', 'STUDENT'),
('Olivia Taylor', 'olivia@micds.org', 'pass123', 'STUDENT');


INSERT INTO teachers (user_id)
VALUES
(2),
(3);



INSERT INTO students (user_id, grade, gender)
VALUES
(4, 7, 'female'),
(5, 7, 'male'),
(6, 6, 'female'),
(7, 6, 'male'),
(8, 7, 'female');




INSERT INTO classes (name, grade, gender_type, teacher_id)
VALUES
('Ultimate Frisbee', 7, 'female', 1),
('Flag Football', 7, 'male', 1),
'Tennis', 6, 'co-ed', 2);
('Yoga', 5, 'co-ed', 2);



INSERT INTO student_classes (student_id, class_id)
VALUES
(1,1),   -- Emily → Girls Math
(5,1),   -- Olivia → Girls Math

(2,2),   -- Michael → Boys Science

(3,3),   -- Sophia → Co-ed English
(4,3);   -- Daniel → Co-ed English




INSERT INTO assessments
(student_id, standard_id, student_score, teacher_score, student_notes, teacher_feedback)
VALUES

(1,1,3,4,'I practiced several exercises','Good progress'),
(1,2,2,3,'Need improvement','Keep practicing'),

(2,1,4,4,'I understood clearly','Excellent'),

(3,1,3,3,'Still learning','Average performance'),

(4,2,2,3,'Difficult topic','Improving'),

(5,1,4,5,'Very confident','Outstanding');












