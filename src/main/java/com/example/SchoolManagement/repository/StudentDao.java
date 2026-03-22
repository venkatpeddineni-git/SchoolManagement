package com.example.SchoolManagement.repository;

import com.example.SchoolManagement.dto.StudentDto;
import com.example.SchoolManagement.dto.StudentRequest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

@Repository
public class StudentDao {

    private final JdbcTemplate jdbc;

    public StudentDao(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    private static final String SELECT_ALL = """
        SELECT s.id, u.name, u.email, s.grade, s.gender::text,
               COALESCE(array_agg(c.name ORDER BY c.name) FILTER (WHERE c.name IS NOT NULL), '{}') AS class_names
        FROM students s
        JOIN users u ON s.user_id = u.id
        LEFT JOIN student_classes sc ON s.id = sc.student_id
        LEFT JOIN classes c ON sc.class_id = c.id
        GROUP BY s.id, u.name, u.email, s.grade, s.gender
        ORDER BY u.name
        """;

    public List<StudentDto> findAll() {
        return jdbc.query(SELECT_ALL, (rs, rowNum) -> {
            List<String> classes = Collections.emptyList();
            java.sql.Array arr = rs.getArray("class_names");
            if (arr != null) {
                classes = Arrays.asList((String[]) arr.getArray());
            }
            return new StudentDto(
                rs.getLong("id"),
                rs.getString("name"),
                rs.getString("email"),
                rs.getInt("grade"),
                rs.getString("gender"),
                classes
            );
        });
    }

    public Optional<StudentDto> findById(Long id) {
        String sql = SELECT_ALL.replace("GROUP BY", "WHERE s.id = ? GROUP BY");
        List<StudentDto> result = jdbc.query(sql, (rs, rowNum) -> {
            List<String> classes = Collections.emptyList();
            java.sql.Array arr = rs.getArray("class_names");
            if (arr != null) {
                classes = Arrays.asList((String[]) arr.getArray());
            }
            return new StudentDto(
                rs.getLong("id"),
                rs.getString("name"),
                rs.getString("email"),
                rs.getInt("grade"),
                rs.getString("gender"),
                classes
            );
        }, id);
        return result.stream().findFirst();
    }

    public StudentDto create(StudentRequest req) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbc.update(con -> {
            PreparedStatement ps = con.prepareStatement(
                "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'STUDENT'::user_role)",
                Statement.RETURN_GENERATED_KEYS
            );
            ps.setString(1, req.getName());
            ps.setString(2, req.getEmail());
            ps.setString(3, req.getPassword() != null ? req.getPassword() : "changeme");
            return ps;
        }, keyHolder);

        long userId = ((Number) keyHolder.getKeys().get("id")).longValue();

        KeyHolder studentKeyHolder = new GeneratedKeyHolder();
        jdbc.update(con -> {
            PreparedStatement ps = con.prepareStatement(
                "INSERT INTO students (user_id, grade, gender) VALUES (?, ?, ?::gender_type)",
                Statement.RETURN_GENERATED_KEYS
            );
            ps.setLong(1, userId);
            ps.setInt(2, req.getGrade() != null ? req.getGrade() : 0);
            ps.setString(3, req.getGender() != null ? req.getGender().toLowerCase() : "male");
            return ps;
        }, studentKeyHolder);

        long studentId = ((Number) studentKeyHolder.getKeys().get("id")).longValue();
        return findById(studentId).orElseThrow();
    }

    public StudentDto update(Long studentId, StudentRequest req) {
        jdbc.update("""
            UPDATE users u SET name = ?, email = ?
            FROM students s WHERE s.user_id = u.id AND s.id = ?
            """, req.getName(), req.getEmail(), studentId);

        jdbc.update("UPDATE students SET grade = ?, gender = ?::gender_type WHERE id = ?",
            req.getGrade() != null ? req.getGrade() : 0,
            req.getGender() != null ? req.getGender().toLowerCase() : "male",
            studentId);

        return findById(studentId).orElseThrow();
    }

    public void delete(Long studentId) {
        jdbc.update("DELETE FROM users WHERE id = (SELECT user_id FROM students WHERE id = ?)", studentId);
    }
}
