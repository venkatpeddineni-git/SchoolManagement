package com.example.SchoolManagement.dto;

public class AssessmentItemDto {
    private Long assessmentId;
    private Long conceptId;
    private String unit;
    private String description;
    private Double studentScore;
    private Double teacherScore;
    private String studentNotes;
    private String teacherFeedback;

    public Long getAssessmentId() { return assessmentId; }
    public void setAssessmentId(Long assessmentId) { this.assessmentId = assessmentId; }

    public Long getConceptId() { return conceptId; }
    public void setConceptId(Long conceptId) { this.conceptId = conceptId; }

    public String getUnit() { return unit; }
    public void setUnit(String unit) { this.unit = unit; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Double getStudentScore() { return studentScore; }
    public void setStudentScore(Double studentScore) { this.studentScore = studentScore; }

    public Double getTeacherScore() { return teacherScore; }
    public void setTeacherScore(Double teacherScore) { this.teacherScore = teacherScore; }

    public String getStudentNotes() { return studentNotes; }
    public void setStudentNotes(String studentNotes) { this.studentNotes = studentNotes; }

    public String getTeacherFeedback() { return teacherFeedback; }
    public void setTeacherFeedback(String teacherFeedback) { this.teacherFeedback = teacherFeedback; }
}
