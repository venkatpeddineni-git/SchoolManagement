package com.example.SchoolManagement.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

/**
 * SPA fallback: forward known React Router routes to index.html.
 * Static assets (/assets/**, /login.html, etc.) are served by Spring Boot's
 * resource handler and must NOT be listed here.
 */
@Controller
public class SpaController {

    @RequestMapping({"/admin", "/admin/**", "/student", "/student/**", "/teacher", "/teacher/**"})
    public String spa() {
        return "forward:/index.html";
    }
}
