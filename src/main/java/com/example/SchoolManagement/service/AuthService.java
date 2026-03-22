package com.example.SchoolManagement.service;

import com.example.SchoolManagement.dto.LoginRequest;
import com.example.SchoolManagement.dto.LoginResponse;
import com.example.SchoolManagement.model.User;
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

    public AuthService(AuthenticationManager authenticationManager,
                       JwtTokenProvider jwtTokenProvider,
                       UserDao userDao) {
        this.authenticationManager = authenticationManager;
        this.jwtTokenProvider = jwtTokenProvider;
        this.userDao = userDao;
    }

    public LoginResponse login(LoginRequest request) {
        if (request.getEmail() == null || !request.getEmail().toLowerCase().endsWith("@micds.org")) {
            throw new BadCredentialsException("Only MICDS.ORG email accounts are allowed");
        }

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()
                )
        );

        String token = jwtTokenProvider.generateToken(authentication);

        User user = userDao.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));

        return new LoginResponse(
                token,
                user.getEmail(),
                user.getRole().name(),
                user.getName()
        );
    }
}
