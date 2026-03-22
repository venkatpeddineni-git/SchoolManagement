package com.example.SchoolManagement.dto;

import java.util.List;

public class TeacherStudentGradeDto {

    private Long studentId;
    private String name;
    private String email;
    private String gender;
    private Double overallGrade;
    private List<StandardGradeEntry> standardGrades;

    public TeacherStudentGradeDto() {}

    public TeacherStudentGradeDto(Long studentId, String name, String email,
                                  String gender, Double overallGrade,
                                  List<StandardGradeEntry> standardGrades) {
        this.studentId = studentId;
        this.name = name;
        this.email = email;
        this.gender = gender;
        this.overallGrade = overallGrade;
        this.standardGrades = standardGrades;
    }

    public Long getStudentId()    { return studentId; }
    public String getName()       { return name; }
    public String getEmail()      { return email; }
    public String getGender()     { return gender; }
    public Double getOverallGrade() { return overallGrade; }
    public List<StandardGradeEntry> getStandardGrades() { return standardGrades; }

    public void setStudentId(Long studentId)    { this.studentId = studentId; }
    public void setName(String name)            { this.name = name; }
    public void setEmail(String email)          { this.email = email; }
    public void setGender(String gender)        { this.gender = gender; }
    public void setOverallGrade(Double g)       { this.overallGrade = g; }
    public void setStandardGrades(List<StandardGradeEntry> sg) { this.standardGrades = sg; }

    public static class StandardGradeEntry {
        private Long standardId;
        private String standardName;
        private Double avgScore;

        public StandardGradeEntry() {}

        public StandardGradeEntry(Long standardId, String standardName, Double avgScore) {
            this.standardId = standardId;
            this.standardName = standardName;
            this.avgScore = avgScore;
        }

        public Long getStandardId()      { return standardId; }
        public String getStandardName()  { return standardName; }
        public Double getAvgScore()      { return avgScore; }

        public void setStandardId(Long standardId)       { this.standardId = standardId; }
        public void setStandardName(String standardName) { this.standardName = standardName; }
        public void setAvgScore(Double avgScore)         { this.avgScore = avgScore; }
    }
}
