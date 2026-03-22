package com.example.SchoolManagement.service;

import com.example.SchoolManagement.dto.*;
import com.example.SchoolManagement.repository.AssessmentDao;
import com.example.SchoolManagement.repository.TeacherDao;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class TeacherDashboardService {

    private final TeacherDao teacherDao;
    private final AssessmentDao assessmentDao;

    public TeacherDashboardService(TeacherDao teacherDao, AssessmentDao assessmentDao) {
        this.teacherDao = teacherDao;
        this.assessmentDao = assessmentDao;
    }

    public List<TeacherClassViewDto> getDashboard(String email) {
        return teacherDao.getTeacherDashboard(email);
    }

    /**
     * Returns all concept-level assessments for a student scoped to a specific class.
     * Throws 403 if the student is not enrolled in that class or the teacher doesn't own it.
     */
    public List<StandardAssessmentsDto> getStudentAssessments(String teacherEmail,
                                                              Long classId, Long studentId) {
        verifyOwnership(teacherEmail, classId, studentId);
        return assessmentDao.getStudentAssessmentsByClass(studentId, classId);
    }

    /**
     * Saves teacher score and feedback for one concept of a student within a class.
     * Throws 403 if the teacher doesn't own the class or the student isn't enrolled in it.
     */
    public AssessmentItemDto upsertTeacherScore(String teacherEmail, Long classId,
                                                Long studentId, Long conceptId,
                                                TeacherScoreRequest req) {
        verifyOwnership(teacherEmail, classId, studentId);
        return assessmentDao.upsertTeacherScore(studentId, classId, conceptId, req);
    }

    private void verifyOwnership(String teacherEmail, Long classId, Long studentId) {
        if (!assessmentDao.isStudentInTeacherClass(teacherEmail, studentId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                "Student " + studentId + " is not enrolled in any of your classes.");
        }
    }
}
