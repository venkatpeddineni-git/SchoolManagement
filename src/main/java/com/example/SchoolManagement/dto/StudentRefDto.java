package com.example.SchoolManagement.dto;

public class StudentRefDto {
    private Long studentId;
    private String name;
    private String email;

    public StudentRefDto() {}

    public StudentRefDto(Long studentId, String name, String email) {
        this.studentId = studentId;
        this.name = name;
        this.email = email;
    }

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
}
