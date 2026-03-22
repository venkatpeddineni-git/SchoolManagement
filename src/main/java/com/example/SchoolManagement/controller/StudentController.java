package com.example.SchoolManagement.controller;

import com.example.SchoolManagement.dto.*;
import com.example.SchoolManagement.service.StudentAssessmentService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/student")
public class StudentController {

    private final StudentAssessmentService service;

    public StudentController(StudentAssessmentService service) {
        this.service = service;
    }

    @GetMapping("/status")
    public Map<String, Object> getStatus(Authentication auth) {
        String email = auth.getName();
        boolean isTeacher = auth.getAuthorities().stream()
            .anyMatch(a -> a.getAuthority().equals("ROLE_TEACHER"));
        boolean hasClass = service.hasClassAssignment(email, isTeacher);
        return Map.of("hasClass", hasClass, "role", isTeacher ? "TEACHER" : "STUDENT");
    }

    @GetMapping("/assessments")
    public List<StandardAssessmentsDto> getAssessments(Authentication auth) {
        return service.getAssessments(auth.getName());
    }

    @PutMapping("/assessments/{conceptId}")
    public ResponseEntity<AssessmentItemDto> upsertScore(
            @PathVariable Long conceptId,
            @RequestBody StudentScoreRequest req,
            Authentication auth) {
        return ResponseEntity.ok(service.upsertScore(auth.getName(), conceptId, req));
    }

    @GetMapping("/overview")
    public ScoresOverviewDto getOverview(Authentication auth) {
        return service.getOverview(auth.getName());
    }

    // ── Class-scoped endpoints ────────────────────────────────────────────

    /** Lists every class the logged-in student is enrolled in. */
    @GetMapping("/classes")
    public List<StudentClassDto> getEnrolledClasses(Authentication auth) {
        return service.getEnrolledClasses(auth.getName());
    }

    /** Assessments for the logged-in student in a specific class. */
    @GetMapping("/classes/{classId}/assessments")
    public List<StandardAssessmentsDto> getAssessmentsByClass(
            @PathVariable Long classId,
            Authentication auth) {
        return service.getAssessmentsByClass(auth.getName(), classId);
    }

    /** Save/update the student's own score for a concept within a class. */
    @PutMapping("/classes/{classId}/assessments/{conceptId}")
    public ResponseEntity<AssessmentItemDto> upsertScoreByClass(
            @PathVariable Long classId,
            @PathVariable Long conceptId,
            @RequestBody StudentScoreRequest req,
            Authentication auth) {
        return ResponseEntity.ok(service.upsertScoreByClass(auth.getName(), classId, conceptId, req));
    }

    /** Grade overview for the logged-in student within a specific class. */
    @GetMapping("/classes/{classId}/overview")
    public ScoresOverviewDto getOverviewByClass(
            @PathVariable Long classId,
            Authentication auth) {
        return service.getOverviewByClass(auth.getName(), classId);
    }
}
