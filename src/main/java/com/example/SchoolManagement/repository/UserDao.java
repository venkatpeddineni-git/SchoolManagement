package com.example.SchoolManagement.repository;

import com.example.SchoolManagement.model.User;
import com.example.SchoolManagement.model.UserRole;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;

@Repository
public class UserDao {

    private final JdbcTemplate jdbcTemplate;

    public UserDao(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public Optional<User> findByEmail(String email) {
        String sql = "SELECT id, name, email, password, role, created_at FROM users WHERE email = ?";
        List<User> results = jdbcTemplate.query(sql, userRowMapper(), email);
        return results.stream().findFirst();
    }

    public void createUser(String name, String email, String password, String role) {
        jdbcTemplate.update(
            "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?::user_role)",
            name, email, password, role.toUpperCase()
        );
    }

    public boolean existsByEmail(String email) {
        String sql = "SELECT COUNT(*) FROM users WHERE email = ?";
        Integer count = jdbcTemplate.queryForObject(sql, Integer.class, email);
        return count != null && count > 0;
    }

    private RowMapper<User> userRowMapper() {
        return (rs, rowNum) -> {
            User user = new User();
            user.setId(rs.getLong("id"));
            user.setName(rs.getString("name"));
            user.setEmail(rs.getString("email"));
            user.setPassword(rs.getString("password"));
            user.setRole(UserRole.valueOf(rs.getString("role")));
            Timestamp ts = rs.getTimestamp("created_at");
            if (ts != null) {
                user.setCreatedAt(ts.toInstant());
            }
            return user;
        };
    }
}
