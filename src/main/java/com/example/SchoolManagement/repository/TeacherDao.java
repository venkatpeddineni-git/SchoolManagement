package com.example.SchoolManagement.repository;

import com.example.SchoolManagement.dto.TeacherClassViewDto;
import com.example.SchoolManagement.dto.TeacherDto;
import com.example.SchoolManagement.dto.TeacherRequest;
import com.example.SchoolManagement.dto.TeacherStudentGradeDto;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.*;
import java.util.stream.Collectors;

@Repository
public class TeacherDao {

    private final JdbcTemplate jdbc;

    public TeacherDao(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    private static final String SELECT_ALL = """
        SELECT t.id, t.user_id, u.name, u.email,
               COALESCE(array_agg(c.name ORDER BY c.name) FILTER (WHERE c.name IS NOT NULL), '{}') AS class_names
        FROM teachers t
        JOIN users u ON t.user_id = u.id
        LEFT JOIN classes c ON c.teacher_id = t.id
        GROUP BY t.id, t.user_id, u.name, u.email
        ORDER BY u.email
        """;

    public List<TeacherDto> findAll() {
        return jdbc.query(SELECT_ALL, (rs, rowNum) -> {
            List<String> classes = Collections.emptyList();
            java.sql.Array arr = rs.getArray("class_names");
            if (arr != null) {
                classes = Arrays.asList((String[]) arr.getArray());
            }
            return new TeacherDto(
                rs.getLong("id"),
                rs.getLong("user_id"),
                rs.getString("name"),
                rs.getString("email"),
                classes
            );
        });
    }

    public Optional<TeacherDto> findById(Long id) {
        String sql = SELECT_ALL.replace("GROUP BY", "WHERE t.id = ? GROUP BY");
        List<TeacherDto> result = jdbc.query(sql, (rs, rowNum) -> {
            List<String> classes = Collections.emptyList();
            java.sql.Array arr = rs.getArray("class_names");
            if (arr != null) {
                classes = Arrays.asList((String[]) arr.getArray());
            }
            return new TeacherDto(
                rs.getLong("id"),
                rs.getLong("user_id"),
                rs.getString("name"),
                rs.getString("email"),
                classes
            );
        }, id);
        return result.stream().findFirst();
    }

    public TeacherDto create(TeacherRequest req) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbc.update(con -> {
            PreparedStatement ps = con.prepareStatement(
                "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'TEACHER'::user_role)",
                Statement.RETURN_GENERATED_KEYS
            );
            ps.setString(1, req.getName());
            ps.setString(2, req.getEmail());
            ps.setString(3, req.getPassword() != null ? req.getPassword() : "changeme");
            return ps;
        }, keyHolder);

        long userId = ((Number) keyHolder.getKeys().get("id")).longValue();

        KeyHolder teacherKeyHolder = new GeneratedKeyHolder();
        jdbc.update(con -> {
            PreparedStatement ps = con.prepareStatement(
                "INSERT INTO teachers (user_id) VALUES (?)",
                Statement.RETURN_GENERATED_KEYS
            );
            ps.setLong(1, userId);
            return ps;
        }, teacherKeyHolder);

        long teacherId = ((Number) teacherKeyHolder.getKeys().get("id")).longValue();
        return findById(teacherId).orElseThrow();
    }

    public TeacherDto update(Long teacherId, TeacherRequest req) {
        jdbc.update("""
            UPDATE users u SET name = ?, email = ?
            FROM teachers t WHERE t.user_id = u.id AND t.id = ?
            """, req.getName(), req.getEmail(), teacherId);
        return findById(teacherId).orElseThrow();
    }

    public void delete(Long teacherId) {
        jdbc.update("DELETE FROM users WHERE id = (SELECT user_id FROM teachers WHERE id = ?)", teacherId);
    }

