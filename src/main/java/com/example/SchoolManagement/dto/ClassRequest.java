package com.example.SchoolManagement.dto;

public class ClassRequest {
    private String name;
    private Integer grade;
    private String genderType;
    private Long teacherId;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public Integer getGrade() { return grade; }
    public void setGrade(Integer grade) { this.grade = grade; }

    public String getGenderType() { return genderType; }
    public void setGenderType(String genderType) { this.genderType = genderType; }

    public Long getTeacherId() { return teacherId; }
    public void setTeacherId(Long teacherId) { this.teacherId = teacherId; }
}
