package com.example.SchoolManagement.dto;

import java.util.List;

public class TeacherDto {
    private Long id;
    private Long userId;
    private String name;
    private String email;
    private List<String> classNames;

    public TeacherDto() {}

    public TeacherDto(Long id, Long userId, String name, String email, List<String> classNames) {
        this.id = id;
        this.userId = userId;
        this.name = name;
        this.email = email;
        this.classNames = classNames;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public List<String> getClassNames() { return classNames; }
    public void setClassNames(List<String> classNames) { this.classNames = classNames; }
}
