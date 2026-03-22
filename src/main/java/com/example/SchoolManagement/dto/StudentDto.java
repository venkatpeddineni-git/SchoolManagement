package com.example.SchoolManagement.dto;

import java.util.List;

public class StudentDto {
    private Long id;
    private String name;
    private String email;
    private Integer grade;
    private String gender;
    private List<String> classNames;

    public StudentDto() {}

    public StudentDto(Long id, String name, String email, Integer grade, String gender, List<String> classNames) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.grade = grade;
        this.gender = gender;
        this.classNames = classNames;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public Integer getGrade() { return grade; }
    public void setGrade(Integer grade) { this.grade = grade; }

    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }

    public List<String> getClassNames() { return classNames; }
    public void setClassNames(List<String> classNames) { this.classNames = classNames; }
}
