package com.example.SchoolManagement.service;

import com.example.SchoolManagement.dto.*;
import com.example.SchoolManagement.repository.AssessmentDao;
import com.example.SchoolManagement.repository.TeacherDao;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.List;


@Service
public class StudentAssessmentService {

    private final AssessmentDao assessmentDao;
    private final TeacherDao teacherDao;

    public StudentAssessmentService(AssessmentDao assessmentDao, TeacherDao teacherDao) {
        this.assessmentDao = assessmentDao;
        this.teacherDao = teacherDao;
    }

    public boolean hasClassAssignment(String email, boolean isTeacher) {
        return isTeacher
            ? teacherDao.teacherHasClass(email)
            : assessmentDao.studentHasClass(email);
    }

    public List<StandardAssessmentsDto> getAssessments(String email) {
        return assessmentDao.findStudentIdByEmail(email)
            .map(assessmentDao::getStudentAssessments)
            .orElse(Collections.emptyList());
    }

    public AssessmentItemDto upsertScore(String email, Long conceptId, StudentScoreRequest req) {
        Long studentId = assessmentDao.findStudentIdByEmail(email)
            .orElseThrow(() -> new IllegalArgumentException("No student record for: " + email));
        return assessmentDao.upsertStudentScore(studentId, conceptId, req);
    }

    public ScoresOverviewDto getOverview(String email) {
        return assessmentDao.findStudentIdByEmail(email)
            .map(assessmentDao::getOverview)
            .orElseGet(ScoresOverviewDto::new);
    }

    public List<StandardDto> getStandards() {
        return assessmentDao.getStandards();
    }

    public List<StandardAssessmentsDto> getAssessmentsByStudentId(Long studentId) {
        return assessmentDao.getAssessmentsByStudentId(studentId);
    }

    // ── Class-scoped methods ──────────────────────────────────────────────

    public List<StudentClassDto> getEnrolledClasses(String email) {
        return assessmentDao.findStudentIdByEmail(email)
            .map(assessmentDao::getEnrolledClasses)
            .orElse(Collections.emptyList());
    }

    public List<StandardAssessmentsDto> getAssessmentsByClass(String email, Long classId) {
        Long studentId = assessmentDao.findStudentIdByEmail(email)
            .orElseThrow(() -> new IllegalArgumentException("No student record for: " + email));
        return assessmentDao.getStudentAssessmentsByClass(studentId, classId);
    }

    public AssessmentItemDto upsertScoreByClass(String email, Long classId,
                                                Long conceptId, StudentScoreRequest req) {
        Long studentId = assessmentDao.findStudentIdByEmail(email)
            .orElseThrow(() -> new IllegalArgumentException("No student record for: " + email));
        return assessmentDao.upsertStudentScoreByClass(studentId, classId, conceptId, req);
    }

    public ScoresOverviewDto getOverviewByClass(String email, Long classId) {
        return assessmentDao.findStudentIdByEmail(email)
            .map(sid -> assessmentDao.getOverviewByClass(sid, classId))
            .orElseGet(ScoresOverviewDto::new);
    }
}
