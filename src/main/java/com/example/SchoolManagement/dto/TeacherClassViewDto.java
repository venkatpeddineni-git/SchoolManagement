package com.example.SchoolManagement.dto;

import java.util.List;

public class TeacherClassViewDto {

    private Long classId;
    private String className;
    private Integer grade;
    private String genderType;
    private List<TeacherStudentGradeDto> students;

    public TeacherClassViewDto() {}

    public TeacherClassViewDto(Long classId, String className, Integer grade,
                               String genderType, List<TeacherStudentGradeDto> students) {
        this.classId = classId;
        this.className = className;
        this.grade = grade;
        this.genderType = genderType;
        this.students = students;
    }

    public Long getClassId()      { return classId; }
    public String getClassName()  { return className; }
    public Integer getGrade()     { return grade; }
    public String getGenderType() { return genderType; }
    public List<TeacherStudentGradeDto> getStudents() { return students; }

    public void setClassId(Long classId)      { this.classId = classId; }
    public void setClassName(String n)        { this.className = n; }
    public void setGrade(Integer grade)       { this.grade = grade; }
    public void setGenderType(String gt)      { this.genderType = gt; }
    public void setStudents(List<TeacherStudentGradeDto> s) { this.students = s; }
}