    public List<TeacherClassViewDto> getTeacherDashboard(String email) {
        // Step 1: get all classes assigned to this teacher
        List<TeacherClassViewDto> classes = jdbc.query("""
                SELECT c.id AS class_id, c.name AS class_name, c.grade, c.gender_type::text AS gender_type
                FROM classes c
                JOIN teachers t ON c.teacher_id = t.id
                JOIN users u ON t.user_id = u.id
                WHERE u.email = ?
                ORDER BY c.name
                """,
                (rs, rowNum) -> new TeacherClassViewDto(
                        rs.getLong("class_id"),
                        rs.getString("class_name"),
                        rs.getInt("grade"),
                        rs.getString("gender_type"),
                        new ArrayList<>()
                ), email);

        // Step 2: for each class fetch enrolled students with per-standard avg scores
        for (TeacherClassViewDto cls : classes) {
            cls.setStudents(getStudentsWithGrades(cls.getClassId()));
        }
        return classes;
    }

    private List<TeacherStudentGradeDto> getStudentsWithGrades(Long classId) {
        // Returns one row per (student, standard): student info + avg score for that standard.
        // Assessments are scoped to this specific class to prevent scores from other classes
        // or legacy class-less rows from leaking into this view.
        String sql = """
                SELECT s.id AS student_id, u.name, u.email, s.gender::text AS gender,
                       st.id AS standard_id, st.name AS standard_name,
                       AVG(COALESCE(a.teacher_score, a.student_score)) AS avg_score
                FROM student_classes sc
                JOIN students s ON sc.student_id = s.id
                JOIN users u ON s.user_id = u.id
                CROSS JOIN standards st
                LEFT JOIN concepts c2 ON c2.standard_id = st.id
                LEFT JOIN assessments a
                       ON a.concept_id  = c2.id
                      AND a.student_id  = s.id
                      AND a.class_id    = sc.class_id
                WHERE sc.class_id = ?
                GROUP BY s.id, u.name, u.email, s.gender, st.id, st.name
                ORDER BY u.name, st.id
                """;

        // Accumulate rows into a map keyed by student_id
        Map<Long, TeacherStudentGradeDto> studentMap = new LinkedHashMap<>();

        jdbc.query(sql, rs -> {
            long sid        = rs.getLong("student_id");
            String name     = rs.getString("name");
            String email    = rs.getString("email");
            String gender   = rs.getString("gender");
            long stdId      = rs.getLong("standard_id");
            String stdName  = rs.getString("standard_name");
            double raw      = rs.getDouble("avg_score");
            Double avg      = rs.wasNull() ? null : Math.round(raw * 100.0) / 100.0;

            studentMap.computeIfAbsent(sid, id ->
                    new TeacherStudentGradeDto(id, name, email, gender, null, new ArrayList<>())
            );
            studentMap.get(sid).getStandardGrades().add(
                    new TeacherStudentGradeDto.StandardGradeEntry(stdId, stdName, avg)
            );
        }, classId);

        // Compute overall grade (mean of non-null standard averages)
        for (TeacherStudentGradeDto stu : studentMap.values()) {
            List<Double> nonNull = stu.getStandardGrades().stream()
                    .map(TeacherStudentGradeDto.StandardGradeEntry::getAvgScore)
                    .filter(Objects::nonNull)
                    .collect(Collectors.toList());
            if (!nonNull.isEmpty()) {
                double overall = nonNull.stream().mapToDouble(Double::doubleValue).average().orElse(0);
                stu.setOverallGrade(Math.round(overall * 100.0) / 100.0);
            }
        }
        return new ArrayList<>(studentMap.values());
    }

    public boolean teacherHasClass(String email) {
        Integer count = jdbc.queryForObject(
            """
            SELECT COUNT(*) FROM classes c
            JOIN teachers t ON c.teacher_id = t.id
            JOIN users u ON t.user_id = u.id
            WHERE u.email = ?
            """,
            Integer.class, email
        );
        return count != null && count > 0;
    }
}
