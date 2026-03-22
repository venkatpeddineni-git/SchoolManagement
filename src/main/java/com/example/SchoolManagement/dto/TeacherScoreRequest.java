package com.example.SchoolManagement.dto;

public class TeacherScoreRequest {
    private Double teacherScore;
    private String teacherFeedback;

    public Double getTeacherScore() { return teacherScore; }
    public void setTeacherScore(Double teacherScore) { this.teacherScore = teacherScore; }

    public String getTeacherFeedback() { return teacherFeedback; }
    public void setTeacherFeedback(String teacherFeedback) { this.teacherFeedback = teacherFeedback; }
}
