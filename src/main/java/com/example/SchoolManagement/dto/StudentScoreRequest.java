package com.example.SchoolManagement.dto;

public class StudentScoreRequest {
    private Double studentScore;
    private String studentNotes;

    public Double getStudentScore() { return studentScore; }
    public void setStudentScore(Double studentScore) { this.studentScore = studentScore; }

    public String getStudentNotes() { return studentNotes; }
    public void setStudentNotes(String studentNotes) { this.studentNotes = studentNotes; }
}
