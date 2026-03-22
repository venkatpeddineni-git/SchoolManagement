package com.example.SchoolManagement.service;

import com.example.SchoolManagement.dto.LoginRequest;
import com.example.SchoolManagement.dto.LoginResponse;
import com.example.SchoolManagement.dto.RegisterRequest;
import com.example.SchoolManagement.dto.StudentRequest;
import com.example.SchoolManagement.dto.TeacherRequest;
import com.example.SchoolManagement.model.User;
import com.example.SchoolManagement.repository.StudentDao;
import com.example.SchoolManagement.repository.TeacherDao;
import com.example.SchoolManagement.repository.UserDao;
import com.example.SchoolManagement.security.JwtTokenProvider;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final UserDao userDao;
    private final StudentDao studentDao;
    private final TeacherDao teacherDao;

    public AuthService(AuthenticationManager authenticationManager,
                       JwtTokenProvider jwtTokenProvider,
                       UserDao userDao,
                       StudentDao studentDao,
                       TeacherDao teacherDao) {
        this.authenticationManager = authenticationManager;
        this.jwtTokenProvider = jwtTokenProvider;
        this.userDao = userDao;
        this.studentDao = studentDao;
        this.teacherDao = teacherDao;
    }

    public LoginResponse login(LoginRequest request) {
        if (request.getEmail() == null || !request.getEmail().toLowerCase().endsWith("@micds.org")) {
            throw new BadCredentialsException("Only MICDS.ORG email accounts are allowed");
        }

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        String token = jwtTokenProvider.generateToken(authentication);

        User user = userDao.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));

        return new LoginResponse(token, user.getEmail(), user.getRole().name(), user.getName());
    }

    public LoginResponse register(RegisterRequest request) {
        // ── Validate common fields ────────────────────────────────
        if (request.getEmail() == null || !request.getEmail().toLowerCase().endsWith("@micds.org")) {
            throw new BadCredentialsException("Only MICDS.ORG email accounts are allowed");
        }
        if (request.getName() == null || request.getName().isBlank()) {
            throw new BadCredentialsException("Full name is required");
        }
        if (request.getPassword() == null || request.getPassword().length() < 6) {
            throw new BadCredentialsException("Password must be at least 6 characters");
        }
        if (userDao.existsByEmail(request.getEmail().toLowerCase())) {
            throw new BadCredentialsException("An account with this email already exists");
        }

        String email = request.getEmail().toLowerCase();
        String role  = (request.getRole() != null) ? request.getRole().toUpperCase() : "STUDENT";

        // ── Create the user record based on role ──────────────────
        switch (role) {
            case "ADMIN" -> userDao.createUser(request.getName(), email, request.getPassword(), "ADMIN");

            case "TEACHER" -> {
                TeacherRequest tr = new TeacherRequest();
                tr.setName(request.getName());
                tr.setEmail(email);
                tr.setPassword(request.getPassword());
                teacherDao.create(tr);
            }

            default -> {
                // STUDENT (default)
                StudentRequest sr = new StudentRequest();
                sr.setName(request.getName());
                sr.setEmail(email);
                sr.setPassword(request.getPassword());
                sr.setGrade(request.getGrade() != null ? request.getGrade() : 0);
                sr.setGender(request.getGender() != null ? request.getGender() : "male");
                studentDao.create(sr);
            }
        }

        // ── Auto-login: authenticate and issue JWT ────────────────
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.getPassword())
        );
        String token = jwtTokenProvider.generateToken(authentication);

        User user = userDao.findByEmail(email)
                .orElseThrow(() -> new BadCredentialsException("Registration failed unexpectedly"));

        return new LoginResponse(token, user.getEmail(), user.getRole().name(), user.getName());
    }
}
