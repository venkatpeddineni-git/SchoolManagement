package com.example.SchoolManagement.controller;

import com.example.SchoolManagement.dto.*;
import com.example.SchoolManagement.service.ClassService;
import com.example.SchoolManagement.service.StudentAssessmentService;
import com.example.SchoolManagement.service.StudentService;
import com.example.SchoolManagement.service.TeacherService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final StudentService studentService;
    private final TeacherService teacherService;
    private final ClassService classService;
    private final StudentAssessmentService assessmentService;

    public AdminController(StudentService studentService,
                           TeacherService teacherService,
                           ClassService classService,
                           StudentAssessmentService assessmentService) {
        this.studentService = studentService;
        this.teacherService = teacherService;
        this.classService = classService;
        this.assessmentService = assessmentService;
    }

    // ── Students ──────────────────────────────────────────────────────

    @GetMapping("/students")
    public List<StudentDto> getStudents() {
        return studentService.getAll();
    }

    @GetMapping("/students/{id}")
    public StudentDto getStudent(@PathVariable Long id) {
        return studentService.getById(id);
    }

    @GetMapping("/students/{id}/assessments")
    public List<StandardAssessmentsDto> getStudentAssessments(@PathVariable Long id) {
        return assessmentService.getAssessmentsByStudentId(id);
    }

    @GetMapping("/standards")
    public List<StandardDto> getStandards() {
        return assessmentService.getStandards();
    }

    @PostMapping("/students")
    public ResponseEntity<StudentDto> createStudent(@RequestBody StudentRequest req) {
        return ResponseEntity.ok(studentService.create(req));
    }

    @PutMapping("/students/{id}")
    public ResponseEntity<StudentDto> updateStudent(@PathVariable Long id, @RequestBody StudentRequest req) {
        return ResponseEntity.ok(studentService.update(id, req));
    }

    @DeleteMapping("/students/{id}")
    public ResponseEntity<Void> deleteStudent(@PathVariable Long id) {
        studentService.delete(id);
        return ResponseEntity.noContent().build();
    }

    // ── Teachers ──────────────────────────────────────────────────────

    @GetMapping("/teachers")
    public List<TeacherDto> getTeachers() {
        return teacherService.getAll();
    }

    @GetMapping("/teachers/{id}")
    public TeacherDto getTeacher(@PathVariable Long id) {
        return teacherService.getById(id);
    }

    @PostMapping("/teachers")
    public ResponseEntity<TeacherDto> createTeacher(@RequestBody TeacherRequest req) {
        return ResponseEntity.ok(teacherService.create(req));
    }

    @PutMapping("/teachers/{id}")
    public ResponseEntity<TeacherDto> updateTeacher(@PathVariable Long id, @RequestBody TeacherRequest req) {
        return ResponseEntity.ok(teacherService.update(id, req));
    }

    @DeleteMapping("/teachers/{id}")
    public ResponseEntity<Void> deleteTeacher(@PathVariable Long id) {
        teacherService.delete(id);
        return ResponseEntity.noContent().build();
    }

    // ── Classes ───────────────────────────────────────────────────────

    @GetMapping("/classes")
    public List<ClassDto> getClasses() {
        return classService.getAll();
    }

    @GetMapping("/classes/{id}")
    public ClassDto getClass(@PathVariable Long id) {
        return classService.getById(id);
    }

    @PostMapping("/classes")
    public ResponseEntity<ClassDto> createClass(@RequestBody ClassRequest req) {
        return ResponseEntity.ok(classService.create(req));
    }

    @PutMapping("/classes/{id}")
    public ResponseEntity<ClassDto> updateClass(@PathVariable Long id, @RequestBody ClassRequest req) {
        return ResponseEntity.ok(classService.update(id, req));
    }

    @DeleteMapping("/classes/{id}")
    public ResponseEntity<Void> deleteClass(@PathVariable Long id) {
        classService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/classes/{classId}/students")
    public ResponseEntity<ClassDto> addStudentToClass(@PathVariable Long classId,
                                                      @RequestBody AddStudentToClassRequest req) {
        return ResponseEntity.ok(classService.addStudent(classId, req.getStudentId()));
    }

    @DeleteMapping("/classes/{classId}/students/{studentId}")
    public ResponseEntity<ClassDto> removeStudentFromClass(@PathVariable Long classId,
                                                           @PathVariable Long studentId) {
        return ResponseEntity.ok(classService.removeStudent(classId, studentId));
    }
}
