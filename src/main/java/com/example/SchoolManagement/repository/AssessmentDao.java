package com.example.SchoolManagement.repository;

import com.example.SchoolManagement.dto.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.*;

@Repository
public class AssessmentDao {

    private final JdbcTemplate jdbc;

    public AssessmentDao(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<StandardDto> getStandards() {
        return jdbc.query(
            "SELECT id, name FROM standards ORDER BY id",
            (rs, rowNum) -> new StandardDto(rs.getLong("id"), rs.getString("name"))
        );
    }

    public List<StandardAssessmentsDto> getAssessmentsByStudentId(Long studentId) {
        return getStudentAssessments(studentId);
    }

    public Optional<Long> findStudentIdByEmail(String email) {
        List<Long> results = jdbc.query(
            "SELECT s.id FROM students s JOIN users u ON s.user_id = u.id WHERE u.email = ?",
            (rs, rowNum) -> rs.getLong("id"),
            email
        );
        return results.stream().findFirst();
    }

    public boolean studentHasClass(String email) {
        Integer count = jdbc.queryForObject(
            """
            SELECT COUNT(*) FROM student_classes sc
            JOIN students s ON sc.student_id = s.id
            JOIN users u ON s.user_id = u.id
            WHERE u.email = ?
            """,
            Integer.class, email
        );
        return count != null && count > 0;
    }

    public List<StandardAssessmentsDto> getStudentAssessments(Long studentId) {
        String sql = """
            SELECT
                st.id AS standard_id, st.name AS standard_name,
                c.id AS concept_id, c.unit, c.description,
                a.id AS assessment_id,
                a.student_score, a.teacher_score,
                a.student_notes, a.teacher_feedback
            FROM standards st
            JOIN concepts c ON c.standard_id = st.id
            LEFT JOIN assessments a ON a.concept_id = c.id AND a.student_id = ?
            ORDER BY st.id, c.id
            """;

        Map<Long, StandardAssessmentsDto> grouped = new LinkedHashMap<>();

        jdbc.query(sql, rs -> {
            long stdId = rs.getLong("standard_id");
            grouped.computeIfAbsent(stdId, id -> {
                StandardAssessmentsDto dto = new StandardAssessmentsDto();
                try {
                    dto.setStandardId(id);
                    dto.setStandardName(rs.getString("standard_name"));
                } catch (Exception ignored) {}
                dto.setItems(new ArrayList<>());
                return dto;
            });

            AssessmentItemDto item = new AssessmentItemDto();
            item.setConceptId(rs.getLong("concept_id"));
            item.setUnit(rs.getString("unit"));
            item.setDescription(rs.getString("description"));

            long aId = rs.getLong("assessment_id");
            if (!rs.wasNull()) {
                item.setAssessmentId(aId);
                double ss = rs.getDouble("student_score");
                item.setStudentScore(rs.wasNull() ? null : ss);
                double ts = rs.getDouble("teacher_score");
                item.setTeacherScore(rs.wasNull() ? null : ts);
                item.setStudentNotes(rs.getString("student_notes"));
                item.setTeacherFeedback(rs.getString("teacher_feedback"));
            }
            grouped.get(stdId).getItems().add(item);
        }, studentId);

        return new ArrayList<>(grouped.values());
    }

    public AssessmentItemDto upsertStudentScore(Long studentId, Long conceptId, StudentScoreRequest req) {
        jdbc.update("""
            INSERT INTO assessments (student_id, concept_id, standard_id, student_score, student_notes)
            VALUES (?, ?, (SELECT standard_id FROM concepts WHERE id = ?), ?, ?)
            ON CONFLICT (student_id, concept_id)
            WHERE concept_id IS NOT NULL
            DO UPDATE SET
                student_score = EXCLUDED.student_score,
                student_notes = EXCLUDED.student_notes
            """,
            studentId, conceptId, conceptId,
            req.getStudentScore(),
            req.getStudentNotes()
        );

        return jdbc.queryForObject("""
            SELECT a.id AS assessment_id, c.id AS concept_id, c.unit, c.description,
                   a.student_score, a.teacher_score, a.student_notes, a.teacher_feedback
            FROM assessments a
            JOIN concepts c ON a.concept_id = c.id
            WHERE a.student_id = ? AND a.concept_id = ?
            """,
            (rs, rowNum) -> {
                AssessmentItemDto dto = new AssessmentItemDto();
                dto.setAssessmentId(rs.getLong("assessment_id"));
                dto.setConceptId(rs.getLong("concept_id"));
                dto.setUnit(rs.getString("unit"));
                dto.setDescription(rs.getString("description"));
                double ss = rs.getDouble("student_score");
                dto.setStudentScore(rs.wasNull() ? null : ss);
                double ts = rs.getDouble("teacher_score");
                dto.setTeacherScore(rs.wasNull() ? null : ts);
                dto.setStudentNotes(rs.getString("student_notes"));
                dto.setTeacherFeedback(rs.getString("teacher_feedback"));
                return dto;
            },
            studentId, conceptId
        );
    }

    /**
     * Returns true only when the given student is enrolled in at least one
     * class that is assigned to the teacher identified by {@code teacherEmail}.
     */
    public boolean isStudentInTeacherClass(String teacherEmail, Long studentId) {
        Integer count = jdbc.queryForObject(
            """
            SELECT COUNT(*)
            FROM student_classes sc
            JOIN classes c ON sc.class_id = c.id
            JOIN teachers t ON c.teacher_id = t.id
            JOIN users u ON t.user_id = u.id
            WHERE u.email = ? AND sc.student_id = ?
            """,
            Integer.class, teacherEmail, studentId
        );
        return count != null && count > 0;
    }

    /**
     * Upserts the teacher's score and feedback for a student/concept/class triplet.
     * The caller is responsible for verifying class ownership before invoking this.
     */
    public AssessmentItemDto upsertTeacherScore(Long studentId, Long classId,
                                                Long conceptId, TeacherScoreRequest req) {
        int updated = jdbc.update("""
            UPDATE assessments
            SET teacher_score = ?, teacher_feedback = ?
            WHERE student_id = ? AND concept_id = ? AND class_id = ?
            """,
            req.getTeacherScore(), req.getTeacherFeedback(),
            studentId, conceptId, classId
        );
        if (updated == 0) {
            jdbc.update("""
                INSERT INTO assessments
                    (student_id, concept_id, class_id, standard_id, teacher_score, teacher_feedback)
                VALUES (?, ?, ?, (SELECT standard_id FROM concepts WHERE id = ?), ?, ?)
                """,
                studentId, conceptId, classId, conceptId,
                req.getTeacherScore(), req.getTeacherFeedback()
            );
        }

        return jdbc.queryForObject("""
            SELECT a.id AS assessment_id, c.id AS concept_id, c.unit, c.description,
                   a.student_score, a.teacher_score, a.student_notes, a.teacher_feedback
            FROM assessments a
            JOIN concepts c ON a.concept_id = c.id
            WHERE a.student_id = ? AND a.concept_id = ? AND a.class_id = ?
            """,
            (rs, rowNum) -> {
                AssessmentItemDto dto = new AssessmentItemDto();
                dto.setAssessmentId(rs.getLong("assessment_id"));
                dto.setConceptId(rs.getLong("concept_id"));
                dto.setUnit(rs.getString("unit"));
                dto.setDescription(rs.getString("description"));
                double ss = rs.getDouble("student_score");
                dto.setStudentScore(rs.wasNull() ? null : ss);
                double ts = rs.getDouble("teacher_score");
                dto.setTeacherScore(rs.wasNull() ? null : ts);
                dto.setStudentNotes(rs.getString("student_notes"));
                dto.setTeacherFeedback(rs.getString("teacher_feedback"));
                return dto;
            },
            studentId, conceptId, classId
        );
    }

    // ── Class-aware methods ────────────────────────────────────────────────

    /** Returns every class the given student is currently enrolled in. */
    public List<StudentClassDto> getEnrolledClasses(Long studentId) {
        return jdbc.query(
            """
            SELECT c.id AS class_id, c.name AS class_name, c.grade,
                   c.gender_type::text AS gender_type,
                   u.name AS teacher_name
            FROM student_classes sc
            JOIN classes c ON sc.class_id = c.id
            LEFT JOIN teachers t ON c.teacher_id = t.id
            LEFT JOIN users u ON t.user_id = u.id
            WHERE sc.student_id = ?
            ORDER BY c.name
            """,
            (rs, rowNum) -> new StudentClassDto(
                rs.getLong("class_id"),
                rs.getString("class_name"),
                rs.getInt("grade"),
                rs.getString("gender_type"),
                rs.getString("teacher_name")
            ),
            studentId
        );
    }

    /** Assessments for a student scoped to one class (class_id on each row). */
    public List<StandardAssessmentsDto> getStudentAssessmentsByClass(Long studentId, Long classId) {
        String sql = """
            SELECT
                st.id AS standard_id, st.name AS standard_name,
                c.id AS concept_id, c.unit, c.description,
                a.id AS assessment_id,
                a.student_score, a.teacher_score,
                a.student_notes, a.teacher_feedback
            FROM standards st
            JOIN concepts c ON c.standard_id = st.id
            LEFT JOIN assessments a
                   ON a.concept_id = c.id
                  AND a.student_id = ?
                  AND a.class_id   = ?
            ORDER BY st.id, c.id
            """;

        Map<Long, StandardAssessmentsDto> grouped = new LinkedHashMap<>();

        jdbc.query(sql, rs -> {
            long stdId = rs.getLong("standard_id");
            grouped.computeIfAbsent(stdId, id -> {
                StandardAssessmentsDto dto = new StandardAssessmentsDto();
                try {
                    dto.setStandardId(id);
                    dto.setStandardName(rs.getString("standard_name"));
                } catch (Exception ignored) {}
                dto.setItems(new ArrayList<>());
                return dto;
            });

            AssessmentItemDto item = new AssessmentItemDto();
            item.setConceptId(rs.getLong("concept_id"));
            item.setUnit(rs.getString("unit"));
            item.setDescription(rs.getString("description"));

            long aId = rs.getLong("assessment_id");
            if (!rs.wasNull()) {
                item.setAssessmentId(aId);
                double ss = rs.getDouble("student_score");
                item.setStudentScore(rs.wasNull() ? null : ss);
                double ts = rs.getDouble("teacher_score");
                item.setTeacherScore(rs.wasNull() ? null : ts);
                item.setStudentNotes(rs.getString("student_notes"));
                item.setTeacherFeedback(rs.getString("teacher_feedback"));
            }
            grouped.get(stdId).getItems().add(item);
        }, studentId, classId);

        return new ArrayList<>(grouped.values());
    }

    /** Upserts student self-score for a specific class. */
    public AssessmentItemDto upsertStudentScoreByClass(Long studentId, Long classId,
                                                       Long conceptId, StudentScoreRequest req) {
        // UPDATE existing row first; INSERT only when no row exists yet.
        // This avoids relying on any specific unique-index name in the DB.
        int updated = jdbc.update("""
            UPDATE assessments
            SET student_score = ?, student_notes = ?
            WHERE student_id = ? AND concept_id = ? AND class_id = ?
            """,
            req.getStudentScore(), req.getStudentNotes(),
            studentId, conceptId, classId
        );
        if (updated == 0) {
            jdbc.update("""
                INSERT INTO assessments
                    (student_id, concept_id, class_id, standard_id, student_score, student_notes)
                VALUES (?, ?, ?, (SELECT standard_id FROM concepts WHERE id = ?), ?, ?)
                """,
                studentId, conceptId, classId, conceptId,
                req.getStudentScore(), req.getStudentNotes()
            );
        }

        return jdbc.queryForObject("""
            SELECT a.id AS assessment_id, c.id AS concept_id, c.unit, c.description,
                   a.student_score, a.teacher_score, a.student_notes, a.teacher_feedback
            FROM assessments a
            JOIN concepts c ON a.concept_id = c.id
            WHERE a.student_id = ? AND a.concept_id = ? AND a.class_id = ?
            """,
            (rs, rowNum) -> {
                AssessmentItemDto dto = new AssessmentItemDto();
                dto.setAssessmentId(rs.getLong("assessment_id"));
                dto.setConceptId(rs.getLong("concept_id"));
                dto.setUnit(rs.getString("unit"));
                dto.setDescription(rs.getString("description"));
                double ss = rs.getDouble("student_score");
                dto.setStudentScore(rs.wasNull() ? null : ss);
                double ts = rs.getDouble("teacher_score");
                dto.setTeacherScore(rs.wasNull() ? null : ts);
                dto.setStudentNotes(rs.getString("student_notes"));
                dto.setTeacherFeedback(rs.getString("teacher_feedback"));
                return dto;
            },
            studentId, conceptId, classId
        );
    }

    /** Grade overview for a student scoped to one class, with class-wide distribution. */
    public ScoresOverviewDto getOverviewByClass(Long studentId, Long classId) {
        String stdSql = """
            SELECT st.id, st.name,
                   AVG(COALESCE(a.teacher_score, a.student_score)) AS avg_score
            FROM standards st
            JOIN concepts c ON c.standard_id = st.id
            LEFT JOIN assessments a
                   ON a.concept_id = c.id
                  AND a.student_id = ?
                  AND a.class_id   = ?
            GROUP BY st.id, st.name
            ORDER BY st.id
            """;

        List<ScoresOverviewDto.StandardGrade> stdGrades = jdbc.query(stdSql, (rs, rowNum) -> {
            double avg = rs.getDouble("avg_score");
            return new ScoresOverviewDto.StandardGrade(
                rs.getLong("id"),
                rs.getString("name"),
                rs.wasNull() ? null : Math.round(avg * 100.0) / 100.0
            );
        }, studentId, classId);

        double overallSum = 0; int overallCount = 0;
        for (ScoresOverviewDto.StandardGrade sg : stdGrades) {
            if (sg.getGrade() != null) { overallSum += sg.getGrade(); overallCount++; }
        }
        Double currentGrade = overallCount > 0
            ? Math.round((overallSum / overallCount) * 100.0) / 100.0
            : null;

        // Class-wide score distribution scoped to this class
        String distSql = """
            SELECT ROUND(COALESCE(a.teacher_score, a.student_score)) AS score, COUNT(*) AS cnt
            FROM assessments a
            WHERE a.class_id = ?
              AND a.concept_id IS NOT NULL
              AND COALESCE(a.teacher_score, a.student_score) IS NOT NULL
            GROUP BY ROUND(COALESCE(a.teacher_score, a.student_score))
            ORDER BY score
            """;

        List<ScoresOverviewDto.ScoreCount> distribution = jdbc.query(distSql, (rs, rowNum) ->
            new ScoresOverviewDto.ScoreCount(rs.getInt("score"), rs.getInt("cnt"))
        , classId);

        ScoresOverviewDto overview = new ScoresOverviewDto();
        overview.setCurrentGrade(currentGrade);
        overview.setStandardGrades(stdGrades);
        overview.setClassDistribution(distribution);
        return overview;
    }

    public ScoresOverviewDto getOverview(Long studentId) {
        // Per-standard effective grade (teacher overrides student)
        String stdSql = """
            SELECT st.id, st.name,
                   AVG(COALESCE(a.teacher_score, a.student_score)) AS avg_score
            FROM standards st
            JOIN concepts c ON c.standard_id = st.id
            LEFT JOIN assessments a ON a.concept_id = c.id AND a.student_id = ?
            GROUP BY st.id, st.name
            ORDER BY st.id
            """;

        List<ScoresOverviewDto.StandardGrade> stdGrades = jdbc.query(stdSql, (rs, rowNum) -> {
            double avg = rs.getDouble("avg_score");
            return new ScoresOverviewDto.StandardGrade(
                rs.getLong("id"),
                rs.getString("name"),
                rs.wasNull() ? null : Math.round(avg * 100.0) / 100.0
            );
        }, studentId);

        // Overall grade = average of non-null standard grades
        double overallSum = 0; int overallCount = 0;
        for (ScoresOverviewDto.StandardGrade sg : stdGrades) {
            if (sg.getGrade() != null) { overallSum += sg.getGrade(); overallCount++; }
        }
        Double currentGrade = overallCount > 0
            ? Math.round((overallSum / overallCount) * 100.0) / 100.0
            : null;

        // Class-wide score distribution (all students, teacher score overrides student score)
        String distSql = """
            SELECT ROUND(COALESCE(a.teacher_score, a.student_score)) AS score, COUNT(*) AS cnt
            FROM assessments a
            WHERE a.concept_id IS NOT NULL
              AND COALESCE(a.teacher_score, a.student_score) IS NOT NULL
            GROUP BY ROUND(COALESCE(a.teacher_score, a.student_score))
            ORDER BY score
            """;

        List<ScoresOverviewDto.ScoreCount> distribution = jdbc.query(distSql, (rs, rowNum) ->
            new ScoresOverviewDto.ScoreCount(rs.getInt("score"), rs.getInt("cnt"))
        );

        ScoresOverviewDto overview = new ScoresOverviewDto();
        overview.setCurrentGrade(currentGrade);
        overview.setStandardGrades(stdGrades);
        overview.setClassDistribution(distribution);
        return overview;
    }
}
