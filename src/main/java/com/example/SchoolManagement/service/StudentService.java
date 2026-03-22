package com.example.SchoolManagement.service;

import com.example.SchoolManagement.dto.StudentDto;
import com.example.SchoolManagement.dto.StudentRequest;
import com.example.SchoolManagement.repository.StudentDao;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StudentService {

    private final StudentDao studentDao;

    public StudentService(StudentDao studentDao) {
        this.studentDao = studentDao;
    }

    public List<StudentDto> getAll() {
        return studentDao.findAll();
    }

    public StudentDto getById(Long id) {
        return studentDao.findById(id)
            .orElseThrow(() -> new RuntimeException("Student not found: " + id));
    }

    public StudentDto create(StudentRequest req) {
        return studentDao.create(req);
    }

    public StudentDto update(Long id, StudentRequest req) {
        return studentDao.update(id, req);
    }

    public void delete(Long id) {
        studentDao.delete(id);
    }
}
