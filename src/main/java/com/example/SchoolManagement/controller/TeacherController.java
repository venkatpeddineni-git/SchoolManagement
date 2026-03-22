package com.example.SchoolManagement.controller;

import com.example.SchoolManagement.dto.AssessmentItemDto;
import com.example.SchoolManagement.dto.StandardAssessmentsDto;
import com.example.SchoolManagement.dto.TeacherClassViewDto;
import com.example.SchoolManagement.dto.TeacherScoreRequest;
import com.example.SchoolManagement.service.TeacherDashboardService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/teacher")
@PreAuthorize("hasRole('TEACHER')")
public class TeacherController {

    private final TeacherDashboardService service;

    public TeacherController(TeacherDashboardService service) {
        this.service = service;
    }

    /**
     * Returns only the classes assigned to the currently logged-in teacher,
     * each with the enrolled students and their per-standard average scores.
     */
    @GetMapping("/classes")
    public List<TeacherClassViewDto> getMyClasses(Authentication auth) {
        return service.getDashboard(auth.getName());
    }

    /**
     * Returns all concept-level assessments for a student within a specific class.
     * The teacher must own the class and the student must be enrolled; otherwise 403.
     */
    @GetMapping("/classes/{classId}/students/{studentId}/assessments")
    public List<StandardAssessmentsDto> getStudentAssessments(
            @PathVariable Long classId,
            @PathVariable Long studentId,
            Authentication auth) {
        return service.getStudentAssessments(auth.getName(), classId, studentId);
    }

    /**
     * Saves the teacher's score and feedback for one concept of a student within a class.
     * The teacher must own the class and the student must be enrolled; otherwise 403.
     */
    @PutMapping("/classes/{classId}/students/{studentId}/assessments/{conceptId}")
    public AssessmentItemDto upsertTeacherScore(
            @PathVariable Long classId,
            @PathVariable Long studentId,
            @PathVariable Long conceptId,
            @RequestBody TeacherScoreRequest req,
            Authentication auth) {
        return service.upsertTeacherScore(auth.getName(), classId, studentId, conceptId, req);
    }
}
