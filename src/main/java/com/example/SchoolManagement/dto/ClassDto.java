package com.example.SchoolManagement.dto;

import java.util.List;

public class ClassDto {
    private Long id;
    private String name;
    private Integer grade;
    private String genderType;
    private Long teacherId;
    private String teacherEmail;
    private int studentCount;
    private List<StudentRefDto> students;

    public ClassDto() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public Integer getGrade() { return grade; }
    public void setGrade(Integer grade) { this.grade = grade; }

    public String getGenderType() { return genderType; }
    public void setGenderType(String genderType) { this.genderType = genderType; }

    public Long getTeacherId() { return teacherId; }
    public void setTeacherId(Long teacherId) { this.teacherId = teacherId; }

    public String getTeacherEmail() { return teacherEmail; }
    public void setTeacherEmail(String teacherEmail) { this.teacherEmail = teacherEmail; }

    public int getStudentCount() { return studentCount; }
    public void setStudentCount(int studentCount) { this.studentCount = studentCount; }

    public List<StudentRefDto> getStudents() { return students; }
    public void setStudents(List<StudentRefDto> students) { this.students = students; }
}
