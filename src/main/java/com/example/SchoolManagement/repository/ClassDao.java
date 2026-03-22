package com.example.SchoolManagement.repository;

import com.example.SchoolManagement.dto.ClassDto;
import com.example.SchoolManagement.dto.ClassRequest;
import com.example.SchoolManagement.dto.StudentRefDto;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.List;
import java.util.Optional;

@Repository
public class ClassDao {

    private final JdbcTemplate jdbc;

    public ClassDao(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<ClassDto> findAll() {
        String sql = """
            SELECT c.id, c.name, NULLIF(c.grade, 0) AS grade, c.gender_type::text,
                   c.teacher_id, u.email AS teacher_email,
                   COUNT(sc.student_id) AS student_count
            FROM classes c
            LEFT JOIN teachers t ON c.teacher_id = t.id
            LEFT JOIN users u ON t.user_id = u.id
            LEFT JOIN student_classes sc ON c.id = sc.class_id
            GROUP BY c.id, c.name, c.grade, c.gender_type, c.teacher_id, u.email
            ORDER BY c.name
            """;

        List<ClassDto> classes = jdbc.query(sql, (rs, rowNum) -> {
            ClassDto dto = new ClassDto();
            dto.setId(rs.getLong("id"));
            dto.setName(rs.getString("name"));
            int grade = rs.getInt("grade");
            dto.setGrade(rs.wasNull() ? null : grade);
            dto.setGenderType(rs.getString("gender_type"));
            long tid = rs.getLong("teacher_id");
            dto.setTeacherId(rs.wasNull() ? null : tid);
            dto.setTeacherEmail(rs.getString("teacher_email"));
            dto.setStudentCount((int) rs.getLong("student_count"));
            return dto;
        });

        for (ClassDto cls : classes) {
            cls.setStudents(fetchStudentsForClass(cls.getId()));
        }
        return classes;
    }

    public Optional<ClassDto> findById(Long id) {
        String sql = """
            SELECT c.id, c.name, NULLIF(c.grade, 0) AS grade, c.gender_type::text,
                   c.teacher_id, u.email AS teacher_email,
                   COUNT(sc.student_id) AS student_count
            FROM classes c
            LEFT JOIN teachers t ON c.teacher_id = t.id
            LEFT JOIN users u ON t.user_id = u.id
            LEFT JOIN student_classes sc ON c.id = sc.class_id
            WHERE c.id = ?
            GROUP BY c.id, c.name, c.grade, c.gender_type, c.teacher_id, u.email
            """;

        List<ClassDto> result = jdbc.query(sql, (rs, rowNum) -> {
            ClassDto dto = new ClassDto();
            dto.setId(rs.getLong("id"));
            dto.setName(rs.getString("name"));
            int grade = rs.getInt("grade");
            dto.setGrade(rs.wasNull() ? null : grade);
            dto.setGenderType(rs.getString("gender_type"));
            long tid = rs.getLong("teacher_id");
            dto.setTeacherId(rs.wasNull() ? null : tid);
            dto.setTeacherEmail(rs.getString("teacher_email"));
            dto.setStudentCount((int) rs.getLong("student_count"));
            return dto;
        }, id);

        if (result.isEmpty()) return Optional.empty();
        ClassDto cls = result.get(0);
        cls.setStudents(fetchStudentsForClass(cls.getId()));
        return Optional.of(cls);
    }

    private List<StudentRefDto> fetchStudentsForClass(Long classId) {
        return jdbc.query("""
            SELECT s.id AS student_id, u.name, u.email
            FROM student_classes sc
            JOIN students s ON sc.student_id = s.id
            JOIN users u ON s.user_id = u.id
            WHERE sc.class_id = ?
            ORDER BY u.email
            """,
            (rs, rowNum) -> new StudentRefDto(
                rs.getLong("student_id"),
                rs.getString("name"),
                rs.getString("email")
            ),
            classId
        );
    }

    public ClassDto create(ClassRequest req) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbc.update(con -> {
            PreparedStatement ps = con.prepareStatement(
                "INSERT INTO classes (name, grade, gender_type, teacher_id) VALUES (?, ?, ?::class_gender_type, ?)",
                Statement.RETURN_GENERATED_KEYS
            );
            ps.setString(1, req.getName());
            ps.setInt(2, req.getGrade() != null ? req.getGrade() : 0);
            ps.setString(3, req.getGenderType() != null ? req.getGenderType() : "co-ed");
            if (req.getTeacherId() != null) {
                ps.setLong(4, req.getTeacherId());
            } else {
                ps.setNull(4, java.sql.Types.BIGINT);
            }
            return ps;
        }, keyHolder);

        long classId = ((Number) keyHolder.getKeys().get("id")).longValue();
        return findById(classId).orElseThrow();
    }

    public ClassDto update(Long classId, ClassRequest req) {
        jdbc.update("""
            UPDATE classes SET name = ?, grade = ?, gender_type = ?::class_gender_type, teacher_id = ?
            WHERE id = ?
            """,
            req.getName(),
            req.getGrade() != null ? req.getGrade() : 0,
            req.getGenderType() != null ? req.getGenderType() : "co-ed",
            req.getTeacherId(),
            classId
        );
        return findById(classId).orElseThrow();
    }

    public void delete(Long classId) {
        jdbc.update("DELETE FROM classes WHERE id = ?", classId);
    }

    public void addStudent(Long classId, Long studentId) {
        jdbc.update("INSERT INTO student_classes (student_id, class_id) VALUES (?, ?) ON CONFLICT DO NOTHING",
            studentId, classId);
    }

    public void removeStudent(Long classId, Long studentId) {
        jdbc.update("DELETE FROM student_classes WHERE class_id = ? AND student_id = ?", classId, studentId);
    }
}
