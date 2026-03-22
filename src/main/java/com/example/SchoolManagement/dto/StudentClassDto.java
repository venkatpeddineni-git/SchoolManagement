package com.example.SchoolManagement.dto;

public class StudentClassDto {
    private Long classId;
    private String className;
    private Integer grade;
    private String genderType;
    private String teacherName;

    public StudentClassDto() {}

    public StudentClassDto(Long classId, String className, Integer grade,
                           String genderType, String teacherName) {
        this.classId     = classId;
        this.className   = className;
        this.grade       = grade;
        this.genderType  = genderType;
        this.teacherName = teacherName;
    }

    public Long    getClassId()     { return classId; }
    public String  getClassName()   { return className; }
    public Integer getGrade()       { return grade; }
    public String  getGenderType()  { return genderType; }
    public String  getTeacherName() { return teacherName; }

    public void setClassId(Long classId)         { this.classId     = classId; }
    public void setClassName(String className)   { this.className   = className; }
    public void setGrade(Integer grade)          { this.grade       = grade; }
    public void setGenderType(String genderType) { this.genderType  = genderType; }
    public void setTeacherName(String teacherName) { this.teacherName = teacherName; }
}
