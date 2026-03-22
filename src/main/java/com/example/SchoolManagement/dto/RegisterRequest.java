package com.example.SchoolManagement.dto;

public class RegisterRequest {

    private String name;
    private String email;
    private String password;
    private String role;   // STUDENT | TEACHER | ADMIN
    private Integer grade; // only for STUDENT
    private String gender; // only for STUDENT

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public Integer getGrade() { return grade; }
    public void setGrade(Integer grade) { this.grade = grade; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }
}
